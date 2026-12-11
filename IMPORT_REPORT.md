# Import report

Generated from the 7 uploaded PDFs plus a demo set of 51 sample questions (Mathematics and English Language).

- **Approved and ready for exams:** 1074
- **In the review queue (need your decision):** 0

## Approved questions by category and subject

| Category | Subject | Questions |
|---|---|---|
| First Bank Aptitude | Abstract Reasoning | 90 |
| First Bank Aptitude | Critical Reasoning | 32 |
| First Bank Aptitude | Numerical Reasoning | 98 |
| First Bank Aptitude | Spelling | 138 |
| First Bank Aptitude | Verbal Reasoning | 80 |
| First Bank Aptitude | Vocabulary | 160 |
| First Bank Aptitude | Word Relationships | 118 |
| General Aptitude (Sample) | English Language | 25 |
| General Aptitude (Sample) | Mathematics | 26 |
| Workforce Ability Test | Abstract Reasoning | 30 |
| Workforce Ability Test | Critical Reasoning | 43 |
| Workforce Ability Test | English Usage | 10 |
| Workforce Ability Test | General Knowledge | 10 |
| Workforce Ability Test | Numerical Reasoning | 89 |
| Workforce Ability Test | Verbal Reasoning | 65 |
| Workforce Practice (Original) | Critical Reasoning | 15 |
| Workforce Practice (Original) | Numerical Reasoning | 25 |
| Workforce Practice (Original) | Verbal Reasoning | 20 |

## Numerical questions with data tables

The charts and tables in the PDFs are images, so Claude transcribed them from the page images into data tables that show with each question (188 questions; 188 approved). Every answer was then recomputed from the transcribed data and compared with the booklet's key; disagreements are listed under *Flagged*.

- Bar and line charts were read by eye, as a candidate would, so those values are approximate. Each such table says so.
- Pie charts became tables of percentages; the bar charts of warranty claims and optional extras became percentage tables.
- First Bank numerical Q97 and Q99 repeat Q96 and Q9 word for word and were merged.

## Original practice set

60 Workforce-style questions written for this app (numerical with data tables, True/False/Cannot say passages, assumptions). Numerical answers are computed from the tables by `tools/original.py`.

## Solved from the review queue (now approved)

- `FB-CR-027` — answer C. Booklet keyed D; its own working shows both statements are needed (C).
- `FB-CR-028` — answer D. The statements were missing from the source; they were rebuilt from the booklet's own working.
- `FB-V-098` — answer D. Source printed 'corrode : acid' above options about collective nouns; the stem was fixed to 'herd : cow'.
- `FB-V-244` — answer A. The source repeated the previous question's options; new options were written so the item has a real answer.
- `FB-V-259` — answer C. The source spelled the word 'compliment'; the keyed answer only fits 'complement'.
- `FB-V-260` — answer B. Booklet keyed D (unsophisticated); B (indistinct) is the better synonym.
- `FB-V-384` — answer B
- `WF1-32` — answer C
- `WF1-33` — answer A. The booklet taxed the whole income (₦17,250) and ignored the 40% profit; the options were corrected.
- `WF1-34` — answer E. Booklet worked out ₦6,000 but labelled it D; ₦6,000 is option E.
- `WF1-35` — answer C
- `WF2-17` — answer D
- `WF2-33` — answer B
- `WF3-35` — answer A. The booklet did not name the company and made an arithmetic slip (₦30,493.75); option A was corrected.
- `WF4-15` — answer C
- `WF4-31` — answer E. Booklet keyed A ('Depositor's Attention Required'); the standard banking term is 'Drawer's Attention Required' (E).
- `WF4-34` — answer E. The keyed range matches 2014, not 2013 as printed; the year was corrected.
- `WF4-44` — answer E. The printed puzzle was garbled (DIAMOND48); the rule shown in the booklet's working was stated and the sums made consistent.
- `WF5-01` — answer B
- `WF5-02` — answer C
- `WF5-03` — answer A
- `WF5-04` — answer C
- `WF5-05` — answer C
- `WF5-06` — answer B
- `WF5-07` — answer B
- `WF5-08` — answer A
- `WF5-09` — answer C
- `WF5-10` — answer C
- `WF5-11` — answer C
- `WF5-12` — answer B
- `WF5-13` — answer B
- `WF5-14` — answer B
- `WF5-15` — answer B
- `WF5-27` — answer A
- `WF5-28` — answer C
- `WF5-29` — answer A
- `WF5-30` — answer B
- `WF5-31` — answer A
- `WF5-32` — answer A. No option named a central bank (option A read 'SenateBank'); it was corrected to 'Central Bank'.
- `WF5-33` — answer C
- `WF5-34` — answer C
- `WF5-35` — answer C
- `WF5-36` — answer D
- `WF5-37` — answer E
- `WF5-38` — answer D
- `WF5-39` — answer C
- `WF5-40` — answer E
- `WF5-41` — answer D
- `WF5-42` — answer B
- `WF5-43` — answer B
- `WF5-44` — answer C
- `WF5-45` — answer C
- `WF5-46` — answer A
- `WF5-47` — answer A
- `WF5-48` — answer C
- `WF5-49` — answer C
- `WF5-50` — answer E
- `FB-N-035` — answer E. None of the booklet's options matched the data; the options were corrected.
- `FB-N-052` — answer D
- `FB-N-091` — answer E
- `WF3-N39` — answer A
- `WF3-N41` — answer C
- `WF4-N20` — answer E
- `WF4-N24` — answer D
- `WF5-N16` — answer D
- `WF5-N17` — answer A
- `WF5-N18` — answer C
- `WF5-N19` — answer E
- `WF5-N20` — answer C
- `WF5-N21` — answer E
- `WF5-N22` — answer C
- `WF5-N23` — answer C
- `WF5-N24` — answer A
- `WF5-N25` — answer E

## Corrected during import (still approved)

- `FB-CR-004` — Explanation rewritten: the source swapped Statement 1 and Statement 2 in its working. Answer unchanged (D).
- `FB-CR-012` — Explanation corrected: the source said '66% of Mandy's salary'; it is ≈67% of Sally's. Answer unchanged (C).
- `FB-CR-013` — The opening words of this question are cut off in the source PDF; a neutral opening ('A survey found that…') was added so it reads as a full sentence.
- `FB-V-457` — All four options were labelled 'A' in the source; they were re-lettered A–D. Answer unchanged (B).
- `FB-V-086` — Two options were labelled 'C' in the source; the fourth was re-lettered D. Answer unchanged (A).
- `WF2-32` — Exact value is £78.26; the source's option (£78.20) is the closest.
- `WF4-32` — The source explanation says 'July 4, 2009 (A)', but option A is June 4, 2009. The CBN lists his start as 3 June 2009 and Sanusi said he assumed office on 4 June 2009, so A is kept.

## Flagged during import (every one has since been solved — see above)

- `FB-CR-027` — Source keys D, but its own working says both statements are needed and neither alone is enough — that is C. Proposed answer set to C; please confirm.
- `FB-CR-028` — The start of the question is missing in the source PDF. It was rebuilt from the explanation (900 bottles, Molly and Jim). Please check the wording before approving.
- `FB-V-098` — In the source the question reads 'corrode : acid', but the options and explanation are about collective nouns ('herd is the collective noun for cows'). The question was changed to 'herd : cow' so it matches the key (D, pod : dolphin). Please confirm.
- `FB-V-244` — The options for 'flippant' are copied from the previous question (bland, horrible, strident, sensational), so none is a true opposite (e.g. 'serious'). Edit the options or reject.
- `FB-V-259` — The key word is probably 'complement' (which can mean enhance). 'Compliment' means praise, so 'enhance' is not a good synonym. Fix the word or reject.
- `FB-V-260` — Source keys D (unsophisticated), but 'inarticulate' (unable to express oneself clearly) is closer to B (indistinct). Confirm which answer to keep.
- `FB-V-384` — The source shows no answer for this item. 'Camouflage' (B) is the correct spelling. Proposed answer B.
- `WF1-32` — The question states 17.5% VAT, but the source solution uses 17% (giving ₦15,300). At 17.5% the answer is ₦15,750, which is not an option. Decide which rate to keep and edit options if needed.
- `WF1-33` — The question says the profit is 40%, but the source taxes total service income (15% × ₦115,000 = ₦17,250). Taxing 40% profit gives ₦6,900, which is not an option. Reword the question or the options.
- `WF1-34` — The source works out ₦6,000 but labels it (D). ₦6,000 is option E, so the proposed answer is E.
- `WF1-35` — The source uses 17% instead of the stated 17.5% (17.5% of ₦100,000 = ₦17,500, not an option). Proposed answer C (₦17,000) follows the source.
- `WF2-17` — The question line in the source ('…minimize Company X's losses on the policies?') belongs to a different question. It was replaced with 'Which of the following, if true, most seriously weakens the argument above?' to match the options and answer (D).
- `WF2-33` — The source takes 15% of the selling price (£12.60). If £84.00 already includes VAT, the VAT is £84 − £84/1.15 = £10.96, which is not an option. Keep B only if the 15%-of-price rule is intended.
- `WF3-35` — The question does not say which company is meant (the source uses Wisdom Cyber Café). The source's arithmetic is also wrong: 665,500 − 55,125 = 610,375, and 5% of that is ₦30,518.75, which is not an option (the source keys A, ₦30,493.75). Fix the question and options before approving.
- `WF4-15` — The source explanation says 'a breach' but labels it (A), which is 'a trespass'. 'A breach' is option C, so the proposed answer is C.
- `WF4-31` — The source keys A ('Depositor's Attention Required'). In Nigerian banking practice, DAR on a cheque usually means 'Drawer's Attention Required' (E). Proposed answer E; please confirm.
- `WF4-34` — Could not be verified. BusinessDay reported external reserves of about $48.45 billion on 6 June 2013, which does not match the keyed range (E). Check the source before approving.
- `WF4-44` — The puzzle cannot be solved as printed: the third line gives DIAMOND48, but the source's working gives 6, and the rule behind the symbols is not explained. Fix or reject.
- `WF5-*` — Workforce Ability Test 5 is a question booklet with no answers. All of its text-based items (39, after one duplicate was merged) are in the review queue; most carry an unverified suggested answer.
- `FB-N-035` — Worked from the table, the answer matches none of the options (the booklet keys A). Fix the options or reject.
- `FB-N-052` — The booklet keys B, but working from the table gives D. Proposed answer set to D; please check.
- `FB-N-091` — The booklet keys A, but working from the table gives E. Proposed answer set to E; please check.
- `WF3-N39` — The booklet's solution stops before stating an answer. Working from the table gives A; proposed answer set to A. Please check.
- `WF3-N41` — The booklet's solution stops before stating an answer. Working from the table gives C; proposed answer set to C. Please check.
- `WF4-N20` — The booklet's solution stops before stating an answer. Working from the table gives E; proposed answer set to E. Please check.
- `WF4-N24` — The booklet's solution stops before stating an answer. Working from the table gives D; proposed answer set to D. Please check.

## Duplicates merged

- First Bank Verbal Q331 appears twice in the source — kept once.
- `WF3-19` is the same question as `WF2-19` — merged (kept `WF2-19`).
- `WF5-26` is the same question as `WF4-26` — merged (kept `WF4-26`).
- `FB-N-097` is the same question as `FB-N-096` — merged (kept `FB-N-096`).
- `FB-N-099` is the same question as `FB-N-009` — merged (kept `FB-N-009`).

## Not imported (and why)

- First Bank — Abstract Reasoning Q1–90: the figures are images in the PDF and the text gives only explanations, so there is nothing to show as a question.
- Workforce Tests 1–3 — Abstract Q21–30 (figure series, images only).
- First Bank Verbal Q189–190 and Q484–485, and Workforce Test 4 Q41, are missing from the source PDFs.
- The two First Bank PDFs you uploaded are byte-for-byte identical, so they were imported once.
