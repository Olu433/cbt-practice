// Small dependency-free SVG charts. Each one has native hover tooltips (<title>) and a table view.
import { useState } from 'react';

export function ScoreTrend({ points }) {
  const [hover, setHover] = useState(null);
  if (points.length < 2) return <p className="muted">Complete at least two examinations to see your trend.</p>;
  const W = 640, H = 220, L = 40, R = 16, T = 16, B = 28;
  const x = (i) => L + (i * (W - L - R)) / (points.length - 1);
  const y = (p) => T + ((100 - p) * (H - T - B)) / 100;
  const d = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.percent).toFixed(1)}`).join(' ');
  return (
    <figure className="chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Score trend across ${points.length} examinations`}>
        {[0, 25, 50, 75, 100].map((g) => (
          <g key={g}>
            <line x1={L} x2={W - R} y1={y(g)} y2={y(g)} className="grid" />
            <text x={L - 8} y={y(g) + 4} className="axis" textAnchor="end">{g}%</text>
          </g>
        ))}
        <path d={d} className="series-line" />
        {points.map((p, i) => (
          <g key={p.id} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
            <circle cx={x(i)} cy={y(p.percent)} r="12" fill="transparent" />
            <circle cx={x(i)} cy={y(p.percent)} r={hover === i ? 6 : 4} className="series-dot" />
            <title>{`${p.title} — ${p.percent}% (${new Date(p.at).toLocaleDateString()})`}</title>
          </g>
        ))}
        <text x={x(points.length - 1)} y={y(points.at(-1).percent) - 12} textAnchor="end" className="label-strong">{points.at(-1).percent}%</text>
        <text x={L} y={H - 6} className="axis">Oldest</text>
        <text x={W - R} y={H - 6} className="axis" textAnchor="end">Latest</text>
      </svg>
      {hover != null && <figcaption className="tip">{points[hover].title}: <b>{points[hover].percent}%</b> on {new Date(points[hover].at).toLocaleDateString()}</figcaption>}
      <details className="table-view"><summary>Show as table</summary>
        <table><thead><tr><th>Date</th><th>Exam</th><th>Score</th></tr></thead>
          <tbody>{points.map((p) => <tr key={p.id}><td>{new Date(p.at).toLocaleDateString()}</td><td>{p.title}</td><td>{p.percent}%</td></tr>)}</tbody></table>
      </details>
    </figure>
  );
}

/** Horizontal accuracy bars; value labels in text ink, bar colour reflects band with a text label. */
export function SubjectBars({ rows }) {
  if (!rows.length) return <p className="muted">Answer some questions to see how you do in each subject.</p>;
  return (
    <div className="bars" role="list">
      {rows.map((r) => (
        <div className="bar-row" role="listitem" key={r.subject} title={`${r.subject}: ${r.correct} of ${r.total} correct`}>
          <div className="bar-label">{r.subject}</div>
          <div className="bar-track"><div className={`bar-fill ${band(r.accuracy)}`} style={{ width: `${Math.max(r.accuracy, 1)}%` }} /></div>
          <div className="bar-value">{r.accuracy}% <span className="muted">({r.correct}/{r.total})</span></div>
        </div>
      ))}
    </div>
  );
}
export const band = (p) => (p >= 70 ? 'good' : p >= 50 ? 'ok' : 'weak');

/** Correct / incorrect / unanswered as one segmented bar with labels (no colour-only meaning). */
export function ResultBar({ correct, incorrect, unanswered }) {
  const total = correct + incorrect + unanswered || 1;
  const seg = [['correct', 'Correct', correct], ['incorrect', 'Incorrect', incorrect], ['unanswered', 'Unanswered', unanswered]];
  return (
    <div>
      <div className="seg-bar" role="img" aria-label={`${correct} correct, ${incorrect} incorrect, ${unanswered} unanswered`}>
        {seg.filter(([, , n]) => n > 0).map(([k, l, n]) => <div key={k} className={`seg ${k}`} style={{ flexGrow: n }} title={`${l}: ${n}`} />)}
      </div>
      <ul className="legend">
        {seg.map(([k, l, n]) => <li key={k}><span className={`swatch ${k}`} />{l} <b>{n}</b> <span className="muted">({Math.round((n / total) * 100)}%)</span></li>)}
      </ul>
    </div>
  );
}
