// Heuristic plain-text parser for the common past-question layout:
//
//   12) What is 20% of 500?          (also "12." or "Q12")
//   A. 50   B. 100                   (options on separate lines or on one line)
//   Answer: B                        (also "Correct Answer : Option B", "Ans: B")
//   Explanation: 20/100 × 500 = 100
//
// Lines before the first numbered question that look like a passage are attached to the
// questions that follow. Anything it cannot parse is still returned, flagged for review.
const ITEM = /^\s*(?:Q\s*)?(\d{1,4})\s*[).:]\s*(.*)$/i;
const OPT = /^\s*\(?([A-H])\s*[.)]\s*(.+)$/;
const INLINE_OPTS = /(?:^|\s)\(?([A-H])[.)]\s*(.+?)(?=\s+\(?[A-H][.)]\s|$)/g;
const ANS = /^\s*(?:correct\s+)?(?:ans(?:wer)?)\s*[:.-]\s*(?:option\s*)?\(?([A-H])\)?\b/i;
const EXPL = /^\s*(?:explanation|solution)\s*[:.-]?\s*(.*)$/i;

export function parseTextQuestions(text) {
  const lines = text.replace(/\r/g, '').split('\n').map((l) => l.trim());
  const items = [], warnings = [];
  let cur = null, mode = 'stem', passage = [], lastOpt = null;
  const finish = () => {
    if (!cur) return;
    const problems = [];
    if (!cur.answer) problems.push('No answer found in the file');
    if (Object.keys(cur.options).length < 2) problems.push('Options could not be read');
    items.push({
      question: cur.stem.join(' '), options: cur.options, answer: cur.answer,
      explanation: cur.expl.join(' '), passage: cur.passage || null, source: `Text import, item ${cur.no}`,
      _problems: problems,
    });
  };
  for (const l of lines) {
    if (!l) continue;
    const m = l.match(ITEM);
    if (m && (mode !== 'stem' || !cur)) {
      finish();
      cur = { no: m[1], stem: m[2] ? [m[2]] : [], options: {}, answer: null, expl: [], passage: passage.length ? passage.join(' ') : null };
      mode = 'stem'; lastOpt = null;
      continue;
    }
    if (!cur) { if (l.length > 60) passage.push(l); continue; }
    const a = l.match(ANS);
    if (a) { cur.answer = a[1].toUpperCase(); mode = 'after'; continue; }
    const e = l.match(EXPL);
    if (e) { mode = 'expl'; if (e[1]) cur.expl.push(e[1]); continue; }
    if (mode === 'expl') { cur.expl.push(l); continue; }
    if (mode === 'after') {
      // long text after an answer is most likely the passage for the next block
      if (l.length > 60) { passage = [l]; mode = 'passage'; }
      continue;
    }
    if (mode === 'passage') { passage.push(l); continue; }
    const inline = [...l.matchAll(INLINE_OPTS)];
    if (inline.length >= 3 && /^\(?A[.)]/.test(l)) {
      inline.forEach(([, k, v]) => { cur.options[k] = v.trim(); });
      mode = 'opts'; lastOpt = inline[inline.length - 1][1]; continue;
    }
    const o = l.match(OPT);
    if (o && (mode === 'opts' || o[1] === 'A')) { cur.options[o[1]] = o[2]; lastOpt = o[1]; mode = 'opts'; continue; }
    if (mode === 'opts' && lastOpt) cur.options[lastOpt] += ` ${l}`;
    else cur.stem.push(l);
  }
  finish();
  if (!items.length) warnings.push('No numbered questions were found. Check that each question starts with a number like "1)" or "Q1".');
  return { items, warnings };
}
