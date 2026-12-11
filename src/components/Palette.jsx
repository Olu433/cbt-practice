// Question-number palette drawn like the bubble column of an answer sheet.
export function Palette({ items, current, statusOf, onJump, legend = true }) {
  return (
    <nav className="palette" aria-label="Question navigator">
      <ol className="palette-grid">
        {items.map((it, i) => {
          const st = statusOf(it, i);
          return (
            <li key={i}>
              <button className={`pbub ${st} ${i === current ? 'current' : ''}`} onClick={() => onJump(i)}
                aria-current={i === current ? 'step' : undefined} aria-label={`Question ${i + 1}, ${st}`}>
                {i + 1}
              </button>
            </li>
          );
        })}
      </ol>
      {legend && (
        <ul className="palette-legend">
          <li><span className="pbub mini answered" />Answered</li>
          <li><span className="pbub mini unanswered" />Not answered</li>
          <li><span className="pbub mini marked" />Marked for review</li>
        </ul>
      )}
    </nav>
  );
}
