import { useEffect, useMemo } from 'react';
import { link, navigate } from '../lib/router.js';
import { useStore, selectQuestionsAll, saveReviewPos, toggleBookmark } from '../lib/store.js';
import { QuestionCard, Explanation } from '../components/QuestionCard.jsx';
import { Palette } from '../components/Palette.jsx';
import { Empty, Tabs } from '../components/ui.jsx';

const FILTERS = [['all', 'All'], ['incorrect', 'Incorrect'], ['unanswered', 'Unanswered'], ['correct', 'Correct']];

export default function Review({ id, query }) {
  const a = useStore((s) => s.progress.attempts[id]);
  const questions = useStore((s) => selectQuestionsAll(s));
  const bookmarks = useStore((s) => s.progress.bookmarks);
  const filter = query.filter || 'all';
  const posKey = `${id}:${filter}`;
  const saved = useStore((s) => s.progress.reviewPos[posKey]);
  const byId = useMemo(() => new Map(questions.map((q) => [q.id, q])), [questions]);

  const items = useMemo(() => {
    if (!a) return [];
    const seen = new Set();
    return a.items.filter((it) => !seen.has(it.qid) && seen.add(it.qid)).filter((it) => {
      const g = a.answers[it.qid];
      const outcome = !g ? 'unanswered' : g === it.key ? 'correct' : 'incorrect';
      return filter === 'all' || filter === outcome;
    });
  }, [a, filter]);
  const counts = useMemo(() => {
    const c = { all: 0, incorrect: 0, unanswered: 0, correct: 0 };
    if (!a) return c;
    const seen = new Set();
    for (const it of a.items) {
      if (seen.has(it.qid)) continue; seen.add(it.qid); c.all++;
      const g = a.answers[it.qid]; c[!g ? 'unanswered' : g === it.key ? 'correct' : 'incorrect']++;
    }
    return c;
  }, [a]);

  const idx = Math.min(Number(query.i ?? saved ?? 0) || 0, Math.max(0, items.length - 1));
  useEffect(() => { if (items.length) saveReviewPos(posKey, idx); }, [posKey, idx, items.length]);
  const go = (i) => navigate(`/review/${id}?filter=${filter}&i=${Math.max(0, Math.min(items.length - 1, i))}`, { replace: true });

  useEffect(() => {
    const h = (e) => {
      if (e.target.closest('input,textarea,select')) return;
      if (e.key === 'ArrowRight') go(idx + 1); else if (e.key === 'ArrowLeft') go(idx - 1);
      else if (e.key.toUpperCase() === 'S' && items[idx]) toggleBookmark(items[idx].qid);
    };
    window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h);
  });

  if (!a) return <div className="page"><h1>Attempt not found</h1></div>;
  const it = items[idx];
  const q = it && byId.get(it.qid);
  const view = q && { ...q, answer: it.key }; // mark against the key frozen when the exam was taken
  const outcomeOf = (x) => { const g = a.answers[x.qid]; return !g ? 'unanswered' : g === x.key ? 'answered right-q' : 'answered wrong-q'; };

  return (
    <div className="page review">
      <div className="page-head">
        <div><h1>Review: {a.title}</h1><p className="muted">{a.result ? `${a.result.correct}/${a.result.total} correct (${a.result.percent}%)` : ''}</p></div>
        <a className="btn ghost" href={link(`/results/${id}`)}>Back to results</a>
      </div>
      <Tabs value={filter} onChange={(f) => navigate(`/review/${id}?filter=${f}`, { replace: true })}
        tabs={FILTERS.map(([k, l]) => ({ id: k, label: l, count: counts[k] }))} />
      {!items.length ? (
        <Empty title={filter === 'incorrect' ? 'No incorrect answers' : filter === 'unanswered' ? 'You answered every question' : 'Nothing to show'}>
          Choose another tab to see the rest of your answers.
        </Empty>
      ) : (
        <div className="review-body">
          <section>
            {saved > 0 && !query.i && <p className="banner info small">Picked up where you stopped: question {idx + 1} of {items.length}.</p>}
            {view ? (
              <QuestionCard q={view} order={it.order} selected={a.answers[it.qid]} reveal number={idx + 1} total={items.length}
                bookmarked={!!bookmarks[it.qid]} onBookmark={() => toggleBookmark(it.qid)}>
                <Explanation q={view} order={it.order} selected={a.answers[it.qid]} />
              </QuestionCard>
            ) : <p className="banner warn">This question is no longer in your bank.</p>}
            <div className="exam-nav">
              <button className="btn" onClick={() => go(idx - 1)} disabled={idx === 0}>Previous</button>
              <span className="spacer" />
              <button className="btn primary" onClick={() => go(idx + 1)} disabled={idx >= items.length - 1}>Next</button>
            </div>
          </section>
          <aside>
            <Palette items={items} current={idx} onJump={go} statusOf={outcomeOf} legend={false} />
            <ul className="palette-legend"><li><span className="pbub mini right-q answered" />Correct</li><li><span className="pbub mini wrong-q answered" />Incorrect</li><li><span className="pbub mini unanswered" />Unanswered</li></ul>
          </aside>
        </div>
      )}
    </div>
  );
}
