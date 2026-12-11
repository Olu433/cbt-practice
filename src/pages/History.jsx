import { useState } from 'react';
import { link } from '../lib/router.js';
import { useStore, deleteAttempt } from '../lib/store.js';
import { fmtDate } from '../lib/stats.js';
import { formatDuration } from '../lib/examEngine.js';
import { band } from '../components/charts.jsx';
import { Confirm, Empty } from '../components/ui.jsx';

const MODE = { exam: 'Exam', subject: 'Timed subject test', practice: 'Practice', revision: 'Revision' };

export default function History() {
  const progress = useStore((s) => s.progress);
  const [del, setDel] = useState(null);
  const list = progress.attemptOrder.map((id) => progress.attempts[id]).filter(Boolean);
  if (!list.length) return <div className="page"><h1>History</h1><Empty title="No attempts yet" action={<a className="btn primary" href={link('/setup')}>Take an exam</a>}>Every exam and practice session you finish is listed here.</Empty></div>;
  return (
    <div className="page">
      <h1>History</h1>
      <table className="table">
        <thead><tr><th>Name</th><th>Type</th><th>Started</th><th>Score</th><th>Time</th><th></th></tr></thead>
        <tbody>
          {list.map((a) => (
            <tr key={a.id}>
              <td>{a.title}</td>
              <td>{MODE[a.mode] || a.mode}</td>
              <td>{fmtDate(a.startedAt)}</td>
              <td>{a.result ? <span className={`score-pill ${band(a.result.percent)}`}>{a.result.correct}/{a.result.total} · {a.result.percent}%</span> : <span className="tag">In progress</span>}</td>
              <td>{a.result ? formatDuration(a.result.timeSpentMs) : '—'}</td>
              <td className="row-actions">
                {a.status === 'active'
                  ? <a href={link(a.deadline ? `/exam/${a.id}` : `/practice?attempt=${a.id}`)}>Resume</a>
                  : <><a href={link(`/results/${a.id}`)}>Results</a><a href={link(`/review/${a.id}`)}>Review</a></>}
                <button className="linklike danger-text" onClick={() => setDel(a)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Confirm open={!!del} danger title="Delete this attempt?" confirmLabel="Delete attempt" onCancel={() => setDel(null)} onConfirm={() => { deleteAttempt(del.id); setDel(null); }}>
        <p>“{del?.title}” and its answers will be removed from your history and averages.</p>
      </Confirm>
    </div>
  );
}
