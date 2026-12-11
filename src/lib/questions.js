// Question normalisation, validation and duplicate detection (shared by the bank and all importers).

export const DIFFICULTIES = ['Easy', 'Medium', 'Hard'];

const clean = (s) => (s == null ? '' : String(s)).replace(/[ \t\r]+/g, ' ').replace(/ *\n */g, '\n').replace(/\n{3,}/g, '\n\n').trim();
const norm = (s) => clean(s).toLowerCase().replace(/[^a-z0-9]/g, '');

/** Stable content fingerprint: same passage + question + option set => duplicate, whatever the id or option order. */
export function fingerprint(q) {
  const opts = Object.values(q.options || {}).map(norm).sort().join('|');
  const data = q.exhibits?.length ? norm(JSON.stringify(q.exhibits)) : '';
  const img = q.image ? `${q.image.length}:${q.image.slice(-60)}` : ''; // picture questions share their wording
  return `${norm(q.passage)}${data}${img}#${norm(q.question)}#${opts}`;
}

const LETTER_REF = /\b[Oo]ption\s*\(?[A-H]\b|\([A-H]\s?\)|\b[A-H]\s+is\s+(?:the\s+)?(?:best|correct|right)|answers? [A-H]\b/;

/**
 * Accepts loosely-shaped input (options as object OR array, answer as letter, index or text)
 * and returns { question, problems[] }. Never throws, never drops the item.
 */
export function normalizeQuestion(raw, defaults = {}) {
  const problems = [];
  const q = { ...defaults, ...raw };
  let options = q.options;
  if (Array.isArray(options)) options = Object.fromEntries(options.map((o, i) => [String.fromCharCode(65 + i), o]));
  options = Object.fromEntries(Object.entries(options || {}).map(([k, v]) => [String(k).trim().toUpperCase(), clean(v)]).filter(([, v]) => v));
  let answer = q.answer ?? q.correct ?? q.correctAnswer ?? null;
  if (typeof answer === 'number') answer = String.fromCharCode(65 + answer);
  if (typeof answer === 'string') {
    const a = answer.trim();
    if (options[a.toUpperCase()]) answer = a.toUpperCase();
    else {
      const byText = Object.entries(options).find(([, v]) => norm(v) === norm(a));
      answer = byText ? byText[0] : null;
    }
  }
  const explanation = clean(q.explanation ?? q.solution);
  const out = {
    id: clean(q.id) || null,
    category: clean(q.category) || 'Uncategorised',
    subject: clean(q.subject) || 'General',
    topic: clean(q.topic) || 'General',
    difficulty: DIFFICULTIES.includes(q.difficulty) ? q.difficulty : (q.difficulty ? capital(q.difficulty) : 'Medium'),
    passage: clean(q.passage) || null,
    question: clean(q.question ?? q.text ?? q.stem),
    options,
    answer,
    explanation,
    image: q.image || null,
    exhibits: normalizeExhibits(q.exhibits, problems),
    shuffleOptions: q.shuffleOptions ?? !LETTER_REF.test(explanation),
    source: clean(q.source) || null,
    flags: Array.isArray(q.flags) ? q.flags : [],
    reviewNote: q.reviewNote || null,
  };
  if (!DIFFICULTIES.includes(out.difficulty)) out.difficulty = 'Medium';
  if (!out.question) problems.push('Question text is missing');
  if (Object.keys(options).length < 2) problems.push('Needs at least two options');
  if (!out.answer) problems.push(q.answer || q.correct ? 'Answer does not match any option' : 'No correct answer given');
  return { question: out, problems };
}

/** Data tables shown with a question: [{ title, columns: [..], rows: [[..]], note }] */
export function normalizeExhibits(ex, problems = []) {
  if (ex == null || (Array.isArray(ex) && !ex.length)) return null;
  const list = Array.isArray(ex) ? ex : [ex];
  const ok = list.filter((t) => t && Array.isArray(t.rows) && t.rows.every(Array.isArray));
  if (ok.length !== list.length) problems.push('A data table is not in the expected format');
  return ok.length ? ok.map((t) => ({ title: clean(t.title) || null, columns: Array.isArray(t.columns) ? t.columns.map(String) : null, rows: t.rows, note: clean(t.note) || null })) : null;
}

function capital(s) { s = String(s).toLowerCase(); return s.charAt(0).toUpperCase() + s.slice(1); }

export function isExamReady(q) {
  return !!(q.question && q.answer && q.options && q.options[q.answer] && Object.keys(q.options).length >= 2);
}

/** Split incoming questions into new / duplicates, against an existing list and against each other. */
export function dedupe(incoming, existing) {
  const byId = new Set(existing.map((q) => q.id));
  const byPrint = new Map(existing.map((q) => [fingerprint(q), q.id]));
  const fresh = [], duplicates = [];
  for (const q of incoming) {
    const fp = fingerprint(q);
    if (byPrint.has(fp)) { duplicates.push({ question: q, matches: byPrint.get(fp) }); continue; }
    if (q.id && byId.has(q.id)) q.id = `${q.id}-${Math.random().toString(36).slice(2, 6)}`; // same id, different content
    byPrint.set(fp, q.id); if (q.id) byId.add(q.id);
    fresh.push(q);
  }
  return { fresh, duplicates };
}

export function uniqueSorted(list) { return [...new Set(list.filter(Boolean))].sort((a, b) => a.localeCompare(b)); }
