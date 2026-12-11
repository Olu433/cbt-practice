import { useEffect, useMemo, useState } from 'react';
import { link, navigate } from '../lib/router.js';
import { useStore, selectQuestionsAll, toggleBookmark, saveReviewPos, startAttempt } from '../lib/store.js';
import { uniqueSorted } from '../lib/questions.js';
import { QuestionCard, Explanation } from '../components/QuestionCard.jsx';
import { Empty, toast } from '../components/ui.jsx';

export default function Bookmarks({ query }) {
  const questions = useStore((s) => selectQuestionsAll(s));
  const bookmarks = useStore((s) => s.progress.bookmarks);
  const savedPos = useStore((s) => s.progress.reviewPos.bookmarks || 0);
  const [subject, setSubject] = useState('All');
  const [search, setSearch] = useState('');
  const [shown, setShown] = useState({});
  const list = useMemo(() => {
    const byId = new Map(questions.map((q) => [q.id, q]));
    return Object.entries(bookmarks).sort((a, b) => a[1] - b[1]).map(([id, at]) => byId.get(id) && { ...byId.get(id), bookmarkedAt: at }).filter(Boolean);
  }, [questions, bookmarks]);
  const subjects = uniqueSorted(list.map((q) => q.subject));
  const filtered = list.filter((q) => (subject === 'All' || q.subject === subject) && (!search || `${q.question} ${q.passage || ''}`.toLowerCase().includes(search.toLowerCase())));

  const studying = query.study === '1';
  const idx = Math.min(Number(query.i ?? savedPos) || 0, Math.max(0, list.length - 1));
  useEffect(() => { if (studying && list.length) saveReviewPos('bookmarks', idx); }, [studying, idx, list.length]);

  if (!list.length) return (
    <div className="page"><h1>Bookmarks</h1>
      <Empty title="No bookmarks yet" action={<a className="btn primary" href={link('/practice')}>Start practising</a>}>
        Press the star (or S) on any question during practice, an exam or a review to save it here.
      </Empty>
    </div>
  );

  if (studying) {
    const q = list[idx];
    const go = (i) => navigate(`/bookmarks?study=1&i=${Math.max(0, Math.min(list.length - 1, i))}`, { replace: true });
    return (
      <div className="page narrow">
        <div className="page-head"><h1>Study bookmarks</h1><a className="btn ghost" href={link('/bookmarks')}>Back to list</a></div>
        {savedPos > 0 && query.i == null && <p className="banner info small">Picked up where you stopped: {idx + 1} of {list.length}.</p>}
        <QuestionCard q={q} number={idx + 1} total={list.length} reveal={!!shown[q.id]} bookmarked onBookmark={() => { toggleBookmark(q.id); toast('Removed from bookmarks.'); }}>
          {shown[q.id] ? <Explanation q={q} selected={null} /> : <button className="btn" onClick={() => setShown({ ...shown, [q.id]: true })}>Show answer</button>}
        </QuestionCard>
        <div className="exam-nav">
          <button className="btn" onClick={() => go(idx - 1)} disabled={idx === 0}>Previous</button>
          <span className="spacer" />
          <button className="btn primary" onClick={() => go(idx + 1)} disabled={idx >= list.length - 1}>Next</button>
        </div>
      </div>
    );
  }

  function practise() {
    const res = startAttempt({ mode: 'revision', title: 'Revision: bookmarked', questionIds: filtered.map((q) => q.id) });
    if (res.error) return toast(res.error, 'warn');
    navigate(`/practice?attempt=${res.attempt.id}`);
  }
  return (
    <div className="page">
      <div className="page-head">
        <h1>Bookmarks <span className="muted">({list.length})</span></h1>
        <div className="head-actions">
          <a className="btn" href={link('/bookmarks?study=1')}>{savedPos > 0 ? `Continue studying (${savedPos + 1}/${list.length})` : 'Study one by one'}</a>
          <button className="btn primary" onClick={practise}>Practise these</button>
        </div>
      </div>
      <div className="filters">
        <input type="search" placeholder="Search bookmarked questions" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search bookmarks" />
        <select value={subject} onChange={(e) => setSubject(e.target.value)} aria-label="Subject"><option>All</option>{subjects.map((s) => <option key={s}>{s}</option>)}</select>
      </div>
      <ul className="qlist">
        {filtered.map((q) => (
          <li key={q.id} className="qrow">
            <div>
              <p className="qrow-text">{q.question}</p>
              <p className="small muted">{q.subject} · {q.topic} · saved {new Date(q.bookmarkedAt).toLocaleDateString()}</p>
              {shown[q.id] && <p className="small">Answer: <b>{q.options[q.answer]}</b>{q.explanation ? ` — ${q.explanation}` : ''}</p>}
            </div>
            <div className="row-actions">
              <button className="btn sm ghost" onClick={() => setShown({ ...shown, [q.id]: !shown[q.id] })}>{shown[q.id] ? 'Hide answer' : 'Show answer'}</button>
              <button className="btn sm ghost" onClick={() => toggleBookmark(q.id)}>Remove</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
