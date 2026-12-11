"""Parse Workforce Ability booklets (pdftotext -raw) into raw items.

Usage: parse_wf.py <file.s.txt> <out.json> <keep-ranges e.g. 1-20,31-35> <passage-markers-file or ->
Passage markers: the first words of each reading passage, one per line. Text from a marker up to
the next "Q<n>" line is captured as the passage for following True/False/Cannot-say items.
"""
import json, re, sys

lines = open(sys.argv[1], encoding="utf-8").read().splitlines()
keep = set()
for part in sys.argv[3].split(","):
    a, b = part.split("-"); keep |= set(range(int(a), int(b) + 1))
markers = [] if sys.argv[4] == "-" else [m.strip() for m in open(sys.argv[4], encoding="utf-8") if m.strip()]

FOOT = re.compile(r"^(www\.jobgurus\.com\.ng|\d{1,2}|th|gsesolutions\.blogspot\.com|F\.|G\.|H\.|I\.|J\.)$")
lines = [l.strip() for l in lines if l.strip() and not FOOT.match(l.strip())]

QRE = re.compile(r"^Q\s?(\d{1,2})\.?\s+(.*)$")
blocks, cur, passage, in_passage = [], None, None, False
for l in lines:
    if any(l.startswith(m) for m in markers):
        in_passage = True; passage = [l]
        if cur: blocks.append(cur); cur = None
        continue
    m = QRE.match(l)
    if m:
        in_passage = False
        if cur: blocks.append(cur)
        cur = {"no": int(m.group(1)), "lines": [m.group(2)], "passage": " ".join(passage) if passage else None}
        continue
    if re.match(r"^Q\d{1,2}$", l):
        continue
    if in_passage:
        passage.append(l)
    elif cur:
        cur["lines"].append(l)
if cur: blocks.append(cur)

TFC = re.compile(r"^True\s+False\s+Cannot say$", re.I)
OPT = re.compile(r"^\(?([A-E])[.)]?\s+(.+)$")
ANSWER_PATTERNS = [
    r"^([A-E]) is the best answer", r"Correct Answer:\s*\(?([A-E])", r"[Bb]est [Oo]ption is\s*\(?([A-E])\b",
    r"[Rr]ight [Oo]ption is.*\(([A-E])\)", r"[Rr]ight [Oo]ption is\s+([A-E])\b", r"correct answer is \(([A-E])\)",
    r"correct answer is ([A-E])\b", r"\(([A-E])\)\s*$", r"is the right option",
]

out = []
seen = set()
for b in blocks:
    if b["no"] not in keep or b["no"] in seen:
        continue
    seen.add(b["no"])
    ls = b["lines"]
    stem, opts, rest, mode, last = [], {}, [], "stem", None
    tfc = False
    for idx, l in enumerate(ls):
        if idx == 0:
            stem.append(l); continue
        if mode == "stem" and TFC.match(l):
            tfc = True; mode = "rest"; continue
        if mode in ("stem", "opts"):
            multi = re.findall(r"(?:^|\s)([A-E])\.\s*(.+?)(?=\s+[A-E]\.\s|$)", l)
            if len(multi) >= 3:
                for k, v in multi: opts[k] = v.strip()
                last = multi[-1][0]; mode = "opts"; continue
            o = OPT.match(l)
            if o and (mode == "opts" or o.group(1) == "A") and o.group(1) not in opts and \
                    (not opts or ord(o.group(1)) == ord(max(opts)) + 1):
                opts[o.group(1)] = o.group(2).strip(); last = o.group(1); mode = "opts"; continue
            if mode == "opts":
                # continuation of option or start of explanation
                if re.search(r"best answer|Correct Answer|[Oo]ption is|correct answer|Annual|V\.A\.T|Step|=|Since|The ", l) and len(opts) >= 2:
                    mode = "rest"; rest.append(l); continue
                opts[last] += " " + l; continue
            stem.append(l)
        else:
            rest.append(l)
    expl = " ".join(rest).strip()
    ans = None
    if tfc:
        m = re.match(r"^(True|False|Cannot say)", expl, re.I)
        if m:
            ans = {"true": "A", "false": "B", "cannot say": "C"}[m.group(1).lower()]
            expl = re.sub(r"^(True|False|Cannot say)\s*[-–—:]?\s*", "", expl, flags=re.I)
        opts = {"A": "True", "B": "False", "C": "Cannot say"}
    else:
        for p in ANSWER_PATTERNS:
            m = re.search(p, expl)
            if m and m.groups():
                ans = m.group(1); break
    out.append({"no": b["no"], "passage": b["passage"] if tfc else None, "question": " ".join(stem).strip(),
                "options": opts, "answer": ans, "explanation": expl, "tfc": tfc})

json.dump(out, open(sys.argv[2], "w"), indent=1, ensure_ascii=False)
for q in out:
    flag = "" if q["answer"] and q["answer"] in q["options"] else "  <-- CHECK"
    print(q["no"], q["answer"], len(q["options"]), (q["question"][:60]), flag)
