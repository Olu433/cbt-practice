import { useEffect, useMemo, useState } from 'react';
import { link, navigate } from '../lib/router.js';
import { useStore, selectQuestionsAll, startAttempt, updateAttempt, checkAnswer, finishAttempt, resetForRepeat, markUnderstood, toggleBookmark, incorrectIds } from '../lib/store.js';
import { uniqueSorted } from '../lib/questions.js';
import { LETTERS } from '../lib/examEngine.js';
import { QuestionCard, Explanation } from '../components/QuestionCard.jsx';
import { toast } from '../components/ui.jsx';
import { shuffle } from '../lib/random.js';

export default function Practice({ query }) {
  if (query.attempt) return <Session id={query.attempt} />;
  return <Hub query={query} />;
}

function Hub({ query }) {
  const questions = useStore((s) => selectQuestionsAll(s));
  const bookmarks = useStore((s) => s.progress.bookmarks);
  const wrong = useStore((s) => incorrectIds(s));
  const byId = useMemo(() => new Set(questions.map((q) => q.id)), [questions]);
  const bookmarked = Object.keys(bookmarks).filter((id) => byId.has(id));
  const wrongIds = wrong.filter((id) => byId.has(id));
  const categories = uniqueSorted(questions.map((q) => q.category));

  const [category, setCategory] = useState('All');
  const subjects = uniqueSorted(questions.filter((q) => category === 'All' || q.category === category).map((q) => q.subject));
  const [subject, setSubject] = useState(query.subject || subjects[0] || '');
  const [count, setCount] = useState(20);
  const [difficulty, setDifficulty] = useState('Any');
  const [timed, setTimed] = useState(false);
  const [minutes, setMinutes] = useState(20);
  const [revCount, setRevCount] = useState(20);

  useEffect(() => { if (subject && !subjects.includes(subject)) setSubject(subjects[0] || ''); }, [category]); // eslint-disable-line

  function startPractice(e) {
    e.preventDefault();
    const distribution = [{ subject, count: Number(count), category: category === 'All' ? undefined : category }];
    if (timed) {
      const res = startAttempt({ mode: 'subject', title: `${subject} (timed)`, distribution, durationMin: Number(minutes), difficulty, config: { category } });
      if (res.error) return toast(res.error, 'warn');
      return navigate(`/exam/${res.attempt.id}`);
    }
    const res = startAttempt({ mode: 'practice', title: `${subject} practice`, distribution, difficulty, config: { category } });
    if (res.error) return toast(res.error, 'warn');
    navigate(`/practice?attempt=${res.attempt.id}`);
  }
  function startRevision(pool) {
    const ids = shuffle(pool === 'bookmarks' ? bookmarked : wrongIds).slice(0, Number(revCount));
    if (!ids.length) return toast(pool === 'bookmarks' ? 'You have no bookmarks yet. Bookmark questions with the star during an exam or review.' : 'Nothing to revise — you have no unresolved wrong answers.', 'warn');
    const res = startAttempt({ mode: 'revision', title: pool === 'bookmarks' ? 'Revision: bookmarked' : 'Revision: missed questions', questionIds: ids });
    if (res.error) return toast(res.error, 'warn');
    navigate(`/practice?attempt=${res.attempt.id}`);
  }
  useEffect(() => { if (query.mode === 'revision' && query.pool) startRevision(query.pool); }, []); // eslint-disable-line

  const avail = questions.filter((q) => q.subject === subject && (category === 'All' || q.category === category) && (difficulty === 'Any' || q.difficulty === difficulty)).length;
  return (
    <div className="page">
      <h1>Practice</h1>
      <p className="muted">No pressure here: answer at your own pace and check each answer as you go.</p>
      <div className="mode-grid">
        <form className="panel mode" onSubmit={startPractice}>
          <h2>Practice by subject</h2>
          <p className="small muted">Pick one subject. Untimed shows the answer and explanation after each question; timed runs as a normal exam.</p>
          <div className="field-row">
            <label className="field">Category<select value={category} onChange={(e) => setCategory(e.target.value)}><option>All</option>{categories.map((c) => <option key={c}>{c}</option>)}</select></label>
            <label className="field">Subject<select value={subject} onChange={(e) => setSubject(e.target.value)}>{subjects.map((s) => <option key={s}>{s}</option>)}</select></label>
          </div>
          <div className="field-row">
            <label className="field">Questions<input type="number" min="1" max={avail} value={count} onChange={(e) => setCount(e.target.value)} /></label>
            <label className="field">Difficulty<select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>{['Any', 'Easy', 'Medium', 'Hard'].map((d) => <option key={d}>{d}</option>)}</select></label>
          </div>
          <p className="small muted">{avail} available</p>
          <div className="seg-choice" role="radiogroup" aria-label="Timing">
            <label><input type="radio" checked={!timed} onChange={() => setTimed(false)} /> Untimed</label>
            <label><input type="radio" checked={timed} onChange={() => setTimed(true)} /> Timed</label>
            {timed && <label className="inline">Minutes <input type="number" min="1" value={minutes} onChange={(e) => setMinutes(e.target.value)} /></label>}
          </div>
          <button className="btn primary" disabled={!avail}>{timed ? 'Start timed test' : 'Start practising'}</button>
        </form>

        <section className="panel mode">
          <h2>Revision</h2>
          <p className="small muted">Work through questions you bookmarked or got wrong. A wrong answer comes back later in the session; getting it right clears it from your list.</p>
          <label className="field small-field">Up to <input type="number" min="1" value={revCount} onChange={(e) => setRevCount(e.target.value)} /> questions</label>
          <div className="stack">
            <button className="btn" onClick={() => startRevision('incorrect')}>Revise missed questions ({wrongIds.length})</button>
            <button className="btn" onClick={() => startRevision('bookmarks')}>Revise bookmarks ({bookmarked.length})</button>
          </div>
        </section>
      </div>
    </div>
  );
}


function Session({ id }) {
  const a = useStore((s) => s.progress.attempts[id]);
  const questions = useStore((s) => selectQuestionsAll(s));
  const bookmarks = useStore((s) => s.progress.bookmarks);
  const byId = useMemo(() => new Map(questions.map((q) => [q.id, q])), [questions]);
  const status = a?.status;
  useEffect(() => { if (status === 'submitted') navigate(`/results/${id}`, { replace: true }); }, [status, id]);
  if (!a) return <div className="page"><h1>Session not found</h1><a href={link('/practice')}>Back to practice</a></div>;
  if (a.status === 'submitted') return null;

  const idx = a.currentIndex;
  const it = a.items[idx];
  const q = byId.get(it.qid);
  const view = q && { ...q, answer: it.key };
  const revealed = !!a.revealed[it.qid];
  const selected = a.answers[it.qid];
  const done = Object.keys(a.revealed).length;
  const uniq = new Set(a.items.map((i) => i.qid)).size;
  const correctSoFar = Object.keys(a.revealed).filter((qid) => a.answers[qid] === a.items.find((i) => i.qid === qid).key).length;

  function go(i) {
    const n = Math.max(0, Math.min(a.items.length - 1, i));
    const target = a.items[n];
    const isLastCopy = a.items.map((x) => x.qid).lastIndexOf(target.qid) === n;
    if (target.repeat && isLastCopy && a.revealed[target.qid]) resetForRepeat(id, target.qid);
    updateAttempt(id, { currentIndex: n });
  }
  const select = (key) => { if (!revealed) updateAttempt(id, (x) => ({ ...x, answers: { ...x.answers, [it.qid]: key || undefined } })); };

  return (
    <div className="page practice-session">
      <div className="page-head">
        <div><h1>{a.title}</h1><p className="muted">{done} checked · {correctSoFar} correct · {uniq} questions{it.repeat ? ' · this one is back for another try' : ''}</p></div>
        <button className="btn" onClick={() => finishAttempt(id)}>Finish session</button>
      </div>
      <div className="progress thin"><div style={{ width: `${((idx + 1) / a.items.length) * 100}%` }} /></div>
      {view ? (
        <QuestionCard q={view} order={it.order} selected={selected} onSelect={select} reveal={revealed}
          number={idx + 1} total={a.items.length} bookmarked={!!bookmarks[it.qid]} onBookmark={() => toggleBookmark(it.qid)}>
          {revealed && <Explanation q={view} order={it.order} selected={selected} />}
        </QuestionCard>
      ) : <p className="banner warn">This question was removed from the bank.</p>}
      <div className="exam-nav">
        <button className="btn" onClick={() => go(idx - 1)} disabled={idx === 0}>Previous</button>
        {!revealed && <button className="btn primary" disabled={!selected} onClick={() => checkAnswer(id, it.qid)}>Check answer</button>}
        {!revealed && !selected && <button className="btn ghost" onClick={() => updateAttempt(id, (x) => ({ ...x, revealed: { ...x.revealed, [it.qid]: true } }))}>Show answer</button>}
        {revealed && selected && selected !== it.key && a.mode === 'revision' && <button className="btn ghost" onClick={() => { markUnderstood(it.qid); toast('Cleared from your revision list.'); }}>I understand it now</button>}
        <span className="spacer" />
        {idx < a.items.length - 1
          ? <button className="btn primary" onClick={() => go(idx + 1)}>Next</button>
          : <button className="btn primary" onClick={() => finishAttempt(id)}>Finish session</button>}
      </div>
      <p className="kbd-help">Answer letters: {it.order.map((k, i) => LETTERS[i]).join(' ')} · You can change your choice until you check it.</p>
    </div>
  );
}
