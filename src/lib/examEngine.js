// Pure exam logic: question selection, option shuffling, scoring and timing.
// Nothing here touches the DOM or storage, so it is covered by unit tests.
import { createRng, shuffle, uid } from './random.js';

export const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

/**
 * Pick questions for each requested subject.
 * - respects the per-subject count
 * - filters by difficulty, excludes ids, prefers the least-seen questions (avoids needless repetition)
 * Returns { picked: Question[], shortfalls: [{subject, requested, available}] }
 */
export function selectQuestions(pool, { distribution, difficulty = 'Any', excludeIds = new Set(), seenCounts = {}, rng = Math.random, groupBySubject = true }) {
  const picked = [];
  const shortfalls = [];
  const used = new Set();
  for (const { subject, count, category } of distribution) {
    if (!count) continue;
    let candidates = pool.filter((q) => q.subject === subject && (!category || q.category === category)
      && (difficulty === 'Any' || q.difficulty === difficulty) && !excludeIds.has(q.id) && !used.has(q.id));
    // random tiebreak, then least-seen first
    candidates = shuffle(candidates, rng).sort((a, b) => (seenCounts[a.id] || 0) - (seenCounts[b.id] || 0));
    const chosen = shuffle(candidates.slice(0, count), rng);
    if (chosen.length < count) shortfalls.push({ subject, requested: count, available: chosen.length });
    chosen.forEach((q) => used.add(q.id));
    picked.push(...chosen);
  }
  return { picked: groupBySubject ? picked : shuffle(picked, rng), shortfalls };
}

/** Display order of the original option keys. Correct answer stays a key, so mapping can never drift. */
export function optionOrder(question, rng = Math.random) {
  const keys = Object.keys(question.options);
  return question.shuffleOptions === false ? keys : shuffle(keys, rng);
}

/** Build a new attempt object (exam, practice, revision or subject session). */
export function createAttempt({ questions, mode = 'exam', title = 'Examination', durationMin = null, config = {}, seed, now = Date.now() }) {
  const rng = createRng(seed ?? now);
  const timed = (mode === 'exam' || mode === 'subject') && durationMin > 0;
  return {
    id: uid('att'),
    mode,
    title,
    config,
    createdAt: now,
    startedAt: now,
    durationMs: timed ? durationMin * 60000 : null,
    deadline: timed ? now + durationMin * 60000 : null,
    status: 'active',
    items: questions.map((q) => ({ qid: q.id, key: q.answer, subject: q.subject, order: optionOrder(q, rng) })),
    answers: {},
    marked: {},
    revealed: {},
    currentIndex: 0,
    submittedAt: null,
    result: null,
  };
}

export function remainingMs(attempt, now = Date.now()) {
  if (!attempt.deadline) return null;
  return Math.max(0, attempt.deadline - now);
}

export function isExpired(attempt, now = Date.now()) {
  return attempt.deadline != null && now >= attempt.deadline;
}

/** Score an attempt. Works from the answer key frozen into the attempt at start time. */
export function scoreAttempt(attempt, now = Date.now()) {
  const bySubject = {};
  let correct = 0, incorrect = 0, unanswered = 0;
  const seen = new Set();
  for (const item of attempt.items) {
    if (seen.has(item.qid)) continue; // revision sessions may repeat an item; count it once
    seen.add(item.qid);
    const s = (bySubject[item.subject] ||= { total: 0, correct: 0, incorrect: 0, unanswered: 0 });
    s.total++;
    const given = attempt.answers[item.qid];
    if (!given) { unanswered++; s.unanswered++; }
    else if (given === item.key) { correct++; s.correct++; }
    else { incorrect++; s.incorrect++; }
  }
  const total = seen.size;
  const end = attempt.deadline ? Math.min(now, attempt.deadline) : now;
  return {
    total, correct, incorrect, unanswered,
    score: correct,
    percent: total ? Math.round((correct / total) * 1000) / 10 : 0,
    timeSpentMs: Math.max(0, end - attempt.startedAt),
    bySubject,
  };
}

export function submitAttempt(attempt, now = Date.now()) {
  return { ...attempt, status: 'submitted', submittedAt: now, result: scoreAttempt(attempt, now) };
}

export function statusOf(attempt, qid) {
  if (attempt.marked[qid]) return 'marked';
  return attempt.answers[qid] ? 'answered' : 'unanswered';
}

export function formatDuration(ms) {
  const total = Math.round(ms / 1000);
  const h = Math.floor(total / 3600), m = Math.floor((total % 3600) / 60), s = total % 60;
  const pad = (n) => String(n).padStart(2, '0');
  return h ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}
