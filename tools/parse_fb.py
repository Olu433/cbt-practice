"""Parse the First Bank past-questions text (pdftotext -raw) into structured items.

Output: list of dicts with srcNo, section, passage, question, options{A..E}, answer, explanation.
Only the text-based sections (Critical Reasoning, Verbal Reasoning) are parsed.
Abstract and Numerical sections depend on images/tables and are reported as skipped.
"""
import json, re, sys

src = open(sys.argv[1], encoding="utf-8").read().splitlines()

NOISE = [
    r"^FIRST BANK PAST QUESTIONS & ANSWERS$", r"^FIRST$", r"^FIRS$", r"^BANK PAST QUESTIONS & ANSWERS$",
    r"^View answer Discuss in forum$", r"^[A-D]$", r"^A B C D$", r"^\s*$", r"^www\.intelregion\.com",
]
noise_re = [re.compile(p) for p in NOISE]

def clean(lines):
    return [l.strip() for l in lines if not any(r.search(l.strip()) for r in noise_re)]

def find(pat, start=0):
    for i in range(start, len(src)):
        if re.search(pat, src[i]):
            return i
    raise ValueError(pat)

cr_start = find(r"Critical Reasoning$", 18)
vr_start = find(r"Aptitude Test for Graduates - Verbal Reasoning")
ab_start = find(r"Aptitude Test for Graduates - Abstract Reasoning")
nr_start = find(r"Aptitude Test for Graduates - Numerical Reasoning")

ITEM = re.compile(r"^(\d{1,3})\)\s*(.*)$")
OPT = re.compile(r"^\.?\s*([A-E])\s*[.,]\s*(.*)$|^\.([A-E])\s+(.*)$")
ANS = re.compile(r"^(?:Correct\s+)?A[ns]{1,2}[wn]?[se]?[wr]{0,2}e?r?\s*[:.]\s*(?:Option\s*)?([A-E])\b", re.I)
EXPL = re.compile(r"^Expla\w*\s*:?\s*(.*)$", re.I)

def split_items(lines):
    items, cur, pre = [], None, []
    for l in lines:
        m = ITEM.match(l)
        if m:
            if cur: items.append(cur)
            cur = {"srcNo": int(m.group(1)), "lines": [m.group(2)] if m.group(2) else [], "pre": pre}
            pre = []
        elif cur is None:
            pre.append(l)
        else:
            cur["lines"].append(l)
    if cur: items.append(cur)
    return items

def parse_item(it):
    stem, opts, ans, expl, mode, trailing = [], {}, None, [], "stem", []
    last_opt = None
    for l in it["lines"]:
        a = ANS.match(l)
        if a and mode != "expl":
            ans = a.group(1).upper(); mode = "after"; continue
        e = EXPL.match(l)
        if e:
            mode = "expl"
            if e.group(1): expl.append(e.group(1))
            continue
        if mode == "expl":
            expl.append(l); continue
        if mode == "after":
            trailing.append(l); continue
        # inline multi-option line: "A. Likely B. Likley C. Likelly D. likeley"
        multi = re.findall(r"([A-D])\.\s*(\S+)", l)
        if len(multi) >= 3 and l.startswith("A."):
            for k, v in multi: opts[k] = v
            continue
        o = OPT.match(l)
        if o and (mode in ("stem", "opts")):
            k = (o.group(1) or o.group(3)).upper(); v = (o.group(2) or o.group(4) or "").strip()
            if k in opts:  # duplicated label (source typo) -> next free letter
                k = "ABCDE"[len(opts)]
            opts[k] = v; last_opt = k; mode = "opts"; continue
        if mode == "opts" and last_opt:
            opts[last_opt] += " " + l
        else:
            stem.append(l)
    return {
        "srcNo": it["srcNo"], "question": " ".join(stem).strip(), "options": opts,
        "answer": ans, "explanation": " ".join(expl).strip(), "trailing": trailing, "pre": it["pre"],
    }

out = {}
cr = [parse_item(i) for i in split_items(clean(src[cr_start + 1: vr_start]))]
vr = [parse_item(i) for i in split_items(clean(src[vr_start + 1: ab_start]))]
out["critical"] = cr
out["verbal"] = vr
out["numerical"] = [parse_item(i) for i in split_items(clean(src[nr_start + 1:]))]
json.dump(out, open(sys.argv[2], "w"), indent=1, ensure_ascii=False)
print(len(cr), len(vr))
