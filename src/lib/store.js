// App state: a tiny external store persisted to localStorage in three slices
// (bank edits, progress, settings). Only slices that changed are written.
import { useSyncExternalStore } from 'react';
import { createAttempt, submitAttempt, isExpired, selectQuestions } from './examEngine.js';
import { isExamReady } from './questions.js';
import { createRng } from './random.js';

const PREFIX = 'cbt-practice:v1:';
const SLICES = ['bank', 'progress', 'settings'];
const EMPTY = {
  bank: { userQuestions: [], overrides: {}, deletedIds: [], resolvedQueue: {}, userQueue: [] },
  progress: { attempts: {}, attemptOrder: [], activeAttemptId: null, bookmarks: {}, qstats: {}, reviewPos: {}, activity: {} },
  settings: { theme: 'system', groupBySubject: true },
};

function read(slice) {
  try {
    const raw = localStorage.getItem(PREFIX + slice);
    return raw ? { ...EMPTY[slice], ...JSON.parse(raw) } : structuredClone(EMPTY[slice]);
  } catch { return structuredClone(EMPTY[slice]); }
}

let state = {
  ...Object.fromEntries(SLICES.map((s) => [s, read(s)])),
  builtIn: [], builtInQueue: [], loaded: false, loadError: null, storageError: null,
};
const listeners = new Set();

function persist(prev, next) {
  for (const s of SLICES) {
    if (prev[s] === next[s]) continue;
    try { localStorage.setItem(PREFIX + s, JSON.stringify(next[s])); next.storageError = null; }
    catch (e) { next.storageError = 'Your browser storage is full, so the latest changes were not saved. Export a backup and delete old attempts.'; }
  }
}

export function setState(updater) {
  const prev = state;
  const next = typeof updater === 'function' ? updater(prev) : { ...prev, ...updater };
  if (next === prev) return;
  persist(prev, next);
  state = next;
  cache.questions = null;
  listeners.forEach((l) => l());
}
export const getState = () => state;
const subscribe = (l) => { listeners.add(l); return () => listeners.delete(l); };
export function useStore(selector = (s) => s) {
  return useSyncExternalStore(subscribe, () => selector(state));
}

// keep tabs in sync (e.g. exam open in two tabs)
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (!e.key?.startsWith(PREFIX)) return;
    const slice = e.key.slice(PREFIX.length);
    if (SLICES.includes(slice)) { state = { ...state, [slice]: read(slice) }; cache.questions = null; listeners.forEach((l) => l()); }
  });
}

// ------------------------------------------------------------------ loading
export async function loadBuiltInBank() {
  try {
    const base = import.meta.env.BASE_URL;
    const [bank, queue] = await Promise.all([
      fetch(`${base}data/question-bank.json`).then((r) => r.json()),
      fetch(`${base}data/review-queue.json`).then((r) => r.json()).catch(() => ({ questions: [] })),
    ]);
    setState((s) => ({ ...s, builtIn: bank.questions, builtInQueue: queue.questions, loaded: true }));
  } catch (e) {
    setState((s) => ({ ...s, loaded: true, loadError: 'The built-in question bank could not be loaded. Check your connection and reload.' }));
  }
}

// ------------------------------------------------------------------ selectors
const cache = { questions: null };
/** All approved, exam-ready questions: built-in (minus deletions, plus edits) + your own. */
export function selectQuestionsAll(s = state) {
  if (cache.questions) return cache.questions;
  const del = new Set(s.bank.deletedIds);
  const builtIn = s.builtIn.filter((q) => !del.has(q.id)).map((q) => (s.bank.overrides[q.id] ? { ...q, ...s.bank.overrides[q.id], edited: true } : q));
  const own = s.bank.userQuestions.filter((q) => !del.has(q.id));
  cache.questions = [...builtIn, ...own].filter(isExamReady);
  return cache.questions;
}
const memo = (fn) => { let lastArgs = [], last; return (...args) => { if (args.length === lastArgs.length && args.every((a, i) => a === lastArgs[i])) return last; lastArgs = args; return (last = fn(...args)); }; };
const queueOf = memo((builtInQueue, userQueue, resolved) => {
  const byId = new Map(builtInQueue.map((q) => [q.id, q]));
  for (const q of userQueue) byId.set(q.id, q); // your edits replace the built-in version
  return [...byId.values()].filter((q) => !resolved[q.id]);
});
export function selectQueue(s = state) {
  return queueOf(s.builtInQueue, s.bank.userQueue, s.bank.resolvedQueue);
}
export const questionMap = () => new Map(selectQuestionsAll().map((q) => [q.id, q]));
export function findQuestion(id) {
  return selectQuestionsAll().find((q) => q.id === id) || null;
}

// ------------------------------------------------------------------ activity / streak
const today = (d = new Date()) => d.toLocaleDateString('en-CA'); // YYYY-MM-DD in local time
function logActivity(progress, n = 1) {
  const key = today();
  return { ...progress, activity: { ...progress.activity, [key]: (progress.activity[key] || 0) + n } };
}
export function streak(activity, now = new Date()) {
  let count = 0;
  const d = new Date(now);
  if (!activity[today(d)]) d.setDate(d.getDate() - 1); // today not yet practised: streak still alive from yesterday
  while (activity[today(d)]) { count++; d.setDate(d.getDate() - 1); }
  return count;
}

// ------------------------------------------------------------------ question stats
function recordResults(progress, entries) {
  const qstats = { ...progress.qstats };
  for (const { qid, correct } of entries) {
    const prev = qstats[qid] || { seen: 0, correct: 0, wrong: 0 };
    qstats[qid] = {
      ...prev, seen: prev.seen + 1, correct: prev.correct + (correct ? 1 : 0), wrong: prev.wrong + (correct ? 0 : 1),
      last: correct ? 'correct' : 'wrong', lastAt: Date.now(),
    };
  }
  return { ...progress, qstats };
}
const incorrectOf = memo((qstats) => Object.entries(qstats)
  .filter(([, st]) => st.last === 'wrong' && !(st.masteredAt && st.masteredAt >= st.lastAt))
  .map(([id]) => id));
export function incorrectIds(s = state) { return incorrectOf(s.progress.qstats); }

// ------------------------------------------------------------------ attempts
function putAttempt(s, attempt, extra = {}) {
  const exists = !!s.progress.attempts[attempt.id];
  return {
    ...s,
    progress: {
      ...s.progress, ...extra,
      attempts: { ...s.progress.attempts, [attempt.id]: attempt },
      attemptOrder: exists ? s.progress.attemptOrder : [attempt.id, ...s.progress.attemptOrder],
    },
  };
}

/** Build and start an attempt. Returns { attempt, shortfalls } or { error }. */
export function startAttempt({ mode, title, distribution, durationMin, difficulty, excludeAnswered, questionIds, config = {} }) {
  const all = selectQuestionsAll();
  let picked, shortfalls = [];
  if (questionIds) {
    const map = new Map(all.map((q) => [q.id, q]));
    picked = questionIds.map((id) => map.get(id)).filter(Boolean);
  } else {
    const seenCounts = Object.fromEntries(Object.entries(state.progress.qstats).map(([k, v]) => [k, v.seen]));
    const excludeIds = excludeAnswered ? new Set(Object.keys(state.progress.qstats)) : new Set();
    ({ picked, shortfalls } = selectQuestions(all, {
      distribution, difficulty, excludeIds, seenCounts, rng: createRng(Date.now()), groupBySubject: state.settings.groupBySubject,
    }));
  }
  if (!picked.length) return { error: 'No questions match these settings. Try another subject, difficulty, or turn off “exclude answered”.' };
  const attempt = createAttempt({
    questions: picked, mode, title, durationMin,
    config: { ...config, distribution, durationMin, difficulty, excludeAnswered, mode, title },
  });
  setState((s) => putAttempt(s, attempt, attempt.deadline ? { activeAttemptId: attempt.id } : {}));
  return { attempt, shortfalls };
}

export function updateAttempt(id, patch) {
  setState((s) => {
    const a = s.progress.attempts[id];
    if (!a || a.status !== 'active') return s;
    const next = typeof patch === 'function' ? patch(a) : { ...a, ...patch };
    return putAttempt(s, next);
  });
}

export function finishAttempt(id) {
  setState((s) => {
    const a = s.progress.attempts[id];
    if (!a || a.status !== 'active') return s;
    const done = submitAttempt(a);
    let progress = { ...s.progress };
    if (a.mode !== 'practice' && a.mode !== 'revision') {
      // practice modes record each question as it is checked; exams record on submission
      const answered = [...new Set(done.items.map((i) => i.qid))].filter((qid) => done.answers[qid])
        .map((qid) => ({ qid, correct: done.answers[qid] === done.items.find((i) => i.qid === qid).key }));
      progress = recordResults(progress, answered);
      progress = logActivity(progress, answered.length || 1);
    }
    if (progress.activeAttemptId === id) progress.activeAttemptId = null;
    return putAttempt({ ...s, progress }, done);
  });
}

/** Practice / revision: check one answer immediately. */
export function checkAnswer(attemptId, qid) {
  setState((s) => {
    const a = s.progress.attempts[attemptId];
    if (!a || a.revealed[qid] || !a.answers[qid]) return s;
    const item = a.items.find((i) => i.qid === qid);
    const correct = a.answers[qid] === item.key;
    let items = a.items;
    // revision mode: a wrong answer comes back later in the session (at most twice)
    if (a.mode === 'revision' && !correct && a.items.filter((i) => i.qid === qid).length < 3) {
      items = [...a.items, { ...item, repeat: true }];
    }
    let progress = recordResults(s.progress, [{ qid, correct }]);
    progress = logActivity(progress);
    if (a.mode === 'revision' && correct) {
      progress.qstats[qid] = { ...progress.qstats[qid], masteredAt: Date.now() };
    }
    const next = { ...a, items, revealed: { ...a.revealed, [qid]: true } };
    return putAttempt({ ...s, progress }, next);
  });
}

/** In revision, after a repeat the learner answers again: clear the old answer for the repeated slot. */
export function resetForRepeat(attemptId, qid) {
  updateAttempt(attemptId, (a) => {
    const answers = { ...a.answers }; delete answers[qid];
    const revealed = { ...a.revealed }; delete revealed[qid];
    return { ...a, answers, revealed };
  });
}

export function markUnderstood(qid) {
  setState((s) => ({ ...s, progress: { ...s.progress, qstats: { ...s.progress.qstats, [qid]: { ...(s.progress.qstats[qid] || { seen: 0, correct: 0, wrong: 0 }), masteredAt: Date.now() } } } }));
}

/** Called on app load and every second during an exam: auto-submit anything whose time ran out. */
export function sweepExpired(now = Date.now()) {
  for (const a of Object.values(state.progress.attempts)) {
    if (a.status === 'active' && isExpired(a, now)) finishAttempt(a.id);
  }
}

export function deleteAttempt(id) {
  setState((s) => {
    const attempts = { ...s.progress.attempts }; delete attempts[id];
    return { ...s, progress: { ...s.progress, attempts, attemptOrder: s.progress.attemptOrder.filter((x) => x !== id), activeAttemptId: s.progress.activeAttemptId === id ? null : s.progress.activeAttemptId } };
  });
}

// ------------------------------------------------------------------ bookmarks & review position
export function toggleBookmark(qid) {
  setState((s) => {
    const bookmarks = { ...s.progress.bookmarks };
    if (bookmarks[qid]) delete bookmarks[qid]; else bookmarks[qid] = Date.now();
    return { ...s, progress: { ...s.progress, bookmarks } };
  });
}
export function saveReviewPos(key, index) {
  if (state.progress.reviewPos[key] === index) return;
  setState((s) => ({ ...s, progress: { ...s.progress, reviewPos: { ...s.progress.reviewPos, [key]: index } } }));
}

// ------------------------------------------------------------------ bank editing
export function saveQuestion(q) {
  setState((s) => {
    const isBuiltIn = s.builtIn.some((b) => b.id === q.id);
    if (isBuiltIn) return { ...s, bank: { ...s.bank, overrides: { ...s.bank.overrides, [q.id]: q } } };
    const exists = s.bank.userQuestions.some((u) => u.id === q.id);
    const userQuestions = exists ? s.bank.userQuestions.map((u) => (u.id === q.id ? q : u)) : [...s.bank.userQuestions, q];
    return { ...s, bank: { ...s.bank, userQuestions } };
  });
}
export function deleteQuestion(id) {
  setState((s) => ({ ...s, bank: { ...s.bank, deletedIds: [...new Set([...s.bank.deletedIds, id])], userQuestions: s.bank.userQuestions.filter((q) => q.id !== id) } }));
}
export function addImported({ ready, needsReview }) {
  setState((s) => ({ ...s, bank: { ...s.bank, userQuestions: [...s.bank.userQuestions, ...ready], userQueue: [...s.bank.userQueue, ...needsReview] } }));
}
export function approveQueued(q) {
  setState((s) => ({
    ...s,
    bank: {
      ...s.bank,
      resolvedQueue: { ...s.bank.resolvedQueue, [q.id]: 'approved' },
      userQuestions: [...s.bank.userQuestions.filter((u) => u.id !== q.id), { ...q, status: 'approved', flags: [], reviewNote: null, reviewedAt: Date.now() }],
    },
  }));
}
export function rejectQueued(id) {
  setState((s) => ({ ...s, bank: { ...s.bank, resolvedQueue: { ...s.bank.resolvedQueue, [id]: 'rejected' } } }));
}
export function updateQueued(q) {
  setState((s) => ({ ...s, bank: { ...s.bank, userQueue: [...s.bank.userQueue.filter((u) => u.id !== q.id), q] } }));
}

// ------------------------------------------------------------------ settings, backup, reset
export function setSetting(key, value) {
  setState((s) => ({ ...s, settings: { ...s.settings, [key]: value } }));
}
export function exportBackup() {
  return { app: 'cbt-practice', version: 1, exportedAt: new Date().toISOString(), bank: state.bank, progress: state.progress, settings: state.settings };
}
export function restoreBackup(data) {
  if (data?.app !== 'cbt-practice' || !data.progress || !data.bank) throw new Error('This is not a backup file from this app.');
  setState((s) => ({
    ...s,
    bank: { ...EMPTY.bank, ...data.bank },
    progress: { ...EMPTY.progress, ...data.progress },
    settings: { ...EMPTY.settings, ...(data.settings || {}) },
  }));
}
export function resetProgress({ includeBank = false } = {}) {
  setState((s) => ({ ...s, progress: structuredClone(EMPTY.progress), bank: includeBank ? structuredClone(EMPTY.bank) : s.bank }));
}
export { today };
