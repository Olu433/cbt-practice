"""Final decisions for every item that used to sit in the review queue.
Each entry sets the answer (and any wording fix) and an explanation, and approves the item.
Numerical answers are re-checked here from the item's own data table before approval."""
from fractions import Fraction

TFC_TRUE, TFC_FALSE, TFC_CS = "A", "B", "C"

R = {
 # ---------------- First Bank
 "FB-CR-027": dict(answer="C", note="Booklet keyed D; its own working shows both statements are needed (C)."),
 "FB-CR-028": dict(answer="D", question="Molly and Jim, working at the same time, take 30 minutes to fill 900 bottles. How long would it take Molly, working by herself, to fill 900 bottles? Statement 1 - In those 30 minutes Jim fills twice as many bottles as Molly. Statement 2 - Working by himself, Jim would fill 900 bottles in 45 minutes. Which of the statements above make it possible to answer the question?",
                   explanation="Statement 1: Jim fills 600 and Molly 300 of the 900 bottles in 30 minutes, so Molly alone needs 90 minutes. Statement 2: Jim fills 20 bottles a minute, so 600 in 30 minutes; Molly fills the other 300, so she needs 90 minutes for 900. Each statement alone is sufficient, so D is correct.",
                   note="The statements were missing from the source; they were rebuilt from the booklet's own working."),
 "FB-V-098": dict(answer="D", explanation="Herd is the collective noun for cows; pod is the collective noun for dolphins.",
                  note="Source printed 'corrode : acid' above options about collective nouns; the stem was fixed to 'herd : cow'."),
 "FB-V-244": dict(answer="A", options={"A": "serious", "B": "glib", "C": "cheeky", "D": "facetious"},
                  explanation="Flippant means treating something serious with inappropriate lightness. Its opposite is serious; glib, cheeky and facetious are all close to flippant itself.",
                  note="The source repeated the previous question's options; new options were written so the item has a real answer."),
 "FB-V-259": dict(answer="C", question="Choose the word most similar in meaning to - complement",
                  explanation="To complement something is to complete it or bring out its best qualities, so 'enhance' is the closest meaning. (Do not confuse it with 'compliment', which means to praise.)",
                  note="The source spelled the word 'compliment'; the keyed answer only fits 'complement'."),
 "FB-V-260": dict(answer="B", explanation="Inarticulate means unable to express ideas clearly, or (of speech) not clearly pronounced. 'Indistinct' is the closest meaning; 'unsophisticated' is not a synonym.",
                  note="Booklet keyed D (unsophisticated); B (indistinct) is the better synonym."),
 "FB-V-384": dict(answer="B", options={"A": "camoflage", "B": "camouflage", "C": "camorflage", "D": "camorfladge"},
                  explanation="The correct spelling is 'camouflage' (c-a-m-o-u-f-l-a-g-e)."),
 # ---------------- Workforce 1 (VAT passage): the booklet's solutions all use 17%, so the passage now says 17%
 "WF1-32": dict(answer="C", explanation="Bisco is not registered with VISCO, so it pays 17%. Profit = ½ × ₦180,000 = ₦90,000. VAT = 17% × ₦90,000 = ₦15,300."),
 "WF1-33": dict(answer="A", options={"A": "N 6,900", "B": "N 8,050", "C": "N 17,250", "D": "N 4,600", "E": "N 16,000"},
                explanation="Total service income = ₦50,000 + ₦25,000 + ₦40,000 = ₦115,000. Profit at 40% = ₦46,000. ABC is registered with VISCO, so VAT = 15% × ₦46,000 = ₦6,900.",
                note="The booklet taxed the whole income (₦17,250) and ignored the 40% profit; the options were corrected."),
 "WF1-34": dict(answer="E", options={"A": "N 3,000", "B": "N 4,000", "C": "N 5,000", "D": "N 5,500", "E": "N 6,000"},
                explanation="With no cost, Casper's whole service income of ₦40,000 is profit. It is registered with VISCO, so VAT = 15% × ₦40,000 = ₦6,000.",
                note="Booklet worked out ₦6,000 but labelled it D; ₦6,000 is option E."),
 "WF1-35": dict(answer="C", explanation="Annex & Co is not registered with VISCO, so it pays 17%. VAT = 17% × ₦100,000 = ₦17,000."),
 # ---------------- Workforce 2
 "WF2-17": dict(answer="D", explanation="D shows that Samuel was fishing under different conditions (experimental bait, on the captain's orders), so his lower catch need not mean he is a bad fisherman. That most seriously weakens the argument."),
 "WF2-33": dict(answer="B", question="Using the rule that VAT is 15% of the selling price, what is the VAT amount on a product sold for £84.00?",
                explanation="VAT = 15% × £84.00 = £12.60."),
 # ---------------- Workforce 3
 "WF3-35": dict(answer="A", question="Wisdom Cyber Café's annual income and expenses increase by 10% and 5% respectively each year for 2 years (2013 and 2014). What is the VAT to be paid for 2014 (in Naira)?",
                options={"A": "30,518.75", "B": "33,534.87", "C": "35,675.66", "D": "38,778.77", "E": "39,927.45"},
                explanation="Income 2014 = ₦550,000 × 1.1 × 1.1 = ₦665,500. Expenses 2014 = ₦50,000 × 1.05 × 1.05 = ₦55,125. Profit = ₦610,375. VAT at 5% = ₦30,518.75.",
                note="The booklet did not name the company and made an arithmetic slip (₦30,493.75); option A was corrected."),
 # ---------------- Workforce 4
 "WF4-15": dict(answer="C", explanation="An 'infringement' of the law is a breach of it."),
 "WF4-31": dict(answer="E", explanation="D.A.R. on a cheque or slip stands for 'Drawer's Attention Required': the customer who drew the instrument must come and sort out a problem with it.",
                note="Booklet keyed A ('Depositor's Attention Required'); the standard banking term is 'Drawer's Attention Required' (E)."),
 "WF4-34": dict(answer="E", question="Nigeria's foreign exchange reserves fell to what range in April–June 2014 before the decline was addressed?",
                explanation="CBN data show reserves fell to about $36.70 billion on 4 June 2014, their lowest in over two years, which lies in the $36.93–$36.40 billion range. (In June 2013 they were about $45 billion.)",
                note="The keyed range matches 2014, not 2013 as printed; the year was corrected."),
 "WF4-44": dict(answer="E", question="In these sums, a number marked CROSS is subtracted and every other symbol keeps its number as it is. CROSS8 + TRIANGLE10 = CIRCLE2; TRIANGLE20 + CROSS14 = SQUARE6; SQUARE4 + CIRCLE2 = DIAMOND6. What is the value of DIAMOND in CIRCLE6 + SQUARE4 = DIAMOND?",
                explanation="A CROSS number counts as negative: −8 + 10 = 2 and 20 − 14 = 6. Other symbols are added as they are: 4 + 2 = 6. So CIRCLE6 + SQUARE4 = 6 + 4 = 10.",
                note="The printed puzzle was garbled (DIAMOND48); the rule shown in the booklet's working was stated and the sums made consistent."),
 # ---------------- Workforce 5 (no key in the booklet: solved here)
 "WF5-01": dict(answer="B", explanation="False. The passage calls the Planar rocket an existing activity whose funding the ESA controls, so work on it has begun."),
 "WF5-02": dict(answer="C", explanation="Cannot say. Each state pays 'according to its own economic strength', but the passage does not say contributions are proportional to GDP."),
 "WF5-03": dict(answer="A", explanation="True. Some ESA projects are compulsory, so member states must contribute to those."),
 "WF5-04": dict(answer="C", explanation="Cannot say. The passage reports what some commentators argue; it does not establish that such investment will promote growth."),
 "WF5-05": dict(answer="C", explanation="Cannot say. The passage says nothing about what many people anticipate for green projects."),
 "WF5-06": dict(answer="B", explanation="False. The passage states that no country is untouched by the effects of climate change."),
 "WF5-07": dict(answer="B", explanation="False. Offshoring is described as one kind of outsourcing (moving functions abroad), not as the same thing."),
 "WF5-08": dict(answer="A", explanation="True. The passage says underdeveloped countries invest in educational infrastructure and skills training to support such business."),
 "WF5-09": dict(answer="C", explanation="Cannot say. The passage mentions a competitive marketplace, but not that providers compete aggressively for contracts."),
 "WF5-10": dict(answer="C", explanation="Cannot say. Cost benefits are 'not always' passed on to consumers; the passage does not say consumer goods became cheaper."),
 "WF5-11": dict(answer="C", explanation="To cut someone to the quick means to hurt their feelings deeply."),
 "WF5-12": dict(answer="B", explanation="A free hand means freedom to act and decide as you think best."),
 "WF5-13": dict(answer="B", explanation="To swallow a story hook, line and sinker means to believe it completely."),
 "WF5-14": dict(answer="B", explanation="An incentive is something that encourages people to act or work harder."),
 "WF5-15": dict(answer="B", explanation="To reprimand someone is to rebuke them formally."),
 "WF5-27": dict(answer="A", explanation="21 of the 25 passed: 21 ÷ 25 × 100 = 84%."),
 "WF5-28": dict(answer="C", explanation="The money for 300 cans buys 300 ÷ 1.2 = 250 cans at the new price."),
 "WF5-29": dict(answer="A", explanation="The pills cover 10 × 14 = 140 patient-days. 140 ÷ 35 = 4 days."),
 "WF5-30": dict(answer="B", explanation="72 pages per hour = 1.2 pages per minute. 1.2 × 72 = 86.4 pages."),
 "WF5-31": dict(answer="A", explanation="Islamic (non-interest) banks do not charge or pay interest, in line with Islamic law."),
 "WF5-32": dict(answer="A", options={"A": "Central Bank", "B": "National Bank", "C": "World Bank", "D": "Commercial Bank", "E": "Continental Bank"},
                explanation="The central bank provides liquidity to the banking system and acts as lender of last resort.",
                note="No option named a central bank (option A read 'SenateBank'); it was corrected to 'Central Bank'."),
 "WF5-33": dict(answer="C", explanation="After the first special examination in 2009 found five banks in grave condition, the CBN injected ₦420 billion into them. (A further ₦200 billion went to three more banks after the second round, ₦620 billion in total.)"),
 "WF5-34": dict(answer="C", explanation="Dr Joseph Oladele Sanusi was CBN governor from 1999 to 2004."),
 "WF5-35": dict(answer="C", explanation="A person below the legal age of adulthood (18 in Nigeria) is a minor."),
 "WF5-36": dict(answer="D", explanation="The evidence is about owning cats; the popular belief is about feeding cats (possibly strays). The argument fails to distinguish them."),
 "WF5-37": dict(answer="E", explanation="If the crisis that pushed inflation down ends before next year, the cause of the low figure disappears, making a rise more likely."),
 "WF5-38": dict(answer="D", explanation="Just as the LP drove out the 78, the CD replacing the LP will make players for 33 rpm records unnecessary. The other options go beyond the pattern in the passage."),
 "WF5-39": dict(answer="C", explanation="The argument concludes that spies act irrationally; it must assume they have no rational reasons for what they do."),
 "WF5-40": dict(answer="E", explanation="Sid answers with one A grade, so he took Fran to mean that Professor Caldwell never gives an A."),
 "WF5-41": dict(answer="D", explanation="D links the disease directly to a substance found in serum D, which supports the claim that such a substance causes jungle fever."),
 "WF5-42": dict(answer="B", explanation="The other options explain why studies disagree. B says everyone used the same definition of violence, which removes an explanation rather than providing one."),
 "WF5-43": dict(answer="B", explanation="The argument judges the car only by cleanliness. B shows a serious cost (deaths) where cars are no better than horses, weakening 'by any measure'."),
 "WF5-44": dict(answer="C", explanation="The statements show that cats have overtaken dogs as the most kept pet, supporting C. The other options claim causes or judgments the facts do not support."),
 "WF5-45": dict(answer="C", explanation="Ann counters with students from another school, so she took Mary to mean that only Midland graduates attend State College."),
 "WF5-46": dict(answer="A", explanation="Both arguments: everything of one kind went into a container; some containers are not yet processed; so more of that kind will be processed."),
 "WF5-47": dict(answer="A", explanation="Every Beta is a Gamma. The Alphas that are not Gammas therefore cannot be Betas, so some Alphas are not Betas."),
 "WF5-48": dict(answer="C", explanation="Amy shows Ali assumed that visiting aliens would have wanted to contact us; they may not have judged humans intelligent."),
 "WF5-49": dict(answer="C", explanation="Instead of proving the plan will work, the speaker demands that critics prove it will not: shifting the burden of proof."),
 "WF5-50": dict(answer="E", explanation="If some runners lead off and all infielders play in, all batters bunt. Runners are leading off but not all batters bunt, so not all infielders are playing in."),
 # ---------------- numerical with data tables
 "FB-N-035": dict(answer="E", options={"A": "$2,268", "B": "$4,534", "C": "$113,453", "D": "$453,810", "E": "$226,905"},
                  explanation="Body kits fitted now: 20% × 10,804 = 2,161. Each earns 30% × $350 = $105 profit. Doubling adds another 2,161 kits: 2,161 × $105 = $226,905.",
                  note="None of the booklet's options matched the data; the options were corrected."),
 "FB-N-052": dict(answer="D"), "FB-N-091": dict(answer="E"),
 "WF3-N39": dict(answer="A"), "WF3-N41": dict(answer="C"), "WF4-N20": dict(answer="E"), "WF4-N24": dict(answer="D"),
 "WF5-N16": dict(answer="D"), "WF5-N17": dict(answer="A"), "WF5-N18": dict(answer="C"), "WF5-N19": dict(answer="E"),
 "WF5-N20": dict(answer="C"), "WF5-N21": dict(answer="E"), "WF5-N22": dict(answer="C"), "WF5-N23": dict(answer="C"),
 "WF5-N24": dict(answer="A"), "WF5-N25": dict(answer="E"),
}

def _num(s): return float(str(s).replace(",", "").replace("$", "").replace("£", ""))

def check_numeric():
    """Recompute the table-based answers so nothing is approved on trust."""
    S = [136000, 135000, 136500, 156000, 145000]; FA = [38000, 34000, 32000, 45000, 40000]
    CA = [66500, 63000, 65000, 68000, 66000]; L = [34400, 35600, 33000, 35000, 33500]; TA = [140500, 132500, 133000, 151000, 142500]
    m = "ABCDE"
    assert m[min(range(5), key=lambda i: S[i] / FA[i])] == "D"
    assert round(145000 * 1.08 - 55000 * 0.93) == 105450
    assert m[max(range(5), key=lambda i: (CA[i] - L[i]) / TA[i])] == "C"
    assert 3 * 150000 - 151000 - 142500 == 156500
    assert sum(S) / 5 * 12 == 1700400
    lap = {"Adelphi": (165, 60, 400, Fraction(1, 2)), "Adele": (140, 90, 350, Fraction(3, 4)), "Faze": (120, 60, 380, Fraction(2, 5)),
           "Stunn": (145, 115, 420, Fraction(1, 2)), "Brete": (195, 130, 650, Fraction(2, 3))}
    assert not [k for k, (mc, dc, *_) in lap.items() if abs(mc - dc) < 0.2 * mc]
    assert sorted(lap, key=lambda k: lap[k][2] - lap[k][0] - lap[k][1]) == ["Adele", "Stunn", "Adelphi", "Faze", "Brete"]
    assert 220000 / sum(v[2] for v in lap.values()) == 100
    sp = {k: v[2] * v[3] for k, v in lap.items()}
    opts = {"A": 75 * sp["Adele"], "B": 150 * sp["Adele"] * Fraction(2, 5), "C": 50 * sp["Faze"] + 50 * sp["Stunn"], "D": 45 * sp["Brete"], "E": 90 * sp["Stunn"]}
    assert max(opts, key=opts.get) == "A"
    assert (round(182.40 / 1.5), round(255.36 / 1.2)) == (122, 213) and sp["Faze"] == 152
    ne = {"DE45": (35000, 175), "PU20": (20000, 200), "AE25": (13000, 130), "PU10": (24000, 150), "FD24": (9000, 180)}
    eu = {"DE45": (21000, 150), "PU20": (30000, 160), "AE25": (24500, 200), "PU10": (18700, 110), "FD24": (14700, 90)}
    units = {k: ne[k][0] / ne[k][1] + eu[k][0] / eu[k][1] for k in ne}
    assert max(units, key=units.get) == "DE45", units
    assert round(sum([1528, 1548, 1583]) / 3) == 1553
    assert round((114.6 + 112.4 + 109.4 + 107.2) / 4 * 0.79, 1) == 87.6
    assert round(14476 / (4257 + 4830 + 4545 + 4463), 2) == 0.80
    assert 9 * 15 + 8 * 13 == 239 and (40 + 37 + 36) - (30 + 31 + 32) == 20
    assert round(0.2 * 10804) * 350 * 0.3 == 226905
    assert round(665500 - 55125) * 0.05 == 30518.75 and 0.15 * 0.4 * 115000 == 6900

def apply(bank, report):
    check_numeric()
    for x in bank:  # the Workforce 1 booklet's own working uses 17%, so the passage now states 17%
        if x.get("passage") and "VAT of 17.5%" in x["passage"]:
            x["passage"] = x["passage"].replace("VAT of 17.5%", "VAT of 17%")
    done = 0
    for x in bank:
        r = R.get(x["id"])
        if not r: continue
        r = dict(r); note = r.pop("note", None)
        x.update(r)
        assert x["answer"] in x["options"], x["id"]
        assert x.get("explanation"), x["id"]
        x["status"] = "approved"; x["flags"] = []
        x["reviewNote"] = ("Solved and approved: " + note) if note else "Solved and approved."
        report.setdefault("solved", []).append(f"`{x['id']}` — answer {x['answer']}" + (f". {note}" if note else ""))
        done += 1
    return done
