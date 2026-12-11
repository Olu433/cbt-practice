import { useState } from 'react';
import { DIFFICULTIES, normalizeQuestion } from '../lib/questions.js';
import { LETTERS } from '../lib/examEngine.js';

/** Edit form shared by "Add question", "Edit" in the bank and the review queue. */
export function QuestionEditor({ initial, onSave, onCancel, saveLabel = 'Save', extraActions, subjects = [], categories = [] }) {
  const [q, setQ] = useState(() => ({
    category: '', subject: '', topic: '', difficulty: 'Medium', passage: '', question: '', explanation: '', image: '',
    shuffleOptions: true, ...initial, exhibitsText: initial?.exhibits?.length ? JSON.stringify(initial.exhibits, null, 1) : '', options: { ...(initial?.options || { A: '', B: '', C: '', D: '' }) },
  }));
  const [errors, setErrors] = useState([]);
  const set = (k, v) => setQ((x) => ({ ...x, [k]: v }));
  const keys = Object.keys(q.options);
  const setOpt = (k, v) => setQ((x) => ({ ...x, options: { ...x.options, [k]: v } }));
  const addOpt = () => setOpt(LETTERS[keys.length], '');
  const removeOpt = (k) => setQ((x) => {
    const vals = Object.entries(x.options).filter(([kk]) => kk !== k).map(([, v]) => v);
    const answerText = x.options[x.answer];
    const options = Object.fromEntries(vals.map((v, i) => [LETTERS[i], v]));
    const answer = Object.entries(options).find(([, v]) => v === answerText)?.[0] || null;
    return { ...x, options, answer };
  });

  function submit(e) {
    e.preventDefault();
    let exhibits = null;
    if (q.exhibitsText.trim()) {
      try { exhibits = JSON.parse(q.exhibitsText); } catch { setErrors(['Data tables: this is not valid JSON.']); return; }
    }
    const { exhibitsText, ...rest } = q;
    const { question, problems } = normalizeQuestion({ ...rest, exhibits, image: q.image || null }, {});
    if (problems.length) { setErrors(problems); return; }
    onSave({ ...initial, ...question, id: initial?.id || question.id });
  }

  return (
    <form className="editor" onSubmit={submit}>
      {initial?.reviewNote && <p className="banner warn small"><b>Why this needs review:</b> {initial.reviewNote}</p>}
      <div className="field-row">
        <label className="field">Category<input list="dl-cat" value={q.category} onChange={(e) => set('category', e.target.value)} required /></label>
        <label className="field">Subject<input list="dl-sub" value={q.subject} onChange={(e) => set('subject', e.target.value)} required /></label>
        <label className="field">Topic<input value={q.topic} onChange={(e) => set('topic', e.target.value)} /></label>
        <label className="field">Difficulty<select value={q.difficulty} onChange={(e) => set('difficulty', e.target.value)}>{DIFFICULTIES.map((d) => <option key={d}>{d}</option>)}</select></label>
      </div>
      <datalist id="dl-cat">{categories.map((c) => <option key={c} value={c} />)}</datalist>
      <datalist id="dl-sub">{subjects.map((c) => <option key={c} value={c} />)}</datalist>
      <label className="field">Passage (optional)<textarea rows="3" value={q.passage || ''} onChange={(e) => set('passage', e.target.value)} /></label>
      <details open={!!q.exhibitsText}>
        <summary className="small">Data tables (for numerical questions)</summary>
        <label className="field">Tables as JSON — e.g. [{"{"}"title": "Sales", "columns": ["Month", "Units"], "rows": [["Jan", 34], ["Feb", 47]], "note": null{"}"}]
          <textarea rows="6" className="mono" value={q.exhibitsText} onChange={(e) => set('exhibitsText', e.target.value)} spellCheck="false" />
        </label>
      </details>
      <label className="field">Question<textarea rows="3" value={q.question} onChange={(e) => set('question', e.target.value)} required /></label>
      <fieldset className="opt-edit">
        <legend>Options — select the correct answer</legend>
        {keys.map((k) => (
          <div className="opt-row" key={k}>
            <label className="opt-radio"><input type="radio" name="answer" checked={q.answer === k} onChange={() => set('answer', k)} /> {k}</label>
            <input value={q.options[k]} onChange={(e) => setOpt(k, e.target.value)} aria-label={`Option ${k}`} />
            {keys.length > 2 && <button type="button" className="btn sm ghost" onClick={() => removeOpt(k)} aria-label={`Remove option ${k}`}>Remove</button>}
          </div>
        ))}
        {keys.length < 8 && <button type="button" className="btn sm" onClick={addOpt}>Add option</button>}
      </fieldset>
      <label className="field">Explanation or solution<textarea rows="3" value={q.explanation || ''} onChange={(e) => set('explanation', e.target.value)} placeholder="Leave blank if you don't have one — learners will see that no explanation was provided." /></label>
      <div className="field-row">
        <label className="field grow">Image or diagram URL (optional)<input value={q.image || ''} onChange={(e) => set('image', e.target.value)} placeholder="https://… or data:image/…" /></label>
        <label className="check"><input type="checkbox" checked={q.shuffleOptions !== false} onChange={(e) => set('shuffleOptions', e.target.checked)} /> Shuffle options (turn off for True/False/Can't say or if the explanation names option letters)</label>
      </div>
      {errors.length > 0 && <ul className="errors" role="alert">{errors.map((e) => <li key={e}>{e}</li>)}</ul>}
      <div className="form-actions">
        <button className="btn primary" type="submit">{saveLabel}</button>
        {extraActions}
        {onCancel && <button className="btn ghost" type="button" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
