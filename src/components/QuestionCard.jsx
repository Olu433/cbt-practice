import { useState } from 'react';
import { LETTERS } from '../lib/examEngine.js';
import { Icon } from './ui.jsx';
import { Exhibit } from './Exhibit.jsx';

/**
 * Renders one question. `order` is the display order of the original option keys, so the
 * correct answer is always compared by key — never by displayed letter.
 */
export function QuestionCard({ q, order, selected, onSelect, reveal = false, number, total, bookmarked, onBookmark, children }) {
  const keys = order || Object.keys(q.options);
  const [passageOpen, setPassageOpen] = useState(true);
  return (
    <article className="qcard">
      <header className="qcard-head">
        <div className="qmeta">
          {number != null && <span className="qnum">Question {number}{total ? ` of ${total}` : ''}</span>}
          <span className="qsubject">{q.subject} · {q.topic}</span>
        </div>
        {onBookmark && (
          <button className={`icon-btn ${bookmarked ? 'on' : ''}`} onClick={onBookmark} aria-pressed={!!bookmarked}
            title={bookmarked ? 'Remove bookmark (S)' : 'Bookmark this question (S)'}>
            <Icon name="star" /> <span>{bookmarked ? 'Bookmarked' : 'Bookmark'}</span>
          </button>
        )}
      </header>
      {(q.passage || q.exhibits?.length > 0) && (
        <section className={`passage ${q.exhibits?.length ? 'data' : ''}`}>
          <button className="passage-toggle" onClick={() => setPassageOpen((o) => !o)} aria-expanded={passageOpen}>
            {passageOpen ? (q.exhibits?.length ? 'Hide data' : 'Hide passage') : (q.exhibits?.length ? 'Show data' : 'Show passage')}
          </button>
          {passageOpen && <>
            {q.passage && <p>{q.passage}</p>}
            {q.exhibits?.map((t, i) => <Exhibit key={i} table={t} />)}
          </>}
        </section>
      )}
      <p className="qtext">{q.question}</p>
      {q.image && <img className="qimage" src={q.image} alt="Diagram for this question" />}
      <div className="options" role="radiogroup" aria-label="Answer options">
        {keys.map((key, i) => {
          const isSel = selected === key;
          const isRight = reveal && key === q.answer;
          const isWrong = reveal && isSel && key !== q.answer;
          return (
            <button key={key} role="radio" aria-checked={isSel} disabled={reveal || !onSelect}
              className={`option ${isSel ? 'selected' : ''} ${isRight ? 'right' : ''} ${isWrong ? 'wrong' : ''}`}
              onClick={() => onSelect?.(isSel ? null : key)}>
              <span className="bubble" aria-hidden="true">{LETTERS[i]}</span>
              <span className="option-text">{q.options[key]}</span>
              {isRight && <span className="verdict">Correct answer</span>}
              {isWrong && <span className="verdict">Your answer</span>}
            </button>
          );
        })}
      </div>
      {children}
    </article>
  );
}

export function Explanation({ q, order, selected }) {
  const keys = order || Object.keys(q.options);
  const letterOf = (k) => LETTERS[keys.indexOf(k)];
  const opt = (k) => (q.options[k] || '').replace(/[.\s]+$/, '');
  const outcome = !selected ? 'unanswered' : selected === q.answer ? 'correct' : 'incorrect';
  return (
    <section className={`explain ${outcome}`}>
      <p className="explain-verdict">
        {outcome === 'correct' && <>You answered correctly: <b>{letterOf(q.answer)}. {opt(q.answer)}</b></>}
        {outcome === 'incorrect' && <>You chose <b>{letterOf(selected)}. {opt(selected)}</b>. The correct answer is <b>{letterOf(q.answer)}. {opt(q.answer)}</b>.</>}
        {outcome === 'unanswered' && <>Not answered. The correct answer is <b>{letterOf(q.answer)}. {opt(q.answer)}</b>.</>}
      </p>
      <h4>Explanation</h4>
      {q.explanation
        ? <p>{q.explanation}</p>
        : <p className="muted">No explanation has been provided for this question.</p>}
      {!q.shuffleOptions && q.explanation && /\b[A-E]\b/.test(q.explanation) && <p className="fine">Option letters in this explanation match the order shown above.</p>}
      {q.source && <p className="fine">Source: {q.source}</p>}
    </section>
  );
}
