"""Assemble the question bank from parsed PDF text + curated corrections.

Outputs (into the app):
  public/data/question-bank.json   approved, exam-ready questions
  public/data/review-queue.json    imported questions that need a human decision (doubtful answers, garbled text, no key)
  IMPORT_REPORT.md                 what was imported, corrected, flagged, merged as duplicate, or skipped
"""
import json, re, hashlib, sys, os
from samples import MATH, ENGLISH

APP = sys.argv[1]
fb = json.load(open("fb.json"))
report = {"corrected": [], "flagged": [], "duplicates": [], "skipped": []}

FB_SRC = "First Bank Past Questions & Answers (PDF)"
def wf_src(n): return f"Workforce Ability Test {n} (PDF)"

def tidy(s):
    s = (s or "").replace("‘", "'").replace("’", "'").replace("‟", "'").replace("„", "'")
    s = s.replace("“", '"').replace("”", '"')
    s = re.sub(r"\s+", " ", s).strip()
    s = re.sub(r"\s+([,.;:?])", r"\1", s)
    s = re.sub(r"\.{2,}$", ".", s)
    return s

def q(**kw):
    base = dict(passage=None, exhibits=None, explanation="", difficulty="Medium", image=None, shuffleOptions=True,
                status="approved", flags=[], reviewNote=None)
    base.update(kw)
    base["question"] = tidy(base["question"])
    # put the statements and the actual question on their own lines (rendered with white-space: pre-line)
    base["question"] = re.sub(r" (Statement [12] ?[-–:])", r"\n\1", base["question"])
    base["question"] = re.sub(r"(?<=[.?!:\"]) (Which of the (?:following|statements)|The estimate above|The argument above|The statements above|Who earns|Which team|What fraction|From which|There is a problem|The speaker assumes|Dave’s response|Dave's response|Supremo could|Ann's response|How is Amy|A flaw in|The supporters of|If the roulette|From the conversation|From the conservation|The above argument|All of the following|The logic of)", r"\n\1", base["question"])
    base["explanation"] = tidy(base["explanation"])
    if base["explanation"][:1].islower(): base["explanation"] = base["explanation"][0].upper() + base["explanation"][1:]
    if base["passage"]: base["passage"] = tidy(base["passage"])
    base["options"] = {k: tidy(v) for k, v in base["options"].items()}
    return base

bank = []

# ---------------------------------------------------------------- First Bank: Critical reasoning
CR_ANS = re.compile(r"(?:[Oo]ption ([A-E]) is (?:the )?correct|([A-E]) is the correct answer|[Oo]ption ([A-E]) (?:is|completes))")
cr_items = {}
for it in fb["critical"]:
    n = it["srcNo"]
    if n in cr_items or not it["options"]:
        # spurious split (e.g. "20) for the remaining..." or a numbered list in an explanation) -> merge back
        prev = list(cr_items.values())[-1]
        prev["explanation"] += " " + it["question"] + " " + it["explanation"]
        continue
    cr_items[n] = it
DATA_SUFF = "Which of the statements above make it possible to answer the question."
for n, it in sorted(cr_items.items()):
    # an option label printed without its full stop ("C Both statements…") gets merged into the option above
    fixed = {}
    for k, v in it["options"].items():
        m = re.match(r"^(.*?[.)])\s+([C-E])\s+([A-Z].*)$", v)
        if m and m.group(2) not in it["options"]:
            fixed[k] = m.group(1); fixed[m.group(2)] = m.group(3)
        else:
            fixed[k] = v
    it["options"] = dict(sorted(fixed.items()))
    m = None
    for m in CR_ANS.finditer(it["explanation"]): pass
    ans = next(g for g in m.groups() if g) if m else None
    question = it["question"]
    noshuffle = DATA_SUFF.lower()[:40] in question.lower()
    kw = dict(id=f"FB-CR-{n:03d}", category="First Bank Aptitude", subject="Critical Reasoning",
              topic="Data sufficiency" if noshuffle else "Logical reasoning", difficulty="Hard",
              question=question, options=it["options"], answer=ans, explanation=it["explanation"],
              shuffleOptions=not noshuffle, source=f"{FB_SRC}, Critical Reasoning Q{n}")
    bank.append(q(**kw))

def patch(id_, **kw):
    for x in bank:
        if x["id"] == id_:
            note = kw.pop("_note", None); kind = kw.pop("_kind", "corrected")
            for k, v in kw.items(): x[k] = tidy(v) if isinstance(v, str) and k not in ("status", "answer") else v
            if note:
                x["flags"] = x["flags"] + [kind]
                x["reviewNote"] = note
                report["flagged" if x["status"] == "pending" else "corrected"].append(f"`{id_}` — {note}")
            return x
    raise KeyError(id_)

patch("FB-CR-004", explanation="Let James earn x on day 1; over five days he earns 5x + 50. Statement 1: the last day's pay x + 20 equals 2x, so x can be found. Statement 2: pay after three days (3x + 15) equals half of 5x + 50, so x can be found. Each statement alone is sufficient, so D is correct.",
      _note="Explanation rewritten: the source swapped Statement 1 and Statement 2 in its working. Answer unchanged (D).")
patch("FB-CR-012", explanation="Statement 1 alone gives Jane relative to Mandy; Statement 2 alone gives Sally relative to Mandy. Together: if Mandy earns 100, Jane earns 80 and Sally 120, so Jane earns 80/120 ≈ 67% of Sally's salary. Both are needed, so C is correct.",
      _note="Explanation corrected: the source said '66% of Mandy's salary'; it is ≈67% of Sally's. Answer unchanged (C).")
patch("FB-CR-013", question="A survey found that between three and four people actually read each copy of 'OK' magazine. On this basis, we estimate that the 500,000 copies of 'Hello' that are sold each month are actually read by 1,500,000 to 2,000,000 people. The estimate above assumes that:",
      _note="The opening words of this question are cut off in the source PDF; a neutral opening ('A survey found that…') was added so it reads as a full sentence.")
patch("FB-CR-027", answer="C", status="pending",
      _note="Source keys D, but its own working says both statements are needed and neither alone is enough — that is C. Proposed answer set to C; please confirm.", _kind="answer-doubtful")
patch("FB-CR-028", question="Molly and Jim, working at the same time, take 30 minutes to fill 900 bottles. How long should it take Molly working by herself to fill the bottles?", status="pending",
      _note="The start of the question is missing in the source PDF. It was rebuilt from the explanation (900 bottles, Molly and Jim). Please check the wording before approving.", _kind="text-reconstructed")

# ---------------------------------------------------------------- First Bank: Verbal sections
vitems, seen_nos, passage = [], set(), None
for it in fb["verbal"]:
    n = it["srcNo"]
    if n <= 80:
        # passages: first passage is in 'pre' of Q1, later ones are 'trailing' lines of the previous item
        if it["pre"]:
            start = next((i for i, l in enumerate(it["pre"]) if l.startswith("In law")), None)
            ptxt = " ".join(it["pre"][start:]) if start is not None else ""
            if ptxt: passage = ptxt
        it["_passage"] = passage
        if it["trailing"]:
            passage = " ".join(l for l in it["trailing"] if not l.startswith("Instruction"))
    vitems.append(it)

def verbal_meta(n, text):
    t = text.lower()
    if n <= 80: return ("Verbal Reasoning", "Reading comprehension (True / False / Can't say)", "Medium")
    if n <= 200:
        if ":" in text or " is to " in t: return ("Word Relationships", "Analogies", "Medium")
        return ("Word Relationships", "Word groups (odd-one-in)", "Medium")
    if n <= 360:
        if "opposite" in t: return ("Vocabulary", "Antonyms", "Medium")
        if "most similar" in t: return ("Vocabulary", "Synonyms", "Medium")
        if "which word means" in t: return ("Vocabulary", "Word definitions", "Medium")
        return ("Vocabulary", "Words not similar in meaning", "Hard")
    return ("Spelling", "Correct spelling", "Easy")

for it in vitems:
    n = it["srcNo"]
    if n in seen_nos:
        report["duplicates"].append(f"First Bank Verbal Q{n} appears twice in the source — kept once.")
        continue
    seen_nos.add(n)
    subject, topic, diff = verbal_meta(n, it["question"])
    question, opts, ans, expl = it["question"], dict(it["options"]), it["answer"], it["explanation"]
    shuffle = True
    passage = None
    if n <= 80:
        opts = {"A": "True", "B": "False", "C": "Can't say"}; shuffle = False; passage = it.get("_passage")
        question = question
    elif topic.startswith("Word groups"):
        question = f"Which word best fits with this group: {question}?"
    elif topic == "Analogies" and " is to " not in question.lower():
        question = f"Choose the pair with the most similar relationship to — {question}"
    elif subject == "Spelling":
        question = "Select the correctly spelled word."
    if n in (497, 498):
        words = it["question"].split()[4:]
        opts = dict(zip("ABCD", words)); question = "Select the correctly spelled word."
    if n in (82, 83, 84, 85, 86, 87, 88, 89, 90, 81): pass
    bank.append(q(id=f"FB-V-{n:03d}", category="First Bank Aptitude", subject=subject, topic=topic, difficulty=diff,
                  passage=passage, question=question, options=opts, answer=ans, explanation=expl,
                  shuffleOptions=shuffle, source=f"{FB_SRC}, Verbal Q{n}"))

patch("FB-V-045", question="The management of a target company may be investigated as part of due diligence.")
patch("FB-V-054", question="Constable Charles d'Albret was a member of the Armagnac party.")
patch("FB-V-098", question="Choose the pair with the most similar relationship to — herd : cow", status="pending",
      _note="In the source the question reads 'corrode : acid', but the options and explanation are about collective nouns ('herd is the collective noun for cows'). The question was changed to 'herd : cow' so it matches the key (D, pod : dolphin). Please confirm.", _kind="text-reconstructed")
patch("FB-V-121", explanation="Hanker and yearn are synonyms. Ponder and think are synonyms.")
patch("FB-V-131", explanation="A ransom is given for a captive. A tip is given for service.")
patch("FB-V-166", explanation="A squad is the most inclusive group a player can belong to. A deck is the most inclusive group a card can belong to.")
patch("FB-V-244", status="pending",
      _note="The options for 'flippant' are copied from the previous question (bland, horrible, strident, sensational), so none is a true opposite (e.g. 'serious'). Edit the options or reject.", _kind="options-garbled")
patch("FB-V-259", status="pending",
      _note="The key word is probably 'complement' (which can mean enhance). 'Compliment' means praise, so 'enhance' is not a good synonym. Fix the word or reject.", _kind="answer-doubtful")
patch("FB-V-260", status="pending",
      _note="Source keys D (unsophisticated), but 'inarticulate' (unable to express oneself clearly) is closer to B (indistinct). Confirm which answer to keep.", _kind="answer-doubtful")
patch("FB-V-384", answer="B", status="pending",
      _note="The source shows no answer for this item. 'Camouflage' (B) is the correct spelling. Proposed answer B.", _kind="answer-missing")
patch("FB-V-457", options={"A": "aquitted", "B": "acquitted", "C": "aquited", "D": "aquittid"},
      _note="All four options were labelled 'A' in the source; they were re-lettered A–D. Answer unchanged (B).")
patch("FB-V-086", options={"A": "pilum", "B": "shield", "C": "sword", "D": "armour"},
      _note="Two options were labelled 'C' in the source; the fourth was re-lettered D. Answer unchanged (A).")

# ---------------------------------------------------------------- Workforce booklets
WF = {i: {x["no"]: x for x in json.load(open(f"wf{i}.json"))} for i in range(1, 6)}

def wf_add(t, no, subject, topic, diff, **over):
    raw = WF[t][no]
    opts = over.pop("options", raw["options"])
    if raw["tfc"]:
        subject, topic = "Verbal Reasoning", "Reading comprehension (True / False / Cannot say)"
    kw = dict(id=f"WF{t}-{no:02d}", category="Workforce Ability Test", subject=subject, topic=topic, difficulty=diff,
              passage=raw["passage"], question=raw["question"], options=opts, answer=raw["answer"],
              explanation=raw["explanation"], shuffleOptions=not raw["tfc"], source=f"{wf_src(t)}, Q{no}")
    kw.update(over)
    bank.append(q(**kw))

CR, NUM, IDI, GK = ("Critical Reasoning", "Arguments & inference"), ("Numerical Reasoning", "Word problems"), \
                   ("English Usage", "Idioms & expressions"), ("General Knowledge", "Banking & finance")
for t in (1, 2, 3):
    for no in range(1, 16): wf_add(t, no, "Verbal Reasoning", "", "Medium")
    for no in range(16, 21): wf_add(t, no, *CR, "Hard")
    for no in range(31, 36): wf_add(t, no, "Numerical Reasoning", "Tax & VAT calculations", "Medium")
for no in range(1, 11): wf_add(4, no, "Verbal Reasoning", "", "Medium")
for no in range(11, 16): wf_add(4, no, *IDI, "Easy")
for no in range(26, 31): wf_add(4, no, *NUM, "Medium")
for no in range(31, 36): wf_add(4, no, *GK, "Medium")
for no in [36, 37, 38, 39, 40, 42, 43, 44, 45, 46, 47, 48, 49, 50]: wf_add(4, no, *CR, "Hard")

# Workforce 1: answer letters & contaminated options
WF1_EXPL = "Every business organisation pays VAT of 17.5% on profit, or 15% if registered with VISCO Tax Company."
patch("WF1-16", answer="D", options={**WF[1][16]["options"], "E": "A candidate's record of achievement in the Los Angeles area will do little to affect his or her name recognition there."},
      explanation="Saturation radio advertising is said to be sufficient for maximum name recognition, so a candidate need not spend on other media to get it — D.")
patch("WF1-17", answer="C", options={**WF[1][17]["options"], "E": "The state has hired 25 new judges in the last year to compensate for deaths and retirements."},
      explanation="The author assumes the courts are the only cause. C offers another cause for the rise in crime (fewer police), which weakens the argument. A compares states, B strengthens it, D is irrelevant, and E could even support the author.")
patch("WF1-18", answer="E", options={**WF[1][18]["options"], "E": "The publishers of newspapers are the people who decide what to print in their newspapers."},
      explanation="The conclusion blames publishers for fabricated stories, which only makes sense if publishers decide what is printed — E.")
patch("WF1-19", answer="C", explanation="The evidence is about low faculty/student ratios but the conclusion is about a small student population. A small school does not by itself guarantee a low ratio — C.")
for no in (31, 32, 33, 34, 35):
    patch(f"WF1-{no}", passage="Every business organisation operating in Nigeria must pay VAT of 17.5% on the profit it makes on goods sold or services rendered. An organisation registered with VISCO Tax Company pays a reduced tax of 15% instead. June 2013 income (₦): Annex & Co — Durables 150,000, Perishables 175,000, Services 50,000; Bisco Solutions — Durables 125,000, Perishables 180,000, Services 25,000; Casper Nig. Ltd — Durables 85,000, Perishables 200,000, Services 40,000.")
patch("WF1-32", status="pending", _kind="answer-doubtful",
      _note="The question states 17.5% VAT, but the source solution uses 17% (giving ₦15,300). At 17.5% the answer is ₦15,750, which is not an option. Decide which rate to keep and edit options if needed.")
patch("WF1-33", status="pending", _kind="answer-doubtful",
      _note="The question says the profit is 40%, but the source taxes total service income (15% × ₦115,000 = ₦17,250). Taxing 40% profit gives ₦6,900, which is not an option. Reword the question or the options.")
patch("WF1-34", answer="E", status="pending", _kind="answer-doubtful",
      _note="The source works out ₦6,000 but labels it (D). ₦6,000 is option E, so the proposed answer is E.")
patch("WF1-35", options={"A": "N 12,800", "B": "N 14,000", "C": "N 17,000", "D": "N 18,280", "E": "N 19,000"}, answer="C", status="pending", _kind="answer-doubtful",
      _note="The source uses 17% instead of the stated 17.5% (17.5% of ₦100,000 = ₦17,500, not an option). Proposed answer C (₦17,000) follows the source.")

# Workforce 2
patch("WF2-17", question="Samuel is obviously a bad fisherman. During the past season, in which he and the five members of his team spent four months on a boat together off Dutch Harbor, AK, he caught fewer fish than any of his teammates. Which of the following, if true, most seriously weakens the argument above?",
      status="pending", _kind="text-reconstructed",
      _note="The question line in the source ('…minimize Company X's losses on the policies?') belongs to a different question. It was replaced with 'Which of the following, if true, most seriously weakens the argument above?' to match the options and answer (D).")
for no in range(31, 36):
    patch(f"WF2-{no}", passage="In the United Kingdom, shops include VAT (Value Added Tax) in the price of the goods they sell, so the VAT is paid by the buyer. Take the normal VAT rate as 15% of your selling price.")
patch("WF2-31", options={"A": "£82.80", "B": "£85.60", "C": "£88.60", "D": "£89.20", "E": "£89.70"}, answer="A",
      explanation="Add 15% VAT: 1.15 × £72.00 = £82.80.")
patch("WF2-32", explanation="Remove the 15% VAT: £90.00 ÷ 1.15 = £78.26, closest option £78.20 (C).",
      _note="Exact value is £78.26; the source's option (£78.20) is the closest.")
patch("WF2-33", answer="B", status="pending", _kind="answer-doubtful",
      _note="The source takes 15% of the selling price (£12.60). If £84.00 already includes VAT, the VAT is £84 − £84/1.15 = £10.96, which is not an option. Keep B only if the 15%-of-price rule is intended.")
patch("WF2-34", answer="D", explanation="Adding 15% VAT: 1.15 × £50.00 = £57.50.")
patch("WF2-35", answer="A", explanation="Remove the 15% VAT: £120 ÷ 1.15 = £104.35.")

# Workforce 3
patch("WF3-08", explanation="Cannot say — the passage says a well-designed website should be widely promoted to draw as much traffic as possible; it does not say that a professional, user-friendly site will attract a lot of traffic by itself.")
WF3_P = "The Federal Inland Revenue Service (FIRS) charges VAT of 5% on the annual profit of all businesses in Nigeria. If you miss VAT for a year and are caught, you pay 7% for the missed year(s) and the present year. 2012 figures (₦): Kings Business Centre — income 500,000, expense 45,000; Shakespeare e-Centre — income 780,000, expense 70,000; Wisdom Cyber Café — income 550,000, expense 50,000. Annual profit = income − expense."
for no in range(31, 36): patch(f"WF3-{no}", passage=WF3_P)
patch("WF3-31", answer="D")
patch("WF3-32", explanation="Profit = 780,000 − 70,000 = 710,000. Penalty rate 7%: 0.07 × 710,000 = 49,700 for each year, so 49,700 × 2 = 99,400 (E).")
patch("WF3-35", answer=None, status="pending", _kind="answer-doubtful",
      _note="The question does not say which company is meant (the source uses Wisdom Cyber Café). The source's arithmetic is also wrong: 665,500 − 55,125 = 610,375, and 5% of that is ₦30,518.75, which is not an option (the source keys A, ₦30,493.75). Fix the question and options before approving.")

# Workforce 4
for no, (opts, ans, expl) in {
    11: ({"A": "Remedy", "B": "Measure", "C": "Discouragement", "D": "Prevention", "E": "Hindrance"}, "C", "Here 'deterrent' means something that discourages: discouragement."),
    12: ({"A": "Reached a point of no return", "B": "Attained a commendable feat", "C": "Excelled in the war", "D": "Gotten to an end point", "E": "Passed their boundary"}, "A", "To 'cross the Rubicon' is to pass a point of no return."),
    13: (None, "C", "'Light-fingered' describes someone prone to stealing."),
    14: ({"A": "Were dismissed", "B": "Were ordered to march", "C": "Received fresh instructions about their job", "D": "Were given orders similar to the first one", "E": "Were given passing-out letters"}, "A", "To be given your 'marching orders' is to be dismissed."),
}.items():
    kw = {"answer": ans, "explanation": expl}
    if opts: kw["options"] = opts
    patch(f"WF4-{no}", **kw)
patch("WF4-14", question="After the investigation, many of the workers were given their marching orders. This means that the workers")
patch("WF4-15", answer="C", status="pending", _kind="answer-doubtful",
      explanation="An 'infringement' of the law is a breach of it.",
      _note="The source explanation says 'a breach' but labels it (A), which is 'a trespass'. 'A breach' is option C, so the proposed answer is C.")
patch("WF4-26", options={**WF[4][26]["options"], "E": "32"},
      explanation="Let Judy = J and Adam = A. J = 2A, and six years ago J − 6 = 5(A − 6). Substituting: 2A − 6 = 5A − 30, so 3A = 24, A = 8 and J = 16.")
patch("WF4-28", options={**WF[4][28]["options"], "E": "126"},
      explanation="The job takes 4 × 2 = 8 boy-hours. With 5 boys it takes 8 ÷ 5 = 1.6 hours = 96 minutes.")
patch("WF4-30", answer="D", explanation="He kept 100% − 20% − 15% = 65% of his cards. 0.65 × T = 520, so T = 800.")
patch("WF4-31", answer="E", status="pending", _kind="answer-doubtful",
      _note="The source keys A ('Depositor's Attention Required'). In Nigerian banking practice, DAR on a cheque usually means 'Drawer's Attention Required' (E). Proposed answer E; please confirm.")
patch("WF4-32", explanation="Sanusi Lamido Sanusi was confirmed on 3 June 2009 and, in his own words, assumed office as CBN Governor on June 4, 2009 (A).",
      _note="The source explanation says 'July 4, 2009 (A)', but option A is June 4, 2009. The CBN lists his start as 3 June 2009 and Sanusi said he assumed office on 4 June 2009, so A is kept.")
patch("WF4-33", options={"A": "87", "B": "88", "C": "89", "D": "98", "E": "99"}, answer="C",
      explanation="Before the 2004–2005 consolidation exercise, Nigeria had 89 banks.")
patch("WF4-34", status="pending", _kind="answer-doubtful",
      _note="Could not be verified. BusinessDay reported external reserves of about $48.45 billion on 6 June 2013, which does not match the keyed range (E). Check the source before approving.")
patch("WF4-35", options={"A": "159 Litres", "B": "155 Litres", "C": "150 Litres", "D": "148 Litres", "E": "145 Litres"}, answer="A",
      question="How many litres make a barrel of crude oil?", explanation="One barrel of crude oil is about 159 litres (42 US gallons).")
patch("WF4-39", options={**WF[4][39]["options"], "E": "Manufacturing a premium brand is not necessarily more costly than manufacturing a standard brand of the same product"}, answer="B")
patch("WF4-40", options={**WF[4][40]["options"], "E": "There are more consumer goods available when nuclear-arms testing increases"}, answer="C",
      explanation="The argument moves from a link between arms testing and saving to a claim about perceived threat. That only works if people's sense of threat depends on how much testing is done — C.")
patch("WF4-44", status="pending", _kind="text-garbled",
      _note="The puzzle cannot be solved as printed: the third line gives DIAMOND48, but the source's working gives 6, and the rule behind the symbols is not explained. Fix or reject.")
patch("WF4-45", options={**WF[4][45]["options"], "E": "Question whether she really understands the severity of global warming"}, answer="B",
      question=WF[4][45]["question"] + "" if WF[4][45]["question"].endswith("serves to") else WF[4][45]["question"])
patch("WF4-49", options={**WF[4][49]["options"], "E": "the law should not be concerned with what happens after jail"}, answer="B",
      explanation="Critics reject the pension 'instinctively' because it would seem to reward crime, so for them punishing criminals matters more than preventing crime — B.")

# Workforce 5 — question booklet only: everything goes to the review queue with an *unverified* suggestion where possible
WF5_SUGGEST = {1: "B", 2: "C", 3: "A", 4: "C", 5: "C", 6: "B", 7: "B", 8: "A", 9: "C", 10: "C",
               11: "C", 12: "B", 13: "B", 14: "B", 15: "B", 27: "A", 28: "C", 29: "A", 30: "B",
               31: "A", 33: "A", 34: "C", 35: "C", 36: "D", 37: "E", 38: "D", 39: "C", 40: "E", 41: "D",
               42: "B", 43: "B", 44: "C", 45: "C", 46: "A", 47: "A", 48: "C", 49: "C", 50: "E"}
for no in list(range(1, 16)) + list(range(26, 51)):
    if no not in WF[5]: continue
    meta = (("Verbal Reasoning", "") if no <= 10 else IDI if no <= 15 else NUM if no <= 30 else GK if no <= 35 else CR)
    wf_add(5, no, *meta, "Medium", status="pending", answer=WF5_SUGGEST.get(no), explanation="",
           flags=["answer-missing"],
           reviewNote=("No answer key was provided for this booklet. " +
                       (f"Suggested answer {WF5_SUGGEST[no]} was worked out by Claude and is UNVERIFIED — check it before approving."
                        if no in WF5_SUGGEST else "Select the correct answer before approving.")))
patch("WF5-36", options={"A": "The author does not supply any information about demographic groups other than families with 2-3 children.",
                         "B": "The author depends on a popular belief rather than documented research.",
                         "C": "The author does not specify the precise types and ages of cats involved.",
                         "D": "The author fails to point out the difference between owning cats and feeding possibly stray cats.",
                         "E": "The author might be working for a cat-food factory."})
patch("WF5-32", reviewNote="No answer key was provided. None of the options names a central bank, which is the usual answer ('lender of last resort'). Edit the options before approving.")
report["flagged"].append("`WF5-*` — Workforce Ability Test 5 is a question booklet with no answers. All of its text-based items (39, after one duplicate was merged) are in the review queue; most carry an unverified suggested answer.")

# ---------------------------------------------------------------- Numerical questions with transcribed data tables
from numeric import EX, fb_group, FB_VERIFY, WF_EX, WF_VERIFY, WF_OPTIONS
JUNK = re.compile(r"\s*(View answer Discuss in forum|The table above shows.*|The pie charts? above shows.*)$")
def num_item(id_, cat, src_label, n, question, options, src_ans, src_expl, ex_keys, intro, verify, no_key=False):
    v, working = verify
    if not src_ans:
        m = re.search(r"correct answer is\s*\(?([A-E])\)", src_expl or "", re.I) or re.search(r"\(([A-E])\)\s*$", src_expl or "")
        src_ans = m.group(1) if m else None
    question = question.replace("1£ = $1.66; 1£ = 1.15", "£1 = $1.66; £1 = €1.15")
    suggested = v.endswith("?"); v = v.rstrip("?")
    kw = dict(id=id_, category=cat, subject="Numerical Reasoning", topic="Data interpretation", difficulty="Medium",
              passage=intro, question=re.sub(r"\s*\(?\s*$", "", question), options=options, answer=v if v != "" else None,
              explanation=working or JUNK.sub("", src_expl or ""), source=f"{src_label}, Q{n}", exhibits=[EX[k] for k in ex_keys])
    if no_key:
        kw.update(status="pending", flags=["answer-missing"], explanation=working or "",
                  reviewNote=f"No answer key was provided for this booklet. Suggested answer {v} was worked out from the table by Claude and is UNVERIFIED — check it before approving.")
    elif v == "":
        kw.update(status="pending", answer=None, flags=["answer-doubtful"],
                  reviewNote=f"Worked from the table, the answer matches none of the options (the booklet keys {src_ans}). Fix the options or reject.")
    elif not src_ans:
        kw.update(status="pending", flags=["answer-missing"],
                  reviewNote=f"The booklet's solution stops before stating an answer. Working from the table gives {v}; proposed answer set to {v}. Please check.")
    elif src_ans != v:
        kw.update(status="pending", flags=["answer-doubtful"],
                  reviewNote=f"The booklet keys {src_ans or 'nothing'}, but working from the table gives {v}. Proposed answer set to {v}; please check.")
    item = q(**kw)
    bank.append(item)
    if item["status"] == "pending" and not no_key:
        report["flagged"].append(f"`{id_}` — {item['reviewNote']}")

FB_NUM_OPTS = {14: {"A": "315", "B": "350", "C": "305", "D": "330", "E": "210"}}
for it in fb["numerical"]:
    n = it["srcNo"]
    ex, intro = fb_group(n)
    opts = FB_NUM_OPTS.get(n, it["options"])
    v = FB_VERIFY[n]; v = ("", v[1]) if v[0] == "?" else v
    num_item(f"FB-N-{n:03d}", "First Bank Aptitude", f"{FB_SRC}, Numerical Reasoning", n, it["question"], opts, it["answer"], it["explanation"], ex, intro, v)

for t, groups in WF_EX.items():
    data = {x["no"]: x for x in json.load(open(f"wfn{t}.json"))}
    for rng, (ex, intro) in groups.items():
        for n in rng:
            raw = dict(data[n])
            if not raw["options"] and " (A)" in raw["question"]:  # options and working were run into the question text
                stem, rest = raw["question"].split(" (A)", 1)
                raw["question"] = stem
                raw["explanation"] = rest[rest.find("Step 1"):] if "Step 1" in rest else ""
            opts = WF_OPTIONS.get((t, n), {k: re.split(r"\s+(?:Tip:|2005 2007)", v)[0] for k, v in raw["options"].items()})
            num_item(f"WF{t}-N{n:02d}", "Workforce Ability Test", wf_src(t), n, raw["question"], opts, raw["answer"], raw["explanation"],
                     ex, intro, WF_VERIFY[(t, n)], no_key=(t == 5))

# ---------------------------------------------------------------- Abstract reasoning (figures cropped from the PDF pages)
import json as _json
TOPIC = [("odd one out", "Odd one out"), ("grid", "Complete the grid"), ("statement", "Analogies"), ("neither group", "Groups"), ("series", "Series"), ("next", "Series")]
for it in _json.load(open("fb_abstract.json")):
    n = 5 if "odd one" in it["question"] else 4
    bank.append(q(id=f"FB-A-{it['no']:02d}", category="First Bank Aptitude", subject="Abstract Reasoning",
                  topic=next(t for k, t in TOPIC if k in it["question"]), difficulty="Medium", question=it["question"],
                  options={L: f"Figure {L}" for L in "ABCDE"[:n]}, answer=it["answer"], explanation=it["explanation"],
                  image=it["image"], shuffleOptions=False, source=f"{FB_SRC}, Abstract Reasoning Q{it['no']}"))
for it in _json.load(open("wf_abstract.json")):
    bank.append(q(id=f"WF{it['test']}-A{it['no']}", category="Workforce Ability Test", subject="Abstract Reasoning", topic="Series",
                  difficulty="Medium", question="Which figure comes next in the sequence (or replaces the missing figure)?",
                  options={L: f"Figure {L}" for L in "ABCDE"}, answer=it["answer"], explanation=it["explanation"], image=it["image"],
                  shuffleOptions=False, source=f"Workforce Ability Test {it['test']} (PDF), Q{it['no']}"))

# ---------------------------------------------------------------- Solve everything that was in the review queue
import resolve
print("solved", resolve.apply(bank, report))

# ---------------------------------------------------------------- Original Workforce-style practice set
from original import ORIGINAL
for o in ORIGINAL: bank.append(q(**o))

# ---------------------------------------------------------------- Samples
def num(s):
    s = s.replace("₦", "").replace(",", "").replace("%", "").replace("km/h", "").replace("km", "").replace("−", "-").strip()
    s = s.split()[0] if s else s
    try: return float(eval(s, {"__builtins__": {}}))
    except Exception: return None
for i, (topic, diff, text, opts, ans, expl, check) in enumerate(MATH, 1):
    o = dict(zip("ABCD", opts)); v = num(o[ans]); c = eval(check)
    if v is not None and abs(v - c) > 0.01: raise SystemExit(f"MATH {i} check failed: {o[ans]} vs {c}")
    bank.append(q(id=f"SAMPLE-MATH-{i:03d}", category="General Aptitude (Sample)", subject="Mathematics", topic=topic,
                  difficulty=diff, question=text, options=o, answer=ans, explanation=expl, source="Sample question (demo set)"))
for i, (topic, diff, text, opts, ans, expl) in enumerate(ENGLISH, 1):
    bank.append(q(id=f"SAMPLE-ENG-{i:03d}", category="General Aptitude (Sample)", subject="English Language", topic=topic,
                  difficulty=diff, question=text, options=dict(zip("ABCD", opts)), answer=ans, explanation=expl,
                  source="Sample question (demo set)"))

# ---------------------------------------------------------------- Validation, de-duplication
def fp(x):
    norm = lambda s: re.sub(r"[^a-z0-9]", "", (s or "").lower())
    return hashlib.sha1((norm(x["passage"]) + norm(json.dumps(x.get("exhibits"))) + "|" + (x.get("image") or "")[-80:] + "|" + norm(x["question"]) + "|" + "|".join(sorted(norm(v) for v in x["options"].values()))).encode()).hexdigest()
final, seen = [], {}
for x in bank:
    k = fp(x)
    if k in seen:
        report["duplicates"].append(f"`{x['id']}` is the same question as `{seen[k]}` — merged (kept `{seen[k]}`).")
        continue
    seen[k] = x["id"]
    problems = []
    if len(x["options"]) < 2: problems.append("fewer than 2 options")
    if x["status"] == "approved":
        if not x["answer"]: problems.append("no answer")
        elif x["answer"] not in x["options"]: problems.append("answer not among options")
    if problems:
        raise SystemExit(f"{x['id']}: {problems} :: {x['question'][:80]} {x['options']}")
    if not x["explanation"]: x["explanation"] = ""
    # explanations that cite option letters ("Option B is correct", "(C)") would be wrong after shuffling
    if re.search(r"\b[Oo]ption\s*\(?[A-E]\b|\([A-E]\s?\)|\b[A-E]\s+is\s+(?:the\s+)?(?:best|correct|right)|\b[A-E]\.\s|answers? [A-E]\b|\b[A-E] and [A-E]\b|\b[A-E] (?:give|describe|provide|cite|suggest|is inappropriate|might|are inappropriate)|eliminate [A-E]\b|^[A-E] ", x["explanation"]):
        x["shuffleOptions"] = False
    if x["subject"] == "Critical Reasoning": x["shuffleOptions"] = False
    x["explanation"] = re.sub(r"\s*(Identify the relationship between|Instruction:|Select the option which).*$", "", x["explanation"])
    final.append(x)

approved = [x for x in final if x["status"] == "approved"]
pending = [x for x in final if x["status"] == "pending"]
os.makedirs(f"{APP}/public/data", exist_ok=True)
meta = {"version": 1, "generated": "2026-12-11", "count": len(approved)}
json.dump({"meta": meta, "questions": approved}, open(f"{APP}/public/data/question-bank.json", "w"), ensure_ascii=False, indent=1)
json.dump({"meta": {**meta, "count": len(pending)}, "questions": pending}, open(f"{APP}/public/data/review-queue.json", "w"), ensure_ascii=False, indent=1)

# skipped (image-based) material
report["skipped"] += [
    "First Bank — Abstract Reasoning Q1–90: the figures are images in the PDF and the text gives only explanations, so there is nothing to show as a question.",
    "Workforce Tests 1–3 — Abstract Q21–30 (figure series, images only).",
    "First Bank Verbal Q189–190 and Q484–485, and Workforce Test 4 Q41, are missing from the source PDFs.",
    "The two First Bank PDFs you uploaded are byte-for-byte identical, so they were imported once.",
]
from collections import Counter
by = Counter((x["category"], x["subject"]) for x in approved)
lines = ["# Import report", "", f"Generated from the 7 uploaded PDFs plus a demo set of 51 sample questions (Mathematics and English Language).", "",
         f"- **Approved and ready for exams:** {len(approved)}", f"- **In the review queue (need your decision):** {len(pending)}", "",
         "## Approved questions by category and subject", "", "| Category | Subject | Questions |", "|---|---|---|"]
lines += [f"| {c} | {s} | {n} |" for (c, s), n in sorted(by.items())]
num = [x for x in final if x.get("exhibits")]
lines += ["", "## Numerical questions with data tables", "",
          f"The charts and tables in the PDFs are images, so Claude transcribed them from the page images into data tables that show with each question ({len(num)} questions; {sum(1 for x in num if x['status'] == 'approved')} approved). Every answer was then recomputed from the transcribed data and compared with the booklet's key; disagreements are listed under *Flagged*.",
          "", "- Bar and line charts were read by eye, as a candidate would, so those values are approximate. Each such table says so.",
          "- Pie charts became tables of percentages; the bar charts of warranty claims and optional extras became percentage tables.",
          "- First Bank numerical Q97 and Q99 repeat Q96 and Q9 word for word and were merged."]
lines += ["", "## Original practice set", "", f"{sum(1 for x in final if x['category'] == 'Workforce Practice (Original)')} Workforce-style questions written for this app (numerical with data tables, True/False/Cannot say passages, assumptions). Numerical answers are computed from the tables by `tools/original.py`."]
for title, key in [("Solved from the review queue (now approved)", "solved"), ("Corrected during import (still approved)", "corrected"), ("Flagged during import (every one has since been solved — see above)", "flagged"),
                   ("Duplicates merged", "duplicates"), ("Not imported (and why)", "skipped")]:
    lines += ["", f"## {title}", ""] + [f"- {l}" for l in report[key]]
open(f"{APP}/IMPORT_REPORT.md", "w").write("\n".join(lines) + "\n")
print("approved", len(approved), "pending", len(pending)); print(by)
