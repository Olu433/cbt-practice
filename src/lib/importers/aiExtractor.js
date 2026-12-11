// Extension point for PDF / DOCX extraction.
//
// GitHub Pages is static hosting: it cannot keep an API key secret or run server code,
// so this app does not call a paid AI API from the browser. To add extraction later:
//
// 1. Deploy a small backend (e.g. a serverless function) that receives the file,
//    runs text extraction + an LLM, and returns JSON in this shape:
//      { items: [{ question, options: {A,B,C,D}, answer|null, explanation, subject, topic,
//                  passage, confidence: 0..1, _problems: ["Answer could not be identified"] }],
//        warnings: [] }
//    The backend must NOT guess answers it cannot verify: return answer:null plus a problem.
// 2. Set VITE_EXTRACTOR_URL at build time (see README) — this module then becomes available.
//
// Every extracted item still goes through the review queue before it can appear in an exam.
const URL_ = import.meta.env?.VITE_EXTRACTOR_URL || '';

export const aiExtractor = {
  available: Boolean(URL_),
  async extract(file) {
    if (!URL_) {
      throw new Error('PDF and DOCX import needs an extraction service, which is not connected yet. Copy the text into a .txt file and use TXT import instead.');
    }
    const body = new FormData();
    body.append('file', file);
    const res = await fetch(URL_, { method: 'POST', body });
    if (!res.ok) throw new Error(`The extraction service returned ${res.status}.`);
    const data = await res.json();
    const items = (data.items || []).map((it) => ({
      ...it,
      _problems: [...(it._problems || []), ...(it.confidence != null && it.confidence < 0.8 ? ['Low extraction confidence'] : [])],
    }));
    return { items, warnings: data.warnings || [] };
  },
};
