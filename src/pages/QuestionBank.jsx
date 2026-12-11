import { useMemo, useState } from 'react';
import { navigate } from '../lib/router.js';
import {
  useStore, selectQuestionsAll, selectQueue, saveQuestion, deleteQuestion, addImported,
  approveQueued, rejectQueued, updateQueued, toggleBookmark,
} from '../lib/store.js';
import { uniqueSorted, normalizeQuestion } from '../lib/questions.js';
import { IMPORTERS, detectType, prepareImport } from '../lib/importers/index.js';
import { uid } from '../lib/random.js';
import { QuestionEditor } from '../components/QuestionEditor.jsx';
import { Exhibit } from '../components/Exhibit.jsx';
import { Tabs, Confirm, Empty, Modal, toast } from '../components/ui.jsx';

export default function QuestionBank({ query }) {
  const tab = query.tab || 'browse';
  const questions = useStore((s) => selectQuestionsAll(s));
  const queue = useStore((s) => selectQueue(s));
  return (
    <div className="page">
      <div className="page-head"><h1>Question bank</h1></div>
      <Tabs value={tab} onChange={(t) => navigate(`/bank?tab=${t}`, { replace: true })}
        tabs={[{ id: 'browse', label: 'Browse', count: questions.length }, { id: 'queue', label: 'Review queue', count: queue.length }, { id: 'import', label: 'Import' }]} />
      {tab === 'browse' && <Browse questions={questions} />}
      {tab === 'queue' && <Queue queue={queue} questions={questions} />}
      {tab === 'import' && <Import questions={questions} />}
    </div>
  );
}

function download(name, data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

const PAGE = 40;
function Browse({ questions }) {
  const bookmarks = useStore((s) => s.progress.bookmarks);
  const qstats = useStore((s) => s.progress.qstats);
  const [f, setF] = useState({ search: '', category: 'All', subject: 'All', topic: 'All', difficulty: 'Any' });
  const [page, setPage] = useState(0);
  const [open, setOpen] = useState(null);
  const [editing, setEditing] = useState(null);
  const [del, setDel] = useState(null);
  const set = (k, v) => { setF((x) => ({ ...x, [k]: v, ...(k === 'category' ? { subject: 'All', topic: 'All' } : k === 'subject' ? { topic: 'All' } : {}) })); setPage(0); };
  const categories = uniqueSorted(questions.map((q) => q.category));
  const inCat = questions.filter((q) => f.category === 'All' || q.category === f.category);
  const subjects = uniqueSorted(inCat.map((q) => q.subject));
  const topics = uniqueSorted(inCat.filter((q) => f.subject === 'All' || q.subject === f.subject).map((q) => q.topic));
  const list = useMemo(() => {
    const s = f.search.toLowerCase();
    return questions.filter((q) => (f.category === 'All' || q.category === f.category) && (f.subject === 'All' || q.subject === f.subject)
      && (f.topic === 'All' || q.topic === f.topic) && (f.difficulty === 'Any' || q.difficulty === f.difficulty)
      && (!s || `${q.id} ${q.question} ${q.passage || ''} ${Object.values(q.options).join(' ')}`.toLowerCase().includes(s)));
  }, [questions, f]);
  const shown = list.slice(page * PAGE, page * PAGE + PAGE);

  return (
    <>
      <div className="filters">
        <input type="search" placeholder="Search questions, options or IDs" value={f.search} onChange={(e) => set('search', e.target.value)} aria-label="Search" />
        <select value={f.category} onChange={(e) => set('category', e.target.value)} aria-label="Category"><option value="All">All categories</option>{categories.map((c) => <option key={c}>{c}</option>)}</select>
        <select value={f.subject} onChange={(e) => set('subject', e.target.value)} aria-label="Subject"><option value="All">All subjects</option>{subjects.map((c) => <option key={c}>{c}</option>)}</select>
        <select value={f.topic} onChange={(e) => set('topic', e.target.value)} aria-label="Topic"><option value="All">All topics</option>{topics.map((c) => <option key={c}>{c}</option>)}</select>
        <select value={f.difficulty} onChange={(e) => set('difficulty', e.target.value)} aria-label="Difficulty">{['Any', 'Easy', 'Medium', 'Hard'].map((d) => <option key={d}>{d}</option>)}</select>
      </div>
      <div className="toolbar">
        <span className="muted">{list.length} questions</span>
        <span className="spacer" />
        <button className="btn sm" onClick={() => setEditing({ id: uid('Q'), category: f.category !== 'All' ? f.category : '', subject: f.subject !== 'All' ? f.subject : '', _new: true })}>Add a question</button>
        <button className="btn sm" onClick={() => download('question-bank-export.json', { questions: list })}>Export these ({list.length}) as JSON</button>
      </div>
      {!list.length ? <Empty title="No questions match">Clear the search or pick another subject.</Empty> : (
        <ul className="qlist">
          {shown.map((q) => (
            <li key={q.id} className="qrow">
              <div className="grow">
                <button className="linklike qrow-text" onClick={() => setOpen(open === q.id ? null : q.id)} aria-expanded={open === q.id}>{q.question}</button>
                <p className="small muted">{q.id} · {q.subject} · {q.topic} · {q.difficulty}{q.exhibits?.length ? ' · with data table' : ''}{q.edited ? ' · edited' : ''}{qstats[q.id] ? ` · answered ${qstats[q.id].seen}×, ${qstats[q.id].correct} right` : ''}</p>
                {open === q.id && (
                  <div className="qdetail">
                    {q.passage && <p className="passage small">{q.passage}</p>}
                    {q.exhibits?.map((t, i) => <Exhibit key={i} table={t} />)}
                    <ol className="opts-static">{Object.entries(q.options).map(([k, v]) => <li key={k} className={k === q.answer ? 'right' : ''}><b>{k}.</b> {v}{k === q.answer && ' — correct'}</li>)}</ol>
                    <p className="small">{q.explanation || <span className="muted">No explanation provided.</span>}</p>
                    {q.source && <p className="fine">Source: {q.source}</p>}
                  </div>
                )}
              </div>
              <div className="row-actions">
                <button className={`btn sm ghost ${bookmarks[q.id] ? 'on' : ''}`} onClick={() => toggleBookmark(q.id)}>{bookmarks[q.id] ? '★ Saved' : '☆ Save'}</button>
                <button className="btn sm ghost" onClick={() => setEditing(q)}>Edit</button>
                <button className="btn sm ghost danger-text" onClick={() => setDel(q)}>Delete</button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {list.length > PAGE && (
        <div className="pager">
          <button className="btn sm" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous page</button>
          <span>Page {page + 1} of {Math.ceil(list.length / PAGE)}</span>
          <button className="btn sm" disabled={(page + 1) * PAGE >= list.length} onClick={() => setPage(page + 1)}>Next page</button>
        </div>
      )}
      <Modal open={!!editing} title={editing?._new ? 'Add a question' : 'Edit question'} onClose={() => setEditing(null)}>
        {editing && <QuestionEditor initial={editing} categories={categories} subjects={uniqueSorted(questions.map((q) => q.subject))}
          onCancel={() => setEditing(null)} saveLabel={editing._new ? 'Add question' : 'Save changes'}
          onSave={(q) => { const { _new, ...clean } = q; saveQuestion({ ...clean, status: 'approved' }); setEditing(null); toast(_new ? 'Question added.' : 'Changes saved.'); }} />}
      </Modal>
      <Confirm open={!!del} title="Delete this question?" confirmLabel="Delete question" danger onCancel={() => setDel(null)}
        onConfirm={() => { deleteQuestion(del.id); setDel(null); toast('Question deleted.'); }}>
        <p>“{del?.question.slice(0, 140)}” will no longer appear in exams or practice. Past results keep their scores.</p>
      </Confirm>
    </>
  );
}

function Queue({ queue, questions }) {
  const [open, setOpen] = useState(null);
  const [flag, setFlag] = useState('All');
  const flags = uniqueSorted(queue.flatMap((q) => q.flags?.length ? q.flags : ['other']));
  const list = queue.filter((q) => flag === 'All' || (q.flags?.length ? q.flags.includes(flag) : flag === 'other'));
  const categories = uniqueSorted([...questions, ...queue].map((q) => q.category));
  const subjects = uniqueSorted([...questions, ...queue].map((q) => q.subject));
  const LABEL = { 'answer-doubtful': 'Answer in doubt', 'answer-missing': 'No answer key', 'text-reconstructed': 'Text was repaired', 'options-garbled': 'Options garbled', 'text-garbled': 'Text garbled', other: 'Other' };
  if (!queue.length) return <Empty title="Nothing waiting for review">Questions imported from text files, or with doubtful answers, appear here before they can be used in exams.</Empty>;
  return (
    <>
      <p className="muted">These questions are <b>not used in exams</b> until you approve them. Check the answer, fix anything wrong, then approve — or reject to discard.</p>
      <div className="filters">
        <select value={flag} onChange={(e) => setFlag(e.target.value)} aria-label="Filter by issue"><option value="All">All issues ({queue.length})</option>{flags.map((x) => <option key={x} value={x}>{LABEL[x] || x}</option>)}</select>
      </div>
      <ul className="qlist">
        {list.map((q) => (
          <li key={q.id} className="qrow queue">
            <div className="grow">
              <button className="linklike qrow-text" onClick={() => setOpen(open === q.id ? null : q.id)} aria-expanded={open === q.id}>{q.question || '(no question text)'}</button>
              <p className="small muted">{q.id} · {q.subject} · {q.source || 'imported'}</p>
              <p className="small">{(q.flags || []).map((x) => <span className="tag" key={x}>{LABEL[x] || x}</span>)} {open !== q.id && q.reviewNote}</p>
              {open === q.id && (
                <QuestionEditor initial={q} categories={categories} subjects={subjects} saveLabel="Approve for exams"
                  onSave={(x) => { approveQueued(x); setOpen(null); toast('Approved — now available in exams.'); }}
                  extraActions={<>
                    <button type="button" className="btn" onClick={() => { const { question } = normalizeQuestion(q); updateQueued({ ...q, ...question }); toast('Saved. Still waiting for approval.'); }}>Keep for later</button>
                    <button type="button" className="btn ghost danger-text" onClick={() => { rejectQueued(q.id); setOpen(null); toast('Rejected — it will not be used.'); }}>Reject</button>
                  </>}
                  onCancel={() => setOpen(null)} />
              )}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

function Import({ questions }) {
  const [type, setType] = useState('json');
  const [text, setText] = useState('');
  const [file, setFile] = useState(null);
  const [defaults, setDefaults] = useState({ category: '', subject: '', topic: '', difficulty: 'Medium' });
  const [plan, setPlan] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const base = import.meta.env.BASE_URL;

  async function onFile(e) {
    const f = e.target.files[0]; if (!f) return;
    const t = detectType(f);
    if (!t) { setError('Unsupported file. Choose a .json, .txt, .pdf or .docx file.'); return; }
    setType(t); setFile(f); setPlan(null); setError(null);
    if (t === 'json' || t === 'txt') setText(await f.text());
  }
  async function preview() {
    setBusy(true); setError(null);
    try {
      const d = Object.fromEntries(Object.entries(defaults).filter(([, v]) => v));
      setPlan(await prepareImport({ type, text, file, defaults: d, existing: questions }));
    } catch (e) { setError(e.message); setPlan(null); }
    setBusy(false);
  }
  function commit() {
    addImported(plan);
    toast(`${plan.ready.length} added to the bank, ${plan.needsReview.length} sent to the review queue.`);
    setPlan(null); setText(''); setFile(null);
    if (plan.needsReview.length) navigate('/bank?tab=queue');
  }
  const importer = IMPORTERS.find((i) => i.id === type);

  return (
    <div className="import">
      <section className="import-types">
        {IMPORTERS.map((i) => (
          <div key={i.id} className={`imp ${i.ready ? '' : 'off'}`}>
            <b>{i.label}</b> <span className={`tag ${i.ready ? 'ok' : ''}`}>{i.ready ? 'Ready' : 'Needs a service'}</span>
            <p className="small muted">{i.help}</p>
          </div>
        ))}
      </section>
      <div className="panel">
        <div className="field-row">
          <label className="field grow">Choose a file<input type="file" accept=".json,.txt,.pdf,.docx" onChange={onFile} /></label>
          <label className="field">Or paste as<select value={type} onChange={(e) => { setType(e.target.value); setPlan(null); }}><option value="json">JSON</option><option value="txt">Text</option></select></label>
        </div>
        {(type === 'json' || type === 'txt') && (
          <label className="field">Content<textarea rows="8" value={text} onChange={(e) => { setText(e.target.value); setPlan(null); }} placeholder={type === 'json' ? '[ { "id": "MATH001", "subject": "Mathematics", "question": "…", "options": {"A":"…","B":"…"}, "answer": "B" } ]' : '1) What is 20% of 500?\nA. 50\nB. 100\nC. 150\nD. 200\nAnswer: B\nExplanation: 20/100 × 500 = 100'} /></label>
        )}
        <details>
          <summary>Fill in missing details (used only when a question doesn’t have them)</summary>
          <div className="field-row">
            {['category', 'subject', 'topic'].map((k) => <label key={k} className="field">{k[0].toUpperCase() + k.slice(1)}<input value={defaults[k]} onChange={(e) => setDefaults({ ...defaults, [k]: e.target.value })} /></label>)}
            <label className="field">Difficulty<select value={defaults.difficulty} onChange={(e) => setDefaults({ ...defaults, difficulty: e.target.value })}>{['Easy', 'Medium', 'Hard'].map((d) => <option key={d}>{d}</option>)}</select></label>
          </div>
        </details>
        <div className="form-actions">
          <button className="btn primary" onClick={preview} disabled={busy || (!text && !file) || !importer?.ready}>{busy ? 'Reading…' : 'Check file'}</button>
          <a className="btn ghost" href={`${base}data/sample-import.json`} download>Download JSON template</a>
        </div>
        {error && <p className="banner warn" role="alert">{error}</p>}
      </div>
      {plan && (
        <section className="panel">
          <h2>Ready to import</h2>
          <ul className="plan">
            <li><b>{plan.ready.length}</b> complete questions will go straight into the bank.</li>
            <li><b>{plan.needsReview.length}</b> will go to the review queue{plan.needsReview.length ? ' (missing answer, unreadable options, or from a text file)' : ''}.</li>
            <li><b>{plan.duplicates.length}</b> duplicates of questions you already have will be skipped.</li>
          </ul>
          {plan.warnings.map((w) => <p key={w} className="banner warn small">{w}</p>)}
          {plan.duplicates.length > 0 && <details><summary>Show duplicates</summary><ul className="small">{plan.duplicates.slice(0, 50).map((d, i) => <li key={i}>{d.question.question.slice(0, 90)} — same as {d.matches}</li>)}</ul></details>}
          {plan.needsReview.length > 0 && <details><summary>Show items needing review</summary><ul className="small">{plan.needsReview.slice(0, 50).map((q) => <li key={q.id}>{q.question.slice(0, 90) || '(no text)'} — {q.reviewNote}</li>)}</ul></details>}
          <div className="form-actions">
            <button className="btn primary" onClick={commit} disabled={!plan.ready.length && !plan.needsReview.length}>Import {plan.ready.length + plan.needsReview.length} questions</button>
            <button className="btn ghost" onClick={() => setPlan(null)}>Cancel</button>
          </div>
        </section>
      )}
    </div>
  );
}
