import { useMemo } from 'react';
import { link } from '../lib/router.js';
import { useStore, selectQuestionsAll, incorrectIds, streak, today } from '../lib/store.js';
import { dashboardStats, completedExams, fmtDate } from '../lib/stats.js';
import { formatDuration, remainingMs } from '../lib/examEngine.js';
import { Stat } from '../components/ui.jsx';
import { ScoreTrend, SubjectBars, band } from '../components/charts.jsx';

export default function Dashboard() {
  const progress = useStore((s) => s.progress);
  const questions = useStore((s) => selectQuestionsAll(s));
  const wrong = useStore((s) => incorrectIds(s));
  const byId = useMemo(() => new Map(questions.map((q) => [q.id, q])), [questions]);
  const st = useMemo(() => dashboardStats(progress, byId), [progress, byId]);
  const active = progress.activeAttemptId && progress.attempts[progress.activeAttemptId];
  const recent = completedExams(progress).slice(0, 6);
  const bookmarks = Object.keys(progress.bookmarks).filter((id) => byId.has(id)).length;
  const days = streak(progress.activity);
  const weakest = st.subjects.length > 1 ? st.subjects.at(-1) : null;
  const strongest = st.subjects.length > 1 ? st.subjects[0] : null;

  return (
    <div className="page">
      <div className="page-head">
        <h1>Dashboard</h1>
        <a className="btn primary" href={link('/setup')}>Start an exam</a>
      </div>

      {active && active.status === 'active' && (
        <div className="banner resume">
          <div><b>{active.title}</b> is still in progress — {Object.keys(active.answers).length} of {active.items.length} answered, {formatDuration(remainingMs(active))} left.</div>
          <a className="btn primary" href={link(`/exam/${active.id}`)}>Resume exam</a>
        </div>
      )}

      <section className="stats">
        <Stat label="Exams completed" value={st.examsCompleted} />
        <Stat label="Average score" value={st.average == null ? '—' : `${st.average}%`} />
        <Stat label="Highest score" value={st.highest == null ? '—' : `${st.highest}%`} />
        <Stat label="Day streak" value={days} hint={!days ? 'Answer a question to start one' : progress.activity[today()] ? 'You practised today' : 'Practise today to keep it going'} />
        <Stat label="Bookmarked" value={bookmarks} hint={<a href={link('/bookmarks')}>Open bookmarks</a>} />
        <Stat label="To revise" value={wrong.length} hint={wrong.length ? <a href={link('/practice?mode=revision&pool=incorrect')}>Revise missed questions</a> : 'Questions you got wrong'} />
      </section>

      <div className="two-col">
        <section className="panel">
          <h2>Score over time</h2>
          <ScoreTrend points={st.trend} />
        </section>
        <section className="panel">
          <h2>By subject</h2>
          {strongest && weakest && <p className="small">Strongest: <b>{strongest.subject}</b> ({strongest.accuracy}%). Needs work: <b>{weakest.subject}</b> ({weakest.accuracy}%).</p>}
          <SubjectBars rows={st.subjects.map((s) => ({ subject: s.subject, accuracy: s.accuracy, correct: s.correct, total: s.seen }))} />
          {weakest && <a className="btn sm" href={link(`/practice?subject=${encodeURIComponent(weakest.subject)}`)}>Practise {weakest.subject}</a>}
        </section>
      </div>

      <section className="panel">
        <div className="panel-head"><h2>Recent exams</h2><a href={link('/history')}>All history</a></div>
        {recent.length === 0 ? <p className="muted">No exams yet. <a href={link('/setup')}>Set one up</a> — it takes under a minute.</p> : (
          <table className="table">
            <thead><tr><th>Exam</th><th>Taken</th><th>Score</th><th>Time</th><th></th></tr></thead>
            <tbody>
              {recent.map((a) => (
                <tr key={a.id}>
                  <td>{a.title}</td>
                  <td>{fmtDate(a.submittedAt)}</td>
                  <td><span className={`score-pill ${band(a.result.percent)}`}>{a.result.correct}/{a.result.total} · {a.result.percent}%</span></td>
                  <td>{formatDuration(a.result.timeSpentMs)}</td>
                  <td className="row-actions"><a href={link(`/results/${a.id}`)}>Results</a><a href={link(`/review/${a.id}?filter=incorrect`)}>Review</a></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
      <p className="muted small">You have answered {st.answered} different questions out of {questions.length} in the bank.</p>
    </div>
  );
}
