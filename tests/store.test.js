// Persistence tests: run the real store against an in-memory localStorage and "reload" the module.
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { readFileSync } from 'node:fs';

const bank = JSON.parse(readFileSync(new URL('../public/data/question-bank.json', import.meta.url)));
const mem = new Map();
globalThis.localStorage = {
  getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k),
  key: (i) => [...mem.keys()][i], get length() { return mem.size; },
};
globalThis.fetch = async (url) => ({ json: async () => (String(url).includes('review-queue') ? { questions: [] } : bank) });

async function freshStore() {
  vi.resetModules();
  const store = await import('../src/lib/store.js');
  await store.loadBuiltInBank();
  return store;
}

describe('saving and restoring', () => {
  beforeEach(() => mem.clear());

  it('restores an exam in progress (answers, marks, position, deadline) after a reload', async () => {
    let s = await freshStore();
    const { attempt } = s.startAttempt({ mode: 'exam', title: 'Mock', distribution: [{ subject: 'Spelling', count: 5 }], durationMin: 30 });
    const qid = attempt.items[2].qid;
    s.updateAttempt(attempt.id, (a) => ({ ...a, answers: { [qid]: a.items[2].key }, marked: { [qid]: true }, currentIndex: 2 }));

    s = await freshStore(); // simulated refresh
    const restored = s.getState().progress.attempts[attempt.id];
    expect(s.getState().progress.activeAttemptId).toBe(attempt.id);
    expect(restored.answers[qid]).toBe(attempt.items[2].key);
    expect(restored.marked[qid]).toBe(true);
    expect(restored.currentIndex).toBe(2);
    expect(restored.deadline).toBe(attempt.deadline);
  });

  it('auto-submits an exam whose time ran out while the browser was closed', async () => {
    let s = await freshStore();
    const { attempt } = s.startAttempt({ mode: 'exam', title: 'Short', distribution: [{ subject: 'Spelling', count: 3 }], durationMin: 1 });
    s.updateAttempt(attempt.id, (a) => ({ ...a, answers: { [a.items[0].qid]: a.items[0].key } }));
    s = await freshStore();
    s.sweepExpired(attempt.deadline + 1);
    const done = s.getState().progress.attempts[attempt.id];
    expect(done.status).toBe('submitted');
    expect(done.result).toMatchObject({ total: 3, correct: 1, unanswered: 2 });
    expect(s.getState().progress.activeAttemptId).toBeNull();
  });

  it('keeps bookmarks and review position across reloads', async () => {
    let s = await freshStore();
    const id = bank.questions[0].id;
    s.toggleBookmark(id);
    s.saveReviewPos('bookmarks', 7);
    s = await freshStore();
    expect(s.getState().progress.bookmarks[id]).toBeTypeOf('number');
    expect(s.getState().progress.reviewPos.bookmarks).toBe(7);
    s.toggleBookmark(id);
    s = await freshStore();
    expect(s.getState().progress.bookmarks[id]).toBeUndefined();
  });

  it('records wrong answers for revision and clears them once answered correctly', async () => {
    const s = await freshStore();
    const { attempt } = s.startAttempt({ mode: 'exam', title: 'X', distribution: [{ subject: 'Spelling', count: 2 }], durationMin: 10 });
    const [a, b] = attempt.items;
    const wrongKey = a.order.find((k) => k !== a.key);
    s.updateAttempt(attempt.id, (x) => ({ ...x, answers: { [a.qid]: wrongKey, [b.qid]: b.key } }));
    s.finishAttempt(attempt.id);
    expect(s.incorrectIds()).toEqual([a.qid]);
    const rev = s.startAttempt({ mode: 'revision', title: 'R', questionIds: [a.qid] }).attempt;
    s.updateAttempt(rev.id, (x) => ({ ...x, answers: { [a.qid]: a.key } }));
    s.checkAnswer(rev.id, a.qid);
    expect(s.incorrectIds()).toEqual([]);
  });

  it('backup and restore round-trips all progress', async () => {
    let s = await freshStore();
    s.toggleBookmark(bank.questions[1].id);
    const backup = JSON.parse(JSON.stringify(s.exportBackup()));
    s.resetProgress();
    expect(Object.keys(s.getState().progress.bookmarks)).toHaveLength(0);
    s.restoreBackup(backup);
    s = await freshStore();
    expect(s.getState().progress.bookmarks[bank.questions[1].id]).toBeTruthy();
  });
});
