import { link } from '../lib/router.js';
import { useStore, selectQuestionsAll, selectQueue } from '../lib/store.js';
import { uniqueSorted } from '../lib/questions.js';

export default function Landing() {
  const questions = useStore((s) => selectQuestionsAll(s));
  const queue = useStore((s) => selectQueue(s));
  const active = useStore((s) => s.progress.activeAttemptId);
  const subjects = uniqueSorted(questions.map((q) => q.subject));
  const sheet = ['B', 'C', 'A', 'D', 'C', 'A', 'B', 'D'];
  return (
    <div className="landing">
      <section className="hero">
        <div className="hero-copy">
          <h1>Practise past aptitude questions the way the real test feels.</h1>
          <p className="lede">Timed computer-based exams from your own question bank, one question at a time, with a countdown that survives a refresh. Afterwards, see every mistake next to the right answer and the explanation.</p>
          <div className="hero-actions">
            {active ? <a className="btn primary lg" href={link(`/exam/${active}`)}>Resume your exam</a>
              : <a className="btn primary lg" href={link('/setup')}>Start a timed exam</a>}
            <a className="btn lg" href={link('/practice')}>Practise without a timer</a>
          </div>
          <p className="muted small">{questions.length} questions ready across {subjects.length} subjects{queue.length ? `, ${queue.length} waiting for your review` : ''}. Everything is saved in this browser.</p>
        </div>
        <div className="hero-sheet" aria-hidden="true">
          <div className="sheet-head"><span>Candidate answer sheet</span><span>Time left 42:17</span></div>
          {sheet.map((ans, i) => (
            <div className="sheet-row" key={i}>
              <span className="sheet-no">{i + 1}</span>
              {['A', 'B', 'C', 'D'].map((l) => <span key={l} className={`sheet-bub ${l === ans ? (i === 3 ? 'wrong' : 'filled') : ''} ${i === 3 && l === 'B' ? 'key' : ''}`}>{l}</span>)}
              {i === 3 && <span className="sheet-note">correct: B</span>}
            </div>
          ))}
        </div>
      </section>

      <section className="how">
        <h2>How it works</h2>
        <ol className="steps">
          <li><h3>Set up</h3><p>Pick a category, choose how many questions from each subject, and set the time. Questions and options are shuffled every time.</p></li>
          <li><h3>Sit the exam</h3><p>Move with Next and Previous or jump from the question grid. Mark questions to come back to. Time out submits for you.</p></li>
          <li><h3>Learn from it</h3><p>Results by subject, then a review of wrong and skipped questions with the correct answer and explanation.</p></li>
          <li><h3>Revise</h3><p>Bookmark hard questions and drill the ones you missed until you get them right.</p></li>
        </ol>
      </section>

      <section className="subjects-strip">
        <h2>In your bank now</h2>
        <ul className="chips">{subjects.map((s) => <li key={s}><a className="chip" href={link(`/practice?subject=${encodeURIComponent(s)}`)}>{s} <span className="muted">{questions.filter((q) => q.subject === s).length}</span></a></li>)}</ul>
      </section>
    </div>
  );
}
