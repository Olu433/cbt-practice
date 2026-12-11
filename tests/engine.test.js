import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { selectQuestions, optionOrder, createAttempt, scoreAttempt, submitAttempt, remainingMs, isExpired, formatDuration } from '../src/lib/examEngine.js';
import { createRng } from '../src/lib/random.js';
import { normalizeQuestion, dedupe, fingerprint, isExamReady } from '../src/lib/questions.js';
import { parseTextQuestions } from '../src/lib/importers/text.js';

const bank = JSON.parse(readFileSync(new URL('../public/data/question-bank.json', import.meta.url))).questions;
const mk = (id, subject, extra = {}) => ({ id, subject, category: 'C', topic: 't', difficulty: 'Medium', question: `Q ${id}`,
  options: { A: `a${id}`, B: `b${id}`, C: `c${id}`, D: `d${id}` }, answer: 'C', explanation: '', shuffleOptions: true, ...extra });
const pool = [...Array.from({ length: 40 }, (_, i) => mk(`M${i}`, 'Mathematics', { difficulty: i % 2 ? 'Hard' : 'Easy' })),
  ...Array.from({ length: 30 }, (_, i) => mk(`E${i}`, 'English Language'))];

describe('random question selection', () => {
  it('respects the subject distribution (25 + 25)', () => {
    const { picked, shortfalls } = selectQuestions(pool, { distribution: [{ subject: 'Mathematics', count: 25 }, { subject: 'English Language', count: 25 }], rng: createRng(1) });
    expect(picked).toHaveLength(50);
    expect(picked.filter((q) => q.subject === 'Mathematics')).toHaveLength(25);
    expect(new Set(picked.map((q) => q.id)).size).toBe(50);
    expect(shortfalls).toEqual([]);
  });
  it('differs between runs (random) but is reproducible with the same seed', () => {
    const d = { distribution: [{ subject: 'Mathematics', count: 10 }] };
    const a = selectQuestions(pool, { ...d, rng: createRng(1) }).picked.map((q) => q.id);
    const b = selectQuestions(pool, { ...d, rng: createRng(2) }).picked.map((q) => q.id);
    const c = selectQuestions(pool, { ...d, rng: createRng(1) }).picked.map((q) => q.id);
    expect(a).not.toEqual(b);
    expect(a).toEqual(c);
  });
  it('filters difficulty, excludes answered and reports shortfalls', () => {
    const { picked, shortfalls } = selectQuestions(pool, { distribution: [{ subject: 'Mathematics', count: 30 }], difficulty: 'Hard', excludeIds: new Set(['M1', 'M3']), rng: createRng(3) });
    expect(picked.every((q) => q.difficulty === 'Hard' && !['M1', 'M3'].includes(q.id))).toBe(true);
    expect(shortfalls).toEqual([{ subject: 'Mathematics', requested: 30, available: 18 }]);
  });
  it('prefers questions seen least (no needless repetition)', () => {
    const seenCounts = Object.fromEntries(pool.filter((q) => q.subject === 'English Language').slice(0, 20).map((q) => [q.id, 3]));
    const { picked } = selectQuestions(pool, { distribution: [{ subject: 'English Language', count: 10 }], seenCounts, rng: createRng(4) });
    expect(picked.every((q) => !seenCounts[q.id])).toBe(true);
  });
});

describe('answer-option shuffling', () => {
  it('shuffles option order and keeps the correct answer mapped', () => {
    const q = mk('X', 'Mathematics');
    const orders = new Set();
    for (let s = 1; s <= 200; s++) {
      const order = optionOrder(q, createRng(s));
      orders.add(order.join(''));
      expect([...order].sort()).toEqual(['A', 'B', 'C', 'D']);
      // the displayed text at the position of the key is always the correct text
      expect(q.options[order[order.indexOf(q.answer)]]).toBe('cX');
    }
    expect(orders.size).toBeGreaterThan(15);
  });
  it('never shuffles questions that must keep their order', () => {
    const q = mk('T', 'Verbal', { shuffleOptions: false, options: { A: 'True', B: 'False', C: "Can't say" } });
    for (let s = 1; s < 50; s++) expect(optionOrder(q, createRng(s))).toEqual(['A', 'B', 'C']);
  });
  it('scores by key, so a shuffled exam marks the right option correct', () => {
    const qs = pool.slice(0, 10);
    const att = createAttempt({ questions: qs, durationMin: 10, seed: 9, now: 0 });
    att.items.forEach((it, i) => {
      // answer by display position: pick whichever displayed slot holds the correct option for even items
      const displayPos = it.order.indexOf(it.key);
      att.answers[it.qid] = i % 2 === 0 ? it.order[displayPos] : it.order[(displayPos + 1) % it.order.length];
    });
    const r = scoreAttempt(att, 1000);
    expect(r.correct).toBe(5);
    expect(r.incorrect).toBe(5);
  });
});

describe('scoring', () => {
  it('counts correct, incorrect, unanswered, percent and per-subject results', () => {
    const qs = [...pool.slice(0, 4), ...pool.slice(40, 44)];
    const att = createAttempt({ questions: qs, durationMin: 60, now: 1000 });
    att.answers = { M0: 'C', M1: 'C', M2: 'A', E0: 'C', E1: 'B' }; // 3 right, 2 wrong, 3 blank
    const r = submitAttempt(att, 1000 + 90_000).result;
    expect(r).toMatchObject({ total: 8, correct: 3, incorrect: 2, unanswered: 3, score: 3, percent: 37.5, timeSpentMs: 90_000 });
    expect(r.bySubject.Mathematics).toMatchObject({ total: 4, correct: 2, incorrect: 1, unanswered: 1 });
    expect(r.bySubject['English Language']).toMatchObject({ total: 4, correct: 1, incorrect: 1, unanswered: 2 });
  });
  it('time spent never exceeds the allowed time', () => {
    const att = createAttempt({ questions: pool.slice(0, 2), durationMin: 1, now: 0 });
    expect(scoreAttempt(att, 10 * 60_000).timeSpentMs).toBe(60_000);
  });
});

describe('countdown timer', () => {
  it('counts down from the deadline and expires at zero', () => {
    const att = createAttempt({ questions: pool.slice(0, 2), durationMin: 60, now: 0 });
    expect(remainingMs(att, 0)).toBe(3_600_000);
    expect(remainingMs(att, 1_800_000)).toBe(1_800_000);
    expect(isExpired(att, 3_599_999)).toBe(false);
    expect(isExpired(att, 3_600_000)).toBe(true);
    expect(remainingMs(att, 9_999_999)).toBe(0);
    expect(formatDuration(3_599_000)).toBe('59:59');
  });
  it('survives a page refresh: the deadline is absolute, not a counter', () => {
    const att = createAttempt({ questions: pool.slice(0, 2), durationMin: 30, now: 1_000 });
    const reloaded = JSON.parse(JSON.stringify(att)); // what localStorage gives back after a refresh
    expect(remainingMs(reloaded, 1_000 + 10 * 60_000)).toBe(20 * 60_000);
  });
  it('practice sessions are untimed', () => {
    const att = createAttempt({ questions: pool.slice(0, 2), mode: 'practice', durationMin: 30 });
    expect(att.deadline).toBeNull();
    expect(isExpired(att, Date.now() + 1e9)).toBe(false);
  });
});

describe('question normalisation and duplicates', () => {
  it('accepts array options and an answer given as text', () => {
    const { question, problems } = normalizeQuestion({ question: 'Pick', options: ['x', 'y', 'z'], answer: 'y' });
    expect(problems).toEqual([]);
    expect(question.answer).toBe('B');
  });
  it('flags (never drops) items without a usable answer', () => {
    const { problems } = normalizeQuestion({ question: 'Pick', options: { A: '1', B: '2' }, answer: 'E' });
    expect(problems).toContain('Answer does not match any option');
  });
  it('detects duplicates even when ids and option order differ', () => {
    const a = mk('A1', 'Mathematics');
    const b = { ...mk('B9', 'Mathematics'), question: a.question, options: { A: a.options.D, B: a.options.C, C: a.options.B, D: a.options.A } };
    expect(fingerprint(a)).toBe(fingerprint(b));
    const { fresh, duplicates } = dedupe([b, mk('NEW', 'Mathematics')], [a]);
    expect(duplicates).toHaveLength(1);
    expect(fresh.map((q) => q.id)).toEqual(['NEW']);
  });
});

describe('data tables', () => {
  const table = { title: 'Sales', columns: ['Month', 'Units'], rows: [['Jan', 34], ['Feb', 47]] };
  it('keeps data tables when normalising and flags malformed ones', () => {
    const { question, problems } = normalizeQuestion({ question: 'Total?', options: ['81', '80'], answer: 'A', exhibits: [table] });
    expect(problems).toEqual([]);
    expect(question.exhibits[0].rows).toEqual([['Jan', 34], ['Feb', 47]]);
    expect(normalizeQuestion({ question: 'x', options: ['1', '2'], answer: 'A', exhibits: [{ rows: 'oops' }] }).problems).toContain('A data table is not in the expected format');
  });
  it('treats picture questions with the same wording but different figures as different', () => {
    const a = { ...mk('P', 'Abstract'), image: 'data:image/png;base64,AAAA1111' };
    const b = { ...mk('P', 'Abstract'), image: 'data:image/png;base64,BBBB2222' };
    expect(fingerprint(a)).not.toBe(fingerprint(b));
  });
  it('treats the same question with different data as different questions', () => {
    const a = { ...mk('A', 'N'), exhibits: [table] };
    const b = { ...mk('A', 'N'), exhibits: [{ ...table, rows: [['Jan', 35]] }] };
    expect(fingerprint(a)).not.toBe(fingerprint(b));
  });
});

describe('text importer', () => {
  it('parses numbered questions, inline options, answers and explanations', () => {
    const txt = `1) What is 20% of 500?\nA. 50\nB. 100\nC. 150\nD. 200\nAnswer: B\nExplanation: 20/100 × 500 = 100\n\n2) Pick the odd one\nA. cat B. dog C. car D. cow\nCorrect Answer : Option C\n3) No answer here\nA. yes\nB. no`;
    const { items } = parseTextQuestions(txt);
    expect(items).toHaveLength(3);
    expect(items[0]).toMatchObject({ question: 'What is 20% of 500?', answer: 'B', explanation: '20/100 × 500 = 100' });
    expect(items[1].options).toEqual({ A: 'cat', B: 'dog', C: 'car', D: 'cow' });
    expect(items[1].answer).toBe('C');
    expect(items[2]._problems).toContain('No answer found in the file');
  });
});

describe('built-in question bank', () => {
  it('every approved question is exam-ready with a valid answer key', () => {
    expect(bank.length).toBeGreaterThan(600);
    for (const q of bank) expect(isExamReady(q), q.id).toBe(true);
  });
  it('has unique ids and no duplicate content', () => {
    expect(new Set(bank.map((q) => q.id)).size).toBe(bank.length);
    expect(new Set(bank.map(fingerprint)).size).toBe(bank.length);
  });
  it('every table-based numerical question carries its data table', () => {
    const numeric = bank.filter((q) => q.subject === 'Numerical Reasoning' && q.topic === 'Data interpretation');
    expect(numeric.length).toBeGreaterThan(130);
    for (const q of numeric) {
      expect(q.exhibits?.length, q.id).toBeGreaterThan(0);
      for (const t of q.exhibits) expect(t.rows.length, q.id).toBeGreaterThan(0);
    }
  });
  it('supports the 25 + 25 Mathematics / English example exam', () => {
    const { picked, shortfalls } = selectQuestions(bank, { distribution: [{ subject: 'Mathematics', count: 25 }, { subject: 'English Language', count: 25 }], rng: createRng(5) });
    expect(picked).toHaveLength(50);
    expect(shortfalls).toEqual([]);
  });
});
