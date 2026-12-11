# Answer Sheet — CBT exam practice

A static, browser-only computer-based-test (CBT) platform for practising multiple-choice aptitude questions. It runs timed exams with one question at a time, survives refreshes, and shows results by subject, a review of mistakes with explanations, bookmarks, revision drills and your progress over time. There is no server: everything is stored in the browser.

It ships with **1,074 exam-ready questions** and an empty review queue: every question from your First Bank and Workforce Ability Test PDFs has a checked answer and explanation, including 146 numerical-reasoning questions shown with their data tables and 120 abstract-reasoning picture questions, 60 original Workforce-style questions written for this app, and 51 demo Mathematics/English questions. See [`IMPORT_REPORT.md`](IMPORT_REPORT.md) for what was imported, corrected, flagged, merged or skipped, and why.

## Quick start

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # 28 unit tests (selection, shuffling, scoring, timer, persistence, importers, data tables, bank integrity)
npm run build      # production build in dist/
npm run preview    # serve the build locally
```

Requires Node 18 or newer.

## Deploy to GitHub Pages

The app uses hash routing (`#/dashboard`) and relative asset paths (`base: './'` in `vite.config.js`), so it works under any repository name with no server rewrites.

**Option A — GitHub Actions (recommended)**

1. Create a repository and push this folder to its `main` branch.
   ```bash
   git init && git add . && git commit -m "CBT practice app"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<repo>.git
   git push -u origin main
   ```
2. On GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. The workflow in `.github/workflows/deploy.yml` installs, runs the tests, builds and publishes on every push to `main`. Your site appears at `https://<your-username>.github.io/<repo>/`.

**Option B — publish the `dist` folder yourself**

```bash
npm run build
npx gh-pages -d dist      # pushes dist/ to a gh-pages branch
```
Then set **Settings → Pages → Source: Deploy from a branch → gh-pages / root**.

If you prefer absolute asset paths, build with `VITE_BASE=/<repo>/ npm run build`.

## What's in the app

| Page | What it does |
|---|---|
| Landing (`#/`) | Overview, quick start, subjects in your bank |
| Dashboard | Exams completed, average and highest score, day streak, bookmarks, questions to revise, score trend, strengths and weaknesses by subject, recent attempts, resume an exam in progress |
| Exam setup | Category, per-subject question counts (with what's available), difficulty, duration, "leave out questions I've answered", presets (e.g. General Aptitude Test: Mathematics 25 + English 25, 60 min) |
| Exam | One question at a time, countdown, Previous/Next, numbered question grid (answered / not answered / marked), mark for review, change answers, submit confirmation, auto-submit at zero, full screen, leave-page warning, keyboard control |
| Results | Totals, correct/incorrect/unanswered, score, percentage, time spent, subject breakdown (e.g. *Mathematics: 18/25 (72%)*), export to PDF (browser print), retake with new or the same questions |
| Review | All / incorrect / unanswered / correct; your answer and the correct answer side by side, explanation (or a clear "no explanation provided"); remembers where you stopped |
| Bookmarks | Search and filter, study one by one (resumes where you stopped), remove, practise them |
| Practice | Untimed practice with instant checking; timed or untimed single-subject tests; revision of missed or bookmarked questions — wrong answers come back later in the session until you get them right |
| Question bank | Browse, search and filter by category/subject/topic/difficulty, add, edit, delete, export; **Review queue**; **Import** |
| History | Every attempt with date and time; reopen results and reviews |
| Settings | Light/dark/system theme, backup and restore (JSON), reset progress (type RESET to confirm), keyboard shortcuts |

Keyboard in an exam: `←`/`→` move · `A`–`E` or `1`–`5` answer · `X` clear · `M` mark for review · `S` bookmark.

### How exams are built

- Questions are drawn per subject to match the distribution you set, preferring the ones you have seen least, then shuffled.
- Options are shuffled per attempt. The attempt stores the *display order of the original option keys* and the answer key, so the correct answer can never be mis-mapped by shuffling. Options are **not** shuffled when the order carries meaning (True/False/Can't say, data-sufficiency statements) or when the explanation refers to option letters, so explanations stay readable.
- The timer stores an absolute deadline, not a counter. Refreshing, closing the tab or going back to the dashboard doesn't pause it; if time runs out while you're away, the exam is submitted the next time the app opens.
- Answers, marks and position are saved on every click.

## Question format (JSON import)

```json
{
  "questions": [
    {
      "id": "MATH001",
      "category": "General Aptitude",
      "subject": "Mathematics",
      "topic": "Percentages",
      "difficulty": "Medium",
      "passage": null,
      "question": "What is 20% of 500?",
      "options": { "A": "50", "B": "100", "C": "150", "D": "200" },
      "answer": "B",
      "explanation": "20/100 × 500 = 100",
      "image": null,
      "exhibits": null,
      "shuffleOptions": true
    }
  ]
}
```

For data-interpretation questions, add one or more tables in `exhibits`; they appear above the question:

```json
"exhibits": [
  { "title": "Motorcycle sales (Model TT950)",
    "columns": ["Country", "Jan", "Feb", "Total"],
    "rows": [["Germany", 34, 47, 81], ["UK", 40, 44, 84]],
    "note": "Values read from the original chart." }
]
```

- `options` may also be an array (`["50","100",…]`); `answer` may be a letter, a zero-based index or the exact option text.
- `difficulty` is `Easy`, `Medium` or `Hard`. Questions with different `exhibits` are never treated as duplicates of each other. `image` is any URL (or a `data:` URL) for a diagram.
- Duplicates are detected by content (passage + question + option set, ignoring ids, case and option order), so importing the same bank twice adds nothing.
- Complete questions go straight into the bank. Anything with a missing or unmatched answer, too few options, or unreadable content goes to the review queue — nothing is silently dropped.
- A template is at `public/data/sample-import.json` (also downloadable from the Import tab).

**Text (TXT) import** reads the usual past-question layout — `12) question`, `A. …` options (one per line or all on one line), `Answer: B`, `Explanation: …`. Everything from a text file goes to the review queue, because answer keys in source files are sometimes wrong.

## Private question packs

Paid or licensed study packs should not go into `public/data/`, because everything there is published on your GitHub Pages site. Import them in the app instead: **Question bank → Import → choose the `.json` file → Check file → Import**. They are then stored only in that browser (back them up with Settings → Download backup), and they never reach the repository. `.gitignore` excludes a `private/` folder and any `*-pack.json` file, so you can keep the file next to the project without committing it by accident.

Picture questions (abstract reasoning) carry their figure in the `image` field as a `data:` URL, so a pack file works offline and needs nothing else.

## Import pipeline and future AI extraction

```
file ─► extractor (json | txt | pdf/docx service) ─► raw items ─► normalise + validate ─► de-duplicate ─► bank or review queue ─► admin approves
```

- `src/lib/importers/json.js` and `text.js` work today, in the browser.
- `src/lib/importers/aiExtractor.js` is the extension point for PDF/DOCX. GitHub Pages can't keep an API key secret or run server code, so the browser never calls a paid AI API. To add extraction, deploy a small backend (e.g. a serverless function) that returns `{ items: [...], warnings: [] }`, and build with `VITE_EXTRACTOR_URL=https://your-service/extract npm run build`. The PDF and DOCX importers switch on automatically. The service should return `answer: null` with a problem note when it can't identify an answer confidently; low-confidence items are flagged and every extracted item still goes through the review queue.
- Accounts, a shared central database and server-side authentication are out of scope for static hosting. Storage is isolated in `src/lib/store.js`, so it can later be swapped for an API.

## Data and storage

- Built-in bank: `public/data/question-bank.json` (approved) and `public/data/review-queue.json` (pending). Your edits, deletions, approvals and imported questions are stored as a layer on top, so redeploying an updated bank doesn't wipe them.
- Progress (attempts, answers, bookmarks, per-question stats, review positions, streak) and settings live in `localStorage` under `cbt-practice:v1:*`. Data stays in that browser on that device — use **Settings → Download backup** to move it or keep it safe.

## Regenerating the bank from the PDFs

`tools/` holds the scripts used to build the bank: `pdftotext -raw` output → `parse_fb.py` / `parse_wf.py` → `build_bank.py`. `build_bank.py` applies every correction and flag listed in `IMPORT_REPORT.md`, so the changes are reviewable. The source PDFs are not included in this repository.

```bash
pdftotext -raw first-bank.pdf fb.s.txt
python3 tools/parse_fb.py fb.s.txt fb.json
python3 tools/parse_wf.py wf1.s.txt wf1.json 1-20,31-35 tools/m1.txt   # and so on for wf2–wf5
python3 tools/build_bank.py .        # run from a folder containing fb.json, wf1..5.json
```

## Project structure

```
src/
  main.jsx, App.jsx           shell, navigation, theme, routing, auto-submit sweep
  styles.css                  design tokens (light/dark), layout, print styles
  lib/
    examEngine.js             selection, option order, attempts, scoring, timer (pure, unit-tested)
    questions.js              normalise, validate, fingerprint, de-duplicate
    store.js                  state + localStorage persistence, attempts, bookmarks, bank edits, backup
    stats.js, router.js, random.js
    importers/                json.js, text.js, aiExtractor.js, index.js (pipeline)
  components/                 QuestionCard, Palette, QuestionEditor, charts, ui (modal, toast, tabs…)
  pages/                      Landing, Dashboard, ExamSetup, Exam, Results, Review, Bookmarks,
                              Practice, QuestionBank, History, Settings
tests/                        engine.test.js, store.test.js
public/data/                  question-bank.json, review-queue.json, sample-import.json
tools/                        PDF → JSON scripts
```

## Notes on the bundled questions

These come from third-party practice booklets, and those booklets contain errors. Where an answer or question was clearly wrong it was corrected and listed in the report. Every doubtful item was then worked through: the answer was re-derived (numerical answers recomputed from the data tables), the wording or options fixed where the booklet was broken, and an explanation written. Workforce Test 5 had no answer key, so all of its answers were worked out for this app. The report lists each fix.
