// Accepts: an array of questions, { questions: [...] }, or a backup file's bank section.
export function parseJsonQuestions(text) {
  let data;
  try { data = JSON.parse(text); } catch (e) { throw new Error(`This file is not valid JSON (${e.message}).`); }
  const items = Array.isArray(data) ? data : Array.isArray(data?.questions) ? data.questions : null;
  if (!items) throw new Error('No questions found. The file should contain an array of questions or { "questions": [...] }.');
  const warnings = [];
  const valid = items.filter((x, i) => {
    if (x && typeof x === 'object') return true;
    warnings.push(`Item ${i + 1} is not an object and was listed for review.`);
    return false;
  });
  // non-objects are kept as review items rather than discarded
  const broken = items.length - valid.length;
  const placeholders = Array.from({ length: broken }, (_, i) => ({ question: `Unreadable item ${i + 1}`, options: {}, _problems: ['Item could not be read'] }));
  return { items: [...valid, ...placeholders], warnings };
}
