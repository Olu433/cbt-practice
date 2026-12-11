import { useMemo } from 'react';
import { link, navigate } from '../lib/router.js';
import { useStore, selectQuestionsAll, startAttempt } from '../lib/store.js';
import { formatDuration, LETTERS } from '../lib/examEngine.js';
import { fmtDate } from '../lib/stats.js';
import { Stat, toast } from '../components/ui.jsx';
import { ResultBar, SubjectBars, band } from '../components/charts.jsx';

export default function Results({ id }) {
  const a = useStore((s) => s.progress.attempts[id]);
  const questions = useStore((s) => selectQuestionsAll(s));
  const byId = useMemo(() => new Map(questions.map((q) => [q.id, q])), [questions]);
  if (!a) return <div className="page"><h1>Result not found</h1><p><a href={link('/history')}>See your history</a></p></div>;
  if (a.status !== 'submitted') return <div className="page"><h1>This exam is still in progress</h1><a className="btn primary" href={link(`/exam/${id}`)}>Resume</a></div>;
  const r = a.result;
  const subjects = Object.entries(r.bySubject).map(([subject, s]) => ({ subject, correct: s.correct, total: s.total, accuracy: Math.round((s.correct / s.total) * 100) }));

  function retake(sameQuestions) {
    const base = { mode: a.mode === 'practice' || a.mode === 'revision' ? a.mode : 'exam', title: `${a.title} (retake)`, durationMin: a.config.durationMin, config: a.config };
    const res = sameQuestions
      ? startAttempt({ ...base, questionIds: [...new Set(a.items.map((i) => i.qid))], distribution: a.config.distribution })
      : startAttempt({ ...base, distribution: a.config.distribution, difficulty: a.config.difficulty, excludeAnswered: false });
    if (res.error) return toast(res.error, 'warn');
    navigate(base.mode === 'exam' ? `/exam/${res.attempt.id}` : `/practice?attempt=${res.attempt.id}`);
  }

  const seen = new Set();
  const rows = a.items.filter((i) => (seen.has(i.qid) ? false : seen.add(i.qid)));
  return (
    <div className="page results">
      <div className="page-head">
        <div>
          <h1>{a.title}</h1>
          <p className="muted">Submitted {fmtDate(a.submittedAt)}{a.mode !== 'exam' ? ` · ${a.mode} session` : ''}</p>
        </div>
        <div className="head-actions no-print">
          <button className="btn" onClick={() => window.print()}>Export as PDF</button>
          <a className="btn primary" href={link(`/review/${id}?filter=incorrect`)}>Review mistakes</a>
        </div>
      </div>

      <section className="result-hero">
        <div className={`big-score ${band(r.percent)}`}>
          <span className="pct">{r.percent}%</span>
          <span className="frac">{r.correct} of {r.total} correct</span>
        </div>
        <div className="result-breakdown">
          <ResultBar correct={r.correct} incorrect={r.incorrect} unanswered={r.unanswered} />
          <div className="stats compact">
            <Stat label="Total questions" value={r.total} />
            <Stat label="Score" value={`${r.score}/${r.total}`} />
            <Stat label="Time spent" value={formatDuration(r.timeSpentMs)} hint={a.durationMs ? `of ${formatDuration(a.durationMs)} allowed` : null} />
          </div>
        </div>
      </section>

      <section className="panel">
        <h2>By subject</h2>
        <SubjectBars rows={subjects} />
        <ul className="subject-lines">{subjects.map((s) => <li key={s.subject}>{s.subject}: {s.correct}/{s.total} ({s.accuracy}%)</li>)}<li><b>Overall: {r.correct}/{r.total} ({r.percent}%)</b></li></ul>
      </section>

      <section className="panel no-print">
        <h2>Review your answers</h2>
        <div className="review-links">
          <a className="btn" href={link(`/review/${id}?filter=all`)}>All questions ({r.total})</a>
          <a className="btn" href={link(`/review/${id}?filter=incorrect`)}>Incorrect only ({r.incorrect})</a>
          <a className="btn" href={link(`/review/${id}?filter=unanswered`)}>Unanswered ({r.unanswered})</a>
        </div>
        <h2>Try again</h2>
        <div className="review-links">
          {a.config?.distribution && <button className="btn" onClick={() => retake(false)}>New questions, same settings</button>}
          <button className="btn" onClick={() => retake(true)}>Same questions again</button>
          <a className="btn ghost" href={link('/dashboard')}>Back to dashboard</a>
        </div>
      </section>

      <section className="print-only">
        <h2>Answer summary</h2>
        <table className="table">
          <thead><tr><th>#</th><th>Question</th><th>Your answer</th><th>Correct answer</th></tr></thead>
          <tbody>
            {rows.map((it, i) => {
              const q = byId.get(it.qid); const given = a.answers[it.qid];
              const letter = (k) => (k ? `${LETTERS[it.order.indexOf(k)]}. ${q?.options[k] ?? ''}` : '—');
              return <tr key={it.qid}><td>{i + 1}</td><td>{q ? q.question : '(removed)'}</td><td>{letter(given)}{given ? (given === it.key ? ' ✓' : ' ✗') : ''}</td><td>{letter(it.key)}</td></tr>;
            })}
          </tbody>
        </table>
      </section>
    </div>
  );
}
