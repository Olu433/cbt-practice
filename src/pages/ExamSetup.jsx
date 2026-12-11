import { useMemo, useState } from 'react';
import { navigate, link } from '../lib/router.js';
import { useStore, selectQuestionsAll, startAttempt, setSetting } from '../lib/store.js';
import { uniqueSorted } from '../lib/questions.js';
import { toast } from '../components/ui.jsx';

const PRESETS = [
  { name: 'General Aptitude Test', category: 'General Aptitude (Sample)', minutes: 60, rows: { Mathematics: 25, 'English Language': 25 } },
  { name: 'First Bank-style aptitude test', category: 'First Bank Aptitude', minutes: 45,
    rows: { 'Critical Reasoning': 8, 'Verbal Reasoning': 10, 'Numerical Reasoning': 10, 'Abstract Reasoning': 10, 'Word Relationships': 5, Vocabulary: 4, Spelling: 3 } },
  { name: 'Workforce Ability Test', category: 'Workforce Ability Test', minutes: 50,
    rows: { 'Verbal Reasoning': 15, 'Abstract Reasoning': 10, 'Numerical Reasoning': 15, 'Critical Reasoning': 6, 'English Usage': 2, 'General Knowledge': 2 } },
  { name: 'Workforce Online-style test', category: 'Workforce Online Pack', minutes: 50,
    rows: { 'Numerical Reasoning': 18, 'Verbal Reasoning': 16, 'Critical Reasoning': 8, 'Abstract Reasoning': 8 } },
  { name: 'Workforce practice (original)', category: 'Workforce Practice (Original)', minutes: 25,
    rows: { 'Numerical Reasoning': 10, 'Verbal Reasoning': 10, 'Critical Reasoning': 5 } },
  { name: 'Numerical reasoning drill', category: 'All', minutes: 25, rows: { 'Numerical Reasoning': 20 } },
  { name: 'Mixed quick test', category: 'All', minutes: 15, rows: { 'Critical Reasoning': 5, 'Verbal Reasoning': 5, Vocabulary: 5 } },
];

export default function ExamSetup({ query }) {
  const questions = useStore((s) => selectQuestionsAll(s));
  const qstats = useStore((s) => s.progress.qstats);
  const groupBySubject = useStore((s) => s.settings.groupBySubject);
  const retake = useStore((s) => (query.retake ? s.progress.attempts[query.retake] : null));
  const categories = uniqueSorted(questions.map((q) => q.category));

  const init = retake?.config?.distribution
    ? { category: retake.config.category || 'All', counts: Object.fromEntries(retake.config.distribution.map((d) => [d.subject, d.count])), minutes: retake.config.durationMin || 30, title: retake.title }
    : query.subject ? { category: 'All', counts: { [query.subject]: 20 }, minutes: 20, title: '' }
    : { category: PRESETS[1].category, counts: PRESETS[1].rows, minutes: PRESETS[1].minutes, title: PRESETS[1].name };

  const [category, setCategory] = useState(init.category);
  const [counts, setCounts] = useState(init.counts);
  const [minutes, setMinutes] = useState(init.minutes);
  const [title, setTitle] = useState(init.title);
  const [difficulty, setDifficulty] = useState(retake?.config?.difficulty || 'Any');
  const [excludeAnswered, setExclude] = useState(false);

  const pool = useMemo(() => questions.filter((q) => (category === 'All' || q.category === category)
    && (difficulty === 'Any' || q.difficulty === difficulty) && !(excludeAnswered && qstats[q.id])), [questions, category, difficulty, excludeAnswered, qstats]);
  const subjects = uniqueSorted(questions.filter((q) => category === 'All' || q.category === category).map((q) => q.subject));
  const available = (s) => pool.filter((q) => q.subject === s).length;
  const total = subjects.reduce((n, s) => n + Math.min(counts[s] || 0, available(s)), 0);

  function applyPreset(p) {
    setCategory(p.category); setCounts(p.rows); setMinutes(p.minutes); setTitle(p.name);
  }
  function start(e) {
    e.preventDefault();
    const distribution = subjects.filter((s) => counts[s] > 0).map((s) => ({ subject: s, count: Number(counts[s]), category: category === 'All' ? undefined : category }));
    if (!distribution.length) { toast('Choose at least one subject and a number of questions.', 'warn'); return; }
    if (!(minutes > 0)) { toast('Set a duration of at least one minute.', 'warn'); return; }
    const name = title.trim() || (distribution.length === 1 ? `${distribution[0].subject} test` : 'Custom exam');
    const res = startAttempt({ mode: 'exam', title: name, distribution, durationMin: Number(minutes), difficulty, excludeAnswered, config: { category } });
    if (res.error) { toast(res.error, 'warn'); return; }
    if (res.shortfalls.length) toast(`Not enough questions for ${res.shortfalls.map((s) => `${s.subject} (${s.available} of ${s.requested})`).join(', ')} — using what is available.`, 'warn');
    navigate(`/exam/${res.attempt.id}`, { replace: true });
  }

  return (
    <div className="page narrow">
      <h1>Set up an exam</h1>
      <p className="muted">Questions are drawn at random from your bank, favouring ones you have seen least. Options are shuffled too.</p>
      <section className="presets">
        {PRESETS.filter((p) => p.category === 'All' || categories.includes(p.category)).map((p) => (
          <button key={p.name} className="preset" onClick={() => applyPreset(p)} type="button">
            <b>{p.name}</b>
            <span>{Object.values(p.rows).reduce((a, b) => a + b, 0)} questions · {p.minutes} min</span>
          </button>
        ))}
      </section>

      <form className="form" onSubmit={start}>
        <div className="field-row">
          <label className="field">Category
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="All">All categories</option>
              {categories.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
          <label className="field">Difficulty
            <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
              {['Any', 'Easy', 'Medium', 'Hard'].map((d) => <option key={d}>{d}</option>)}
            </select>
          </label>
        </div>

        <fieldset className="subject-table">
          <legend>Questions per subject</legend>
          {subjects.map((s) => (
            <div className="subject-row" key={s}>
              <label htmlFor={`n-${s}`}>{s}</label>
              <input id={`n-${s}`} type="number" min="0" max={available(s)} value={counts[s] || 0}
                onChange={(e) => setCounts({ ...counts, [s]: Math.max(0, Number(e.target.value) || 0) })} />
              <span className={`avail ${counts[s] > available(s) ? 'short' : ''}`}>{available(s)} available</span>
            </div>
          ))}
          <div className="subject-row total"><span>Total</span><b>{total} questions</b><span /></div>
        </fieldset>

        <div className="field-row">
          <label className="field">Duration (minutes)
            <input type="number" min="1" max="300" value={minutes} onChange={(e) => setMinutes(Number(e.target.value))} />
          </label>
          <label className="field grow">Exam name
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Mock test 3" />
          </label>
        </div>
        <label className="check"><input type="checkbox" checked={excludeAnswered} onChange={(e) => setExclude(e.target.checked)} /> Leave out questions I have already answered</label>
        <label className="check"><input type="checkbox" checked={!groupBySubject} onChange={(e) => setSetting('groupBySubject', !e.target.checked)} /> Mix subjects together (otherwise each subject is a section, shuffled within)</label>
        <div className="form-actions">
          <button className="btn primary lg" type="submit" disabled={!total}>Start exam ({total} questions, {minutes} min)</button>
          <a className="btn ghost" href={link('/dashboard')}>Cancel</a>
        </div>
      </form>
    </div>
  );
}
