// Import pipeline. Every importer turns a file into raw question objects; the shared
// normaliser then validates them. Nothing is ever silently dropped: items with problems
// go to the review queue with their problems listed.
//
//   file ──► extractor (by type) ──► raw items ──► normalizeQuestion ──► dedupe ──► bank or review queue
//
// To connect an AI backend later, implement the `extractor` contract in ./aiExtractor.js
// (extract(file) => Promise<{ items: RawQuestion[], warnings: string[] }>) and register it below.
import { parseJsonQuestions } from './json.js';
import { parseTextQuestions } from './text.js';
import { aiExtractor } from './aiExtractor.js';
import { normalizeQuestion, dedupe } from '../questions.js';
import { uid } from '../random.js';

export const IMPORTERS = [
  { id: 'json', label: 'JSON question bank', accept: '.json,application/json', ready: true,
    help: 'Fully supported. Use the format shown in the README (or download the template).' },
  { id: 'txt', label: 'Plain text (TXT)', accept: '.txt,text/plain', ready: true,
    help: 'Numbered questions with A–E options and an "Answer: B" line. Everything goes to the review queue so you can check it.' },
  { id: 'pdf', label: 'PDF', accept: '.pdf', ready: aiExtractor.available,
    help: 'Needs an extraction service. Connect one in src/lib/importers/aiExtractor.js (see README). Until then, copy the text out of the PDF and use TXT import.' },
  { id: 'docx', label: 'Word (DOCX)', accept: '.docx', ready: aiExtractor.available,
    help: 'Needs an extraction service, as for PDF. Until then, save the document as .txt and use TXT import.' },
];

export function detectType(file) {
  const name = file.name.toLowerCase();
  if (name.endsWith('.json')) return 'json';
  if (name.endsWith('.txt')) return 'txt';
  if (name.endsWith('.pdf')) return 'pdf';
  if (name.endsWith('.docx')) return 'docx';
  return null;
}

/** Turn text/file content into a reviewed import plan. Does not modify the bank. */
export async function prepareImport({ type, text, file, defaults = {}, existing = [] }) {
  let raw = [], warnings = [];
  if (type === 'json') ({ items: raw, warnings } = parseJsonQuestions(text));
  else if (type === 'txt') ({ items: raw, warnings } = parseTextQuestions(text));
  else if (type === 'pdf' || type === 'docx') ({ items: raw, warnings } = await aiExtractor.extract(file));
  else throw new Error('Unsupported file type. Use .json or .txt.');

  const ready = [], needsReview = [];
  const normalised = raw.map((r) => {
    const { question, problems } = normalizeQuestion(r, defaults);
    if (!question.id) question.id = uid('Q');
    return { question, problems: [...problems, ...(r._problems || [])] };
  });
  const { fresh, duplicates } = dedupe(normalised.map((n) => n.question), existing);
  const freshSet = new Set(fresh);
  for (const n of normalised) {
    if (!freshSet.has(n.question)) continue;
    // text-derived items always need a human check: answers in source files can be wrong
    const mustReview = type !== 'json' || n.problems.length > 0 || n.question.flags.length > 0;
    if (mustReview) {
      n.question.status = 'pending';
      n.question.reviewNote = [n.question.reviewNote, ...n.problems].filter(Boolean).join(' ');
      needsReview.push(n.question);
    } else {
      n.question.status = 'approved';
      ready.push(n.question);
    }
  }
  return { ready, needsReview, duplicates, warnings, total: raw.length };
}
