"""Original Workforce-style practice questions written for this app (free to publish).
Numerical answers are computed here from the tables, never typed by hand; distractors are generated around them."""
import random

CAT = "Workforce Practice (Original)"
SRC = "Original practice set written for this app"
rng = random.Random(2026)
LET = "ABCDE"

def fmt(v, kind):
    if kind == "naira_m": return f"₦{v:,.1f}m"
    if kind == "naira": return f"₦{v:,.0f}"
    if kind == "naira2": return f"₦{v:,.2f}"
    if kind == "pct": return f"{v:.1f}%"
    if kind == "int": return f"{v:,.0f}"
    if kind == "dec1": return f"{v:,.1f}"
    if kind == "eur2": return f"€{v:,.2f}"
    if kind == "hours": return f"{v:,.0f} hours"
    raise ValueError(kind)

def mcq(value, kind, spread=(0.88, 0.94, 1.07, 1.13), choices=None):
    """Five numeric options around the correct value; the position of the right one is random but reproducible."""
    if choices:
        opts = choices
    else:
        opts = [value * m for m in spread]
    labels = [fmt(value, kind)] + [fmt(o, kind) for o in opts]
    seen, uniq = set(), []
    for l in labels:
        if l not in seen: seen.add(l); uniq.append(l)
    assert len(uniq) == 5, labels
    right = uniq[0]; rng.shuffle(uniq)
    return dict(zip(LET, uniq)), LET[uniq.index(right)]

def T(title, columns, rows, note=None): return {"title": title, "columns": columns, "rows": rows, "note": note}
out = []
def add_num(n, table, intro, question, value, kind, working, **kw):
    options, answer = mcq(value, kind, **kw)
    out.append(dict(id=f"ORIG-N{n:02d}", category=CAT, subject="Numerical Reasoning", topic="Data interpretation", difficulty="Medium",
                    passage=intro, exhibits=[table], question=question, options=options, answer=answer,
                    explanation=working, shuffleOptions=False, source=SRC))

# ---------------------------------------------------------------- Table 1: branch deposits
dep = {"Ikeja": [412.5, 438.0, 455.2, 471.8], "Yaba": [298.4, 305.1, 322.7, 340.0], "Lekki": [520.3, 548.9, 561.4, 602.6],
       "Surulere": [187.9, 192.4, 201.8, 199.3], "Ikorodu": [145.2, 158.7, 171.3, 186.9]}
t1 = T("Customer deposits by branch, 2025 (₦ millions)", ["Branch", "Q1", "Q2", "Q3", "Q4"], [[b] + v for b, v in dep.items()])
i1 = "The table shows total customer deposits held at five Lagos branches of a bank at the end of each quarter of 2025."
tot_q4 = sum(v[3] for v in dep.values())
add_num(1, t1, i1, "What were total deposits across all five branches at the end of Q4?", tot_q4, "naira_m",
        f"Add the Q4 column: {' + '.join(str(v[3]) for v in dep.values())} = ₦{tot_q4:,.1f}m.")
g = {b: (v[3] - v[0]) / v[0] * 100 for b, v in dep.items()}
best = max(g, key=g.get)
out.append(dict(id="ORIG-N02", category=CAT, subject="Numerical Reasoning", topic="Data interpretation", difficulty="Medium",
                passage=i1, exhibits=[t1], question="Which branch had the highest percentage growth in deposits from Q1 to Q4?",
                options=dict(zip(LET, dep.keys())), answer=LET[list(dep).index(best)], shuffleOptions=False, source=SRC,
                explanation="Growth from Q1 to Q4: " + "; ".join(f"{b} {g[b]:.1f}%" for b in dep) + f". {best} grew fastest."))
lek_share = dep["Lekki"][3] / tot_q4 * 100
add_num(3, t1, i1, "What percentage of total Q4 deposits was held at the Lekki branch?", lek_share, "pct",
        f"Lekki Q4 ÷ total Q4 = {dep['Lekki'][3]} ÷ {tot_q4:,.1f} × 100 = {lek_share:.1f}%.", spread=(0.8, 0.9, 1.1, 1.2))
avg_yaba = sum(dep["Yaba"]) / 4
add_num(4, t1, i1, "What was the average quarter-end deposit balance at the Yaba branch in 2025?", avg_yaba, "naira_m",
        f"(298.4 + 305.1 + 322.7 + 340.0) ÷ 4 = ₦{avg_yaba:,.1f}m.", spread=(0.9, 0.96, 1.04, 1.1))
proj = dep["Ikorodu"][3] * 1.15
add_num(5, t1, i1, "If Ikorodu's deposits grow by 15% in Q1 2026 from their Q4 2025 level, what will they be?", proj, "naira_m",
        f"{dep['Ikorodu'][3]} × 1.15 = ₦{proj:,.1f}m.", spread=(0.87, 0.95, 1.05, 1.12))

# ---------------------------------------------------------------- Table 2: data plans
plans = [("Daily 1GB", 350, 1, 1), ("Weekly 3.5GB", 1500, 3.5, 7), ("Monthly 10GB", 3500, 10, 30), ("Monthly 25GB", 7000, 25, 30), ("Quarterly 75GB", 18000, 75, 90)]
t2 = T("Mobile data plans", ["Plan", "Price (₦)", "Data (GB)", "Validity (days)"], [list(p) for p in plans])
i2 = "The table shows the data plans offered by a mobile network. Unused data expires at the end of the validity period."
ppg = {p[0]: p[1] / p[2] for p in plans}
cheap = min(ppg, key=ppg.get)
out.append(dict(id="ORIG-N06", category=CAT, subject="Numerical Reasoning", topic="Data interpretation", difficulty="Easy",
                passage=i2, exhibits=[t2], question="Which plan has the lowest price per gigabyte?", options=dict(zip(LET, [p[0] for p in plans])),
                answer=LET[[p[0] for p in plans].index(cheap)], shuffleOptions=False, source=SRC,
                explanation="Price per GB: " + "; ".join(f"{k} ₦{v:,.0f}" for k, v in ppg.items()) + f". {cheap} is cheapest per GB."))
daily30 = 350 * 30
add_num(7, t2, i2, "Tunde buys the Daily 1GB plan every day for 30 days. How much more does he spend than he would on the Monthly 10GB plan?",
        daily30 - 3500, "naira", f"30 × ₦350 = ₦{daily30:,}. ₦{daily30:,} − ₦3,500 = ₦{daily30 - 3500:,}.", choices=[3500, 6500, 7350, 10500])
need = 18  # GB a month
add_num(8, t2, i2, "Ada uses 18GB every month. Using only the monthly plans, what is the lowest cost of covering her usage for 3 months?", 3 * 7000, "naira",
        "Each month she needs 18GB. One Monthly 25GB plan costs ₦7,000, and two Monthly 10GB plans (20GB) also cost ₦7,000, so a month costs ₦7,000 either way. Three months = ₦21,000.",
        choices=[10500, 18000, 24000, 31500])
q_vs_m = 3 * 7000 - 18000
add_num(9, t2, i2, "How much does a customer save over 90 days by buying one Quarterly 75GB plan instead of three Monthly 25GB plans?", q_vs_m, "naira",
        f"3 × ₦7,000 = ₦21,000. ₦21,000 − ₦18,000 = ₦{q_vs_m:,}.", choices=[1500, 2000, 3500, 4000])
pct_more = (1500 / 3.5) / (3500 / 10) * 100 - 100
add_num(10, t2, i2, "Per gigabyte, how much more expensive is the Weekly 3.5GB plan than the Monthly 10GB plan?", pct_more, "pct",
        f"Weekly: ₦1,500 ÷ 3.5 = ₦428.57 per GB. Monthly 10GB: ₦350 per GB. 428.57 ÷ 350 = 1.224, so {pct_more:.1f}% more.", spread=(0.6, 0.8, 1.25, 1.5))

# ---------------------------------------------------------------- Table 3: exchange rates
rates = [("US dollar (USD)", 1520.00, 1545.00), ("British pound (GBP)", 1910.00, 1950.00), ("Euro (EUR)", 1640.00, 1672.00), ("Ghana cedi (GHS)", 98.50, 103.00)]
t3 = T("Bureau exchange rates (naira per 1 unit of currency)", ["Currency", "We buy at", "We sell at"], [list(r) for r in rates],
       "'We buy at' is what the bureau pays when you sell it currency. 'We sell at' is what you pay to buy currency.")
i3 = "The table shows the rates a bureau de change uses for four currencies."
add_num(11, t3, i3, "How many naira would a customer pay to buy USD 800?", 800 * 1545, "naira", "Buying from the bureau uses the 'we sell at' rate: 800 × ₦1,545 = ₦1,236,000.",
        choices=[800 * 1520, 800 * 1532.5, 800 * 1560, 800 * 1500])
add_num(12, t3, i3, "A traveller sells GBP 250 to the bureau. How many naira does she receive?", 250 * 1910, "naira", "Selling to the bureau uses the 'we buy at' rate: 250 × ₦1,910 = ₦477,500.",
        choices=[250 * 1950, 250 * 1930, 250 * 1890, 250 * 1870])
eur = 1_000_000 / 1672
add_num(13, t3, i3, "How many euros can a customer buy with ₦1,000,000? (to two decimal places)", eur, "eur2",
        f"₦1,000,000 ÷ ₦1,672 = €{eur:,.2f}.", choices=[1_000_000 / 1640, 1_000_000 / 1656, 1_000_000 / 1700, 1_000_000 / 1580])
spread_pct = (103 - 98.5) / 98.5 * 100
add_num(14, t3, i3, "For the Ghana cedi, by what percentage does the selling rate exceed the buying rate?", spread_pct, "pct",
        f"(103.00 − 98.50) ÷ 98.50 × 100 = {spread_pct:.1f}%.", spread=(0.7, 0.85, 1.15, 1.3))
profit = 5000 * (1545 - 1520)
add_num(15, t3, i3, "In one day the bureau buys USD 5,000 from customers and sells the same USD 5,000 to other customers. What is its gross margin in naira?", profit, "naira",
        "Margin per dollar = ₦1,545 − ₦1,520 = ₦25. 5,000 × ₦25 = ₦125,000.", choices=[25000, 100000, 150000, 250000])

# ---------------------------------------------------------------- Table 4: training
train = {"Operations": (48, 1152, 960), "Customer Service": (35, 910, 700), "Risk": (12, 300, 360), "IT": (20, 640, 600), "Marketing": (15, 270, 300)}
t4 = T("Staff training, 2025", ["Department", "Staff", "Training hours completed", "Training hours target"], [[d, *v] for d, v in train.items()])
i4 = "The table shows how many training hours each department completed in 2025 against its target."
per = {d: v[1] / v[0] for d, v in train.items()}
top = max(per, key=per.get)
out.append(dict(id="ORIG-N16", category=CAT, subject="Numerical Reasoning", topic="Data interpretation", difficulty="Medium",
                passage=i4, exhibits=[t4], question="Which department completed the most training hours per member of staff?",
                options=dict(zip(LET, train.keys())), answer=LET[list(train).index(top)], shuffleOptions=False, source=SRC,
                explanation="Hours per person: " + "; ".join(f"{d} {v:.1f}" for d, v in per.items()) + f". {top} is highest."))
missed = [d for d, v in train.items() if v[1] < v[2]]
out.append(dict(id="ORIG-N17", category=CAT, subject="Numerical Reasoning", topic="Data interpretation", difficulty="Easy",
                passage=i4, exhibits=[t4], question="Which departments did not reach their training target?",
                options={"A": "Risk only", "B": "Risk and Marketing", "C": "Risk, IT and Marketing", "D": "Marketing only", "E": "None of them"},
                answer="B", shuffleOptions=False, source=SRC,
                explanation="Completed below target: Risk (300 < 360) and Marketing (270 < 300). The others met or beat their targets."))
assert sorted(missed) == ["Marketing", "Risk"]
over = (1152 - 960) / 960 * 100
add_num(18, t4, i4, "By what percentage did Operations exceed its training target?", over, "pct", f"(1,152 − 960) ÷ 960 × 100 = {over:.1f}%.", spread=(0.7, 0.85, 1.2, 1.4))
tot_done, tot_tgt = sum(v[1] for v in train.values()), sum(v[2] for v in train.values())
add_num(19, t4, i4, "Across all five departments, how many more training hours were completed than targeted?", tot_done - tot_tgt, "hours",
        f"Completed {tot_done:,} − target {tot_tgt:,} = {tot_done - tot_tgt:,} hours.", choices=[(tot_done - tot_tgt) - 60, (tot_done - tot_tgt) + 40, (tot_done - tot_tgt) + 110, (tot_done - tot_tgt) - 120])
cost = 270 * 4500 + (300 - 270) * 4500
add_num(20, t4, i4, "Training costs ₦4,500 per hour. How much would Marketing have spent in total if it had met its target exactly?", 300 * 4500, "naira",
        "Target 300 hours × ₦4,500 = ₦1,350,000.", choices=[270 * 4500, 330 * 4500, 30 * 4500, 360 * 4500])

# ---------------------------------------------------------------- Table 5: production
prod = [("Jan", 12400, 186), ("Feb", 11800, 236), ("Mar", 13600, 204), ("Apr", 14200, 142), ("May", 13900, 264), ("Jun", 15100, 151)]
t5 = T("Bottling plant output, January–June", ["Month", "Bottles produced", "Bottles rejected"], [list(p) for p in prod])
i5 = "The table shows how many bottles a plant produced each month and how many failed quality checks and were rejected."
rate = {m: r / p * 100 for m, p, r in prod}
worst = max(rate, key=rate.get)
out.append(dict(id="ORIG-N21", category=CAT, subject="Numerical Reasoning", topic="Data interpretation", difficulty="Medium",
                passage=i5, exhibits=[t5], question="In which month was the rejection rate highest?",
                options={"A": "January", "B": "February", "C": "March", "D": "May", "E": "June"},
                answer={"Jan": "A", "Feb": "B", "Mar": "C", "May": "D", "Jun": "E"}[worst], shuffleOptions=False, source=SRC,
                explanation="Rejection rates: " + "; ".join(f"{m} {v:.2f}%" for m, v in rate.items()) + f". The highest is {worst}."))
good = sum(p - r for _, p, r in prod)
add_num(22, t5, i5, "How many bottles passed quality checks from January to June?", good, "int", f"Total produced {sum(p for _, p, _ in prod):,} − total rejected {sum(r for *_, r in prod):,} = {good:,}.",
        choices=[good + 1197, good - 1000, good + 600, good - 2400])
avg = sum(p for _, p, _ in prod) / 6
add_num(23, t5, i5, "What was the average monthly output?", avg, "int", f"{sum(p for _, p, _ in prod):,} ÷ 6 = {avg:,.0f} bottles.", spread=(0.93, 0.97, 1.03, 1.07))
inc = (15100 - 11800) / 11800 * 100
add_num(24, t5, i5, "By what percentage did output rise from February to June?", inc, "pct", f"(15,100 − 11,800) ÷ 11,800 × 100 = {inc:.1f}%.", spread=(0.7, 0.85, 1.15, 1.3))
loss = sum(r for *_, r in prod) * 85
add_num(25, t5, i5, "Each rejected bottle costs the plant ₦85. What did rejections cost from January to June?", loss, "naira", f"{sum(r for *_, r in prod):,} rejected × ₦85 = ₦{loss:,}.",
        spread=(0.8, 0.9, 1.1, 1.25))

# ---------------------------------------------------------------- Verbal: True / False / Cannot say
TFC = {"A": "True", "B": "False", "C": "Cannot say"}
VERBAL = [
 ("Mobile money has changed how many small traders in Nigeria receive payment. Rather than handling cash, a trader can display an account number or a QR code and receive transfers instantly. Banks and fintech firms charge small fees on some of these transactions, and the Central Bank of Nigeria sets limits on how much can be moved through accounts that have only basic identity checks. Traders who want higher limits must provide additional documents, such as a utility bill and a means of identification. Supporters argue that digital payments reduce the risk of theft, while some traders say that network failures at busy times can cost them sales.", [
   ("Mobile money removes all risk of a trader losing a sale.", "B", "The passage says some traders report that network failures can cost them sales, so the statement contradicts it."),
   ("Accounts with only basic identity checks have transaction limits.", "A", "The passage states that the Central Bank sets limits on accounts with only basic identity checks."),
   ("Most small traders in Nigeria now prefer transfers to cash.", "C", "The passage says many traders receive transfers, but gives no information on what most traders prefer."),
   ("A utility bill is one of the documents a trader may provide to raise their limit.", "A", "The passage lists a utility bill among the additional documents."),
   ("Every mobile money transaction attracts a fee.", "B", "The passage says fees are charged on 'some' transactions, not all."),
 ]),
 ("A company that introduced a four-day working week for its office staff reported that the number of sick days taken fell by a third in the first year. Staff worked the same total number of hours, spread over four longer days. The company's managers said productivity was unchanged, although the customer service team was excluded from the trial because customers expected a response five days a week. The company has said it will review the arrangement after a second year before deciding whether to make it permanent.", [
   ("Staff in the trial worked fewer hours in total each week.", "B", "The passage states that staff worked the same total number of hours over four longer days."),
   ("The customer service team took part in the trial.", "B", "The customer service team was excluded."),
   ("The four-day week caused the fall in sick days.", "C", "The passage reports that sick days fell, but does not establish that the new pattern caused the fall."),
   ("The four-day week has already been made permanent.", "B", "The company will review it after a second year before deciding."),
   ("Managers reported no change in productivity.", "A", "Managers said productivity was unchanged."),
 ]),
 ("Solar home systems are becoming common in areas where the electricity grid is unreliable. A typical system includes panels, a battery and a controller, and can power lights, phone charging and a television. Some suppliers sell the systems on a pay-as-you-go basis: the customer pays a deposit and then small regular amounts, and the system switches off if payments stop. After the final payment the customer owns the equipment. Batteries usually need replacing after several years, which adds to the long-term cost.", [
   ("Pay-as-you-go customers own their system after making the final payment.", "A", "The passage says that after the final payment the customer owns the equipment."),
   ("A solar home system can power an air conditioner.", "C", "The passage lists lights, phone charging and a television; it says nothing about air conditioners."),
   ("Under pay-as-you-go, the system stops working if the customer stops paying.", "A", "The system switches off if payments stop."),
   ("Batteries in these systems never need replacing.", "B", "Batteries usually need replacing after several years."),
   ("Pay-as-you-go is the most popular way of buying solar home systems.", "C", "The passage says some suppliers offer it, but nothing about how popular it is."),
 ]),
 ("Before a bank approves a loan, it assesses whether the borrower can afford the repayments. This usually involves checking the applicant's income, existing debts and credit history. A borrower with a strong credit history may be offered a lower interest rate, because the bank considers the risk of non-payment to be lower. Some loans also require collateral — an asset the bank can claim if the loan is not repaid. Loans without collateral, called unsecured loans, generally carry higher interest rates for the same reason.", [
   ("A strong credit history can lead to a lower interest rate.", "A", "The passage says such a borrower may be offered a lower rate."),
   ("All loans require collateral.", "B", "The passage refers to unsecured loans, which have no collateral, and says only 'some' loans require it."),
   ("Unsecured loans generally cost more in interest than secured loans.", "A", "The passage says loans without collateral generally carry higher interest rates."),
   ("Banks check an applicant's employer before approving a loan.", "C", "The passage mentions income, debts and credit history, but not the employer."),
   ("Collateral is an asset the bank can claim if the loan is not repaid.", "A", "This is the passage's definition of collateral."),
 ]),
]
n = 0
for p_i, (passage, qs) in enumerate(VERBAL, 1):
    for stmt, ans, why in qs:
        n += 1
        out.append(dict(id=f"ORIG-V{n:02d}", category=CAT, subject="Verbal Reasoning", topic="Reading comprehension (True / False / Cannot say)",
                        difficulty="Medium", passage=passage, question=stmt, options=TFC, answer=ans, explanation=why, shuffleOptions=False, source=SRC))

# ---------------------------------------------------------------- Critical reasoning: assumptions
AM = {"A": "Assumption made", "B": "Assumption not made"}
CR = [
 ("“Bring your ID card to the branch tomorrow so we can complete your account upgrade.”", [
   ("The branch will be open tomorrow.", "A", "Asking the customer to come tomorrow takes for granted that the branch will be open."),
   ("The customer already has an ID card.", "A", "'Bring your ID card' presupposes the customer has one."),
   ("The upgrade cannot be done without an ID card.", "B", "The speaker asks for the card, but the statement does not say the upgrade is impossible without it."),
 ]),
 ("“Since fuel prices went up, more of our staff have started sharing rides to work.”", [
   ("Fuel prices increased.", "A", "The statement treats the rise in fuel prices as a fact."),
   ("Higher fuel prices are the only reason staff share rides.", "B", "The statement links the two in time, but does not claim fuel prices are the only reason."),
   ("Some staff previously drove to work alone.", "B", "Staff may have used public transport before; nothing says they drove alone."),
 ]),
 ("“We should reply to every customer complaint within 24 hours if we want to keep our customers.”", [
   ("Slow replies to complaints can cause customers to leave.", "A", "The statement presents quick replies as necessary to keep customers, so it takes for granted that slow replies risk losing them."),
   ("The company currently replies to complaints within 24 hours.", "B", "'We should' suggests a goal; it does not say what happens now."),
   ("The company receives complaints from customers.", "A", "Talking about replying to every complaint presupposes that complaints are received."),
 ]),
 ("“Now that the new app is live, customers will no longer need to visit the branch to check their balance.”", [
   ("The new app lets customers check their balance.", "A", "The conclusion only follows if the app offers balance checks."),
   ("Customers have access to a device that can run the app.", "A", "For customers not to need the branch, they must be able to use the app."),
   ("The branch will close.", "B", "The statement is only about balance checks; nothing suggests the branch will close."),
 ]),
 ("“Ngozi passed her professional exams on the first attempt, so she must have studied every evening.”", [
   ("Ngozi sat her professional exams.", "A", "Passing them takes for granted that she sat them."),
   ("Studying every evening is the only way to pass on the first attempt.", "A", "The word 'must' assumes no other route to passing first time."),
   ("Ngozi found the exams easy.", "B", "Nothing in the statement suggests how difficult she found them."),
 ]),
]
n = 0
for statement, qs in CR:
    for text, ans, why in qs:
        n += 1
        out.append(dict(id=f"ORIG-C{n:02d}", category=CAT, subject="Critical Reasoning", topic="Assumptions", difficulty="Medium",
                        passage=statement, question=f"Assumption: {text} Is this assumption made in the statement?", options=AM, answer=ans,
                        explanation=why, shuffleOptions=False, source=SRC))

ORIGINAL = out
if __name__ == "__main__":
    from collections import Counter
    print(len(out), Counter(q["subject"] for q in out))
    for q in out[:12]: print(q["id"], q["answer"], q["options"][q["answer"]], "|", q["question"][:70])
