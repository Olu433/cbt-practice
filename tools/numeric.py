"""Data tables transcribed from the chart/table images in the PDFs, and the numerical questions that use them.

Each question's answer was recomputed from the transcribed data (see VERIFY). Where the booklet's key disagrees with
the data, or the booklet gives no usable key, the question goes to the review queue with a note.
Values marked 'read from chart' were read off bar/line charts and are approximate, as in the original.
"""
T = lambda title, columns, rows, note=None: {"title": title, "columns": columns, "rows": rows, "note": note}
CHART = "Values read from the original chart."

EX = {
 # ---------------- First Bank
 "students": T("Students admitted by faculty", ["Faculty", "2003", "2004", "2005"], [
    ["Arts", 212, 208, 187], ["Business", 315, 342, 360], ["Computing", 219, 232, 199], ["Law", 74, 74, 73],
    ["Medicine", 55, 57, 67], ["Science", 214, 220, 232], ["Engineering", 106, 98, 102], ["Total (whole university)", 3198, 3235, 3225]],
    "The total row is for the whole university, as printed in the source."),
 "sci_pie": T("Science students (non-US), 2004 — share of foreign students", ["Nationality", "%"], [
    ["Canadian", 22], ["Chinese", 22], ["Mexican", 20], ["British", 14], ["Brazilian", 10], ["Polish", 6], ["Japanese", 6]]),
 "moto": T("Motorcycle sales (Model TT950)", ["Country", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Total"], [
    ["Germany", 34, 47, 45, 54, 56, 60, 296], ["UK", 40, 44, 36, 47, 47, 46, 260], ["France", 37, 32, 32, 32, 34, 33, 200],
    ["Belgium", 14, 14, 14, 16, 17, 14, 89], ["Spain", 29, 29, 28, 31, 29, 31, 177], ["Italy", 22, 24, 24, 26, 25, 23, 144],
    ["Total", 176, 190, 179, 206, 208, 207, 1166]]),
 "warranty": T("Warranty claims — reason for claim (% of each model's claims)", ["Model (total claims)", "Engine", "Transmission", "Bodywork", "Electrical"], [
    ["LandRanger (512)", "30%", "30%", "20%", "20%"], ["FreeRanger (1,004)", "25%", "35%", "10%", "30%"],
    ["SportRanger (1,762)", "20%", "25%", "20%", "35%"], ["Industry average", "35%", "25%", "15%", "25%"]], CHART),
 "wine": T("WineBrokers.com sales — cases sold and price per case", ["Year", "Rosé (cases)", "Red (cases)", "White (cases)", "Rosé $/case", "Red $/case", "White $/case"], [
    ["2002", 260, 380, 360, 112, 138, 115], ["2003", 280, 370, 320, 121, 148, 125],
    ["2004", 280, 380, 360, 122, 148, 135], ["2005", 280, 340, 370, 122, 151, 145]], "Cases " + CHART.lower()),
 "med": T("North West Medical School graduates 2005 — chosen specialisation", ["Specialisation", "%"], [
    ["Family practice", 48], ["Sports medicine", 15], ["Paediatrics", 13], ["Emergency medicine", 11], ["Immunology", 9], ["Geriatric medicine", 4]],
    "Total graduates: 119 (the figure used in the booklet's worked answers)."),
 "ace": T("Ace Marketing — spend by client ($)", ["Client", "Marketing", "Personnel"], [
    ["Aardvark Cellular", "21,340", "22,749"], ["Blue Arrow", "11,222", "10,437"], ["Cresent Moon", "6,543", "5,503"],
    ["L-Tech", "980", "782"], ["Connect Seven", "1,342", "1,143"]]),
 "ace_pie": T("Marketing promotion for Aardvark Cellular Inc. (% of marketing spend)", ["Item", "%"], [
    ["Brochures", 22], ["Telesales", 22], ["Adverts", 20], ["Flyers", 14], ["Misc.", 10], ["Website", 6], ["Gifts", 6]]),
 "sleazy": T("SleazyJet passengers from New York (thousands)", ["Quarter", "London", "Paris", "Rome", "Berlin"], [
    ["Q1 2004", 16, 8, 13, 5], ["Q2 2004", 18, 10, 12, 6], ["Q3 2004", 16, 8, 10, 5], ["Q4 2004", 11, 14, 13, 8],
    ["Q1 2005", 18, 16, 15, 7], ["Q2 2005", 20, 10, 13, 8], ["Q3 2005", 14, 18, 17, 9], ["Q4 2005", 10, 14, 20, 7]],
    "Rounded to the nearest thousand. " + CHART),
 "addspec": T("Additional equipment specified by customers (% of each model's buyers)", ["Model (units sold)", "Air conditioning", "Cruise control", "Body kit", "Alloy wheels"], [
    ["LandRanger (4,278)", "80%", "60%", "10%", "40%"], ["FreeRanger (10,804)", "70%", "50%", "20%", "60%"], ["SportRanger (7,762)", "87%", "30%", "60%", "70%"],
    ["Price per item", "$375", "$220", "$350", "$210"], ["Profit margin", "40%", "40%", "30%", "50%"]], CHART),
 "agri": T("Agricultural imports, South Cerney — tons imported", ["Month", "Rice", "Wheat", "Potatoes"], [
    ["Jan", 26, 40, 34], ["Feb", 27, 37, 33], ["Mar", 27, 36, 33], ["Apr", 30, 29, 25], ["May", 31, 34, 27],
    ["Average cost per ton (5 months)", "$75", "$156", "$120"]], CHART),
 "calls": T("Calls completed in the month", ["Agent", "Maltman inbound", "Maltman outbound", "Healey inbound", "Healey outbound"], [
    ["Mandi", 275, 542, 112, 188], ["Kai", 180, 419, 11, 324], ["Spencer", 201, 205, 56, 521], ["Charlotte", 45, 368, 78, 98],
    ["Rose", 166, 532, 21, 243], ["Total", 867, 2066, 278, 1374]]),
 "switch": T("Switch sales", ["Switch", "Jan units", "Jan value ($)", "Feb units", "Feb value ($)", "Mar units", "Mar value ($)"], [
    ["ZXC43", 32, 480, 40, 600, 48, 720], ["ZXC53", 45, 585, 45, 585, 45, 585], ["ZXC63", 12, 240, 14, 280, 18, 340]]),
 "region": T("Product sales by region (% of each region's units)", ["Region (units sold)", "MXP21", "MXP34", "MXP45", "MXP66"], [
    ["Eastern (1,268)", "23%", "59%", "8%", "10%"], ["Western (2,814)", "30%", "30%", "16%", "24%"], ["Central (2,732)", "42%", "32%", "10%", "16%"],
    ["Price", "$37.50", "$22.00", "$35.00", "$21.00"], ["Margin", "45%", "40%", "35%", "50%"]], "Percentages rounded to the nearest whole number."),
 "meat": T("Home Farm direct meat sales (kg)", ["Month", "Beef", "Pork", "Lamb"], [
    ["Jan", 400, 300, 260], ["Feb", 330, 370, 320], ["Mar", 330, 360, 300], ["Apr", 340, 290, 300], ["May", 270, 340, 340],
    ["Average price per kg", "$4.20", "$3.56", "$3.75"]], CHART),
 "suv": T("SUV production (thousands of vehicles)", ["Quarter", "LandRanger", "FreeRanger", "SportRanger"], [
    ["Q1 2004", 12, 8, 9], ["Q2 2004", 14, 10, 12], ["Q3 2004", 13, 12, 10.5], ["Q4 2004", 11, 14, 13],
    ["Q1 2005", 10, 16, 14.5], ["Q2 2005", 9, 16, 17], ["Q3 2005", 8, 18, 19], ["Q4 2005", 6, 17, 20]], CHART),
 "music": T("Favourite style of music — number of respondents", ["Style", "Age 15–20", "Age 21–30", "Age 31+"], [
    ["Classical", 6, 4, 17], ["Pop", 7, 5, 5], ["Rock", 6, 12, 14], ["Jazz", 1, 4, 11], ["Blues", 2, 3, 15],
    ["Hip-Hop", 9, 3, 4], ["Ambient", 2, 2, 2], ["Total", 33, 33, 68]]),
 "faculty_pie": T("Students by faculty (% of all students)", ["Faculty", "%"], [
    ["Arts", 23], ["Computing", 22], ["Science", 21], ["Business", 14], ["Engineering", 9], ["Law", 6], ["Medicine", 5]]),
 "arts_pie": T("Arts students (non-US) — number of students", ["Origin", "Students"], [
    ["South American", 79], ["European", 21], ["Asian", 6], ["Australian", 4], ["African", 2]], "There are 1,049 students in the Arts faculty."),
 "nano": T("Nanotechnology papers published", ["Year", "Harvard", "Princeton", "Yale", "Duke", "Stanford"], [
    ["2000", 30, 20, 10, 10, 44], ["2001", 37, 30, 42, 33, 44], ["2002", 33, 42, 65, 49, 50],
    ["2003", 50, 33, 44, 26, 30], ["2004", 75, 55, 46, 46, 31], ["2005", 80, 66, 64, 33, 36]], CHART),
 "steel": T("Steel imports, January to June (thousands of tons)", ["Month", "Coil", "Sheet", "Scrap"], [
    ["Jan", 30, 40, 32], ["Feb", 31, 37, 34], ["Mar", 32, 36, 31], ["Apr", 34, 36, 30], ["May", 36, 34, 32], ["Jun", 38, 34, 31],
    ["Average cost per ton (6 months)", "$320", "$256", "$175"]], CHART),
 # ---------------- Workforce
 "stores": T("Western Region — units sold by store", ["Store", "Sales staff", "Wk 1 actual", "Wk 1 target", "Wk 2 actual", "Wk 2 target", "Wk 3 actual", "Wk 3 target"], [
    ["Redcliff", 8, 20, 15, 20, 25, 35, 35], ["Ather", 9, 30, 20, 40, 25, 40, 35], ["Wilkington", 5, 25, 20, 18, 25, 24, 30],
    ["Trew", 8, 15, 10, 14, 15, 12, 15], ["Tunston", 6, 5, 10, 6, 15, 9, 15]]),
 "demog": T("Total product sales by country", ["Country", "Q1 units", "Q2 units", "Q3 units", "Q4 units", "Annual target (units)", "Product sales target (€)"], [
    ["Greece", "26,000", "30,000", "31,300", "21,000", "110,000", "250,000"], ["Portugal", "28,000", "33,200", "22,600", "20,400", "105,000", "240,000"],
    ["Austria", "20,000", "28,300", "22,500", "35,000", "105,000", "240,000"], ["Ireland", "19,900", "25,000", "27,200", "30,300", "105,000", "260,000"],
    ["Croatia", "21,500", "29,400", "25,800", "28,500", "110,000", "230,000"]]),
 "products": T("Sales (£ millions)", ["Product", "US Jan–Jun", "US Jul–Dec", "Annual US target", "EU Jan–Jun", "EU Jul–Dec", "Annual EU target", "Worldwide (Jan–Dec)"], [
    ["Product A", 54.5, 50.5, 110, 90.5, 91.4, 180, 320], ["Product B", 61.1, 59.2, 120, 72.2, 77.8, 160, 300],
    ["Product C", 60.5, 58, 120, 88, 92.2, 180, 330], ["Product D", 76.5, 74.1, 150, 105.3, 98.2, 200, 380],
    ["Product E", 72.7, 78.2, 150, 89.2, 94.8, 190, 350]],
    "US annual sales tax: 24% on the first £130 million of sales, 0% thereafter. EU annual sales tax: 22% on all sales."),
 "regions": T("Total sales (£ millions)", ["Region", "Previous year", "Current year", "Next year's projection"], [
    ["Northern", 310, 310, 320], ["Southern", 170, 160, 165], ["Eastern", 290, 300, 275], ["Western", 255, 280, 270], ["Central", 110, 90, 125]]),
 "income": T("Consolidated income statements (£ millions)", ["", "Competitor A", "Competitor B", "Competitor C"], [
    ["Revenue", 580, 632, 600], ["Gross profit", 128, 148, 147], ["Operational profit", 108, 128, 131], ["Profit before tax", 90, 112, 117],
    ["Corporation tax", -27, -33.6, -35.1], ["Profit after tax", 63, 78.4, 81.9]], "Corporation tax = 30%."),
 "earnings": T("Company results", ["", "2006", "2007", "2008", "2009", "2010"], [
    ["Adjusted earnings (£m)", 1.02, 1.05, 0.95, 0.98, 1.11], ["Cash flow (£m)", 1.32, 1.42, 1.34, 1.25, 1.53],
    ["Attributable profit (£m)", 1.95, 2.11, 1.93, 1.88, 2.23], ["Average profit per 500 units", "£250", "£325", "£175", "£200", "£300"],
    ["Average sales price per unit", "£4.50", "£4.65", "£4.30", "£4.15", "£4.60"]]),
 "stores_nonEU": T("Non-European stores", ["Product", "Stores selling it", "Current month's sales ($)", "Price per unit ($)"], [
    ["DE45*", 14, "35,000", 175], ["PU20*", 9, "20,000", 200], ["AE25", 6, "13,000", 130], ["PU10**", 5, "24,000", 150], ["FD24**", 7, "9,000", 180]],
    "* Promotional offer: 3 for the price of 2. ** Promotional offer: 4 for the price of 3."),
 "stores_EU": T("European stores", ["Product", "Stores selling it", "Current month's sales (€)", "Price per unit (€)"], [
    ["DE45", 26, "21,000", 150], ["PU20", 19, "30,000", 160], ["AE25", 11, "24,500", 200], ["PU10", 9, "18,700", 110], ["FD24", 13, "14,700", 90]]),
 "employees": T("Number of employees — parent company's 5 subsidiaries", ["", "2005", "2006", "2007", "2008", "2009"], [
    ["Subsidiary 1", "1,538", "1,584", "1,573", "1,585", "1,614"], ["Subsidiary 2", "1,107", "1,084", "1,060", "1,068", "962"],
    ["Subsidiary 3", "1,340", "1,384", "1,393", "1,398", "1,412"], ["Subsidiary 4", "1,505", "1,495", "1,528", "1,548", "1,583"],
    ["Subsidiary 5", "1,010", "980", "946", "997", "1,029"], ["Parent company: % working part-time", "12.0", "8.1", "8.0", "5.4", "5.0"]],
    "The parent company's entire workforce is made up of the employees of its five subsidiaries."),
 "balance": T("Balance sheet (£ millions)", ["", "2009", "2008", "2007"], [
    ["Liquid assets", "10,214", "11,300", "10,735"], ["Loans made", "24,600", "23,130", "21,974"], ["Derivatives", 512, 540, 513],
    ["Fixed assets", 614, 570, 542], ["Total assets", "35,940", "35,540", "33,763"],
    ["Reserve liabilities", 111.6, 124.0, 132], ["Borrowings", "1,389.6", "1,544.0", "1,650"], ["Share liabilities", "1,958.0", "1,628.0", "1,780"],
    ["Other liabilities", 41.8, 35.0, 38], ["Total liabilities", "3,501.0", "3,331.0", "3,600"]]),
 "gills": T("UK operations of Gills & Tines Ltd, full year to 31 December (£ millions)", ["", "2009", "2008", "2007", "2006"], [
    ["Net interest", 325.2, 309.5, 319.7, 313.8], ["Other income", 64.2, 51.8, 52, 51.7], ["Fair value gains", 18.0, 39.9, 29.7, 31.1],
    ["Admin costs", 277.8, 231, 285.9, 283.5], ["Loan impairment costs", 15.0, 57.8, 6.1, 5.9], ["Profit before tax", 114.6, 112.4, 109.4, 107.2]]),
 "expenses": T("Expenses by department (£)", ["Department", "Staff", "Q1", "Q2", "Q3", "Q4", "Annual expense budget"], [
    ["HR", 3, "1,053", "1,680", "1,305", "1,346", "6,500"], ["Marketing", 6, "4,790", "3,706", "3,652", "4,309", "16,000"],
    ["Sales", 12, "6,825", "6,021", "5,091", "5,245", "22,500"], ["IT", 5, "1,160", "1,042", "938", "956", "4,500"],
    ["Finance", 7, "4,257", "4,830", "4,545", "4,463", "20,000"], ["R&D", 4, "1,169", "1,009", "1,755", "1,821", "6,000"]]),
 "monthly": T("Monthly figures (£)", ["", "Jan", "Feb", "Mar", "Apr", "May"], [
    ["Total sales", "136,000", "135,000", "136,500", "156,000", "145,000"], ["Operating expenses", "61,000", "63,000", "65,000", "50,000", "55,000"],
    ["Income", "75,000", "72,000", "71,500", "106,000", "90,000"], ["Current assets", "66,500", "63,000", "65,000", "68,000", "66,000"],
    ["Property assets", "36,000", "35,500", "36,000", "38,000", "36,500"], ["Fixed assets", "38,000", "34,000", "32,000", "45,000", "40,000"],
    ["Total assets", "140,500", "132,500", "133,000", "151,000", "142,500"], ["Liabilities", "34,400", "35,600", "33,000", "35,000", "33,500"]],
    "Working capital to total assets ratio = (current assets − liabilities) ÷ total assets."),
 "laptops": T("Laptop costs and prices", ["Model", "Manufacturing cost (£)", "Design cost (£)", "UK price (£)", "Sale price as fraction of normal UK price"], [
    ["Adelphi", 165, 60, 400, "1/2"], ["Adele", 140, 90, 350, "3/4"], ["Faze", 120, 60, 380, "2/5"], ["Stunn", 145, 115, 420, "1/2"], ["Brete", 195, 130, 650, "2/3"]]),
}

INTRO = {
 "students": "The table shows the number of students admitted to North West University over a three-year period. The pie chart shows the relative percentages of foreign students admitted to the faculty of science in 2004. All percentages are rounded to the nearest whole number.",
 "moto": "The table shows unit sales of the TT950 motorcycle in six European countries over six months. The motorcycles are imported into each country by a main dealer.",
 "warranty": "The table shows the total number of warranty claims for three types of sports utility vehicle, the reason for each claim as a percentage, and the industry average for this type of vehicle.",
 "wine": "The table shows the annual sales of WineBrokers.com, a small online wine merchant.",
 "med": "The table shows the specialisations chosen by the 2005 graduates of North West Medical School.",
 "ace": "The tables show the amount spent by Ace Marketing Consultancy to promote its clients. 'Marketing' spend does not include the time of Ace employees, which is billed separately as 'Personnel'.",
 "sleazy": "The table shows the number of passengers flying from New York to four European capitals with the low-cost airline SleazyJet.",
 "addspec": "The table shows total sales for three models of SUV and the percentage of customers who specified additional equipment when buying from the dealer network.",
 "agri": "The table shows agricultural imports for the island of South Cerney over five months.",
 "calls": "The table shows calls completed by call-centre agents in a month for two clients. Maltman is charged $1.20 per inbound call and $1.40 per outbound call; Healey is charged 20% more. Outbound calls take an average of 12 minutes, inbound calls 8 minutes.",
 "switch": "The table shows the sales of three types of switch over three months.",
 "region": "The table shows the number of products sold by region, and the price and margin on each product.",
 "meat": "The table shows the sales of meat from Home Farm to the restaurants it supplies directly.",
 "suv": "The table shows production figures for three models of sports utility vehicle over two years.",
 "music": "The table shows the number of people who answered a survey about their favourite style of music.",
 "faculty": "The first table shows the percentage of students in each faculty at North West University; the second shows the number of non-US students in the Arts faculty. Percentages are rounded to the nearest whole number. There are 1,049 students in the Arts faculty.",
 "nano": "The table shows the number of nanotechnology papers published by leading US universities over six years.",
 "steel": "The table shows imports of three types of steel over six months.",
}

# (exhibit keys, intro key) by First Bank question number
def fb_group(n):
    for lo, hi, ex, intro in [
        (1, 5, ["students", "sci_pie"], "students"), (6, 11, ["moto"], "moto"), (12, 15, ["warranty"], "warranty"), (16, 20, ["wine"], "wine"),
        (21, 25, ["med"], "med"), (26, 30, ["ace", "ace_pie"], "ace"), (31, 34, ["sleazy"], "sleazy"), (35, 39, ["addspec"], "addspec"),
        (40, 44, ["agri"], "agri"), (45, 50, ["calls"], "calls"), (51, 57, ["switch"], "switch"), (58, 62, ["region"], "region"),
        (63, 67, ["students", "sci_pie"], "students"), (68, 71, ["meat"], "meat"), (72, 75, ["suv"], "suv"), (76, 79, ["music"], "music"),
        (80, 84, ["faculty_pie", "arts_pie"], "faculty"), (85, 89, ["nano"], "nano"), (90, 94, ["steel"], "steel"), (95, 100, ["moto"], "moto")]:
        if lo <= n <= hi: return ex, INTRO[intro]

# Answers recomputed from the tables. Value: (letter, working). Working replaces the booklet explanation when given.
FB_VERIFY = {
 1: ("B", None), 2: ("C", "Engineering and Science in 2003 and 2004: 106 + 98 + 214 + 220 = 638."), 3: ("E", None), 4: ("D", None), 5: ("B", None), 6: ("D", None), 7: ("A", None),
 8: ("D", "Germany was the biggest importer in May with 56 units out of a monthly total of 208: 56 ÷ 208 × 100 ≈ 27%."),
 9: ("C", "Month-on-month changes in the total row: Feb +14, Mar −11, Apr +27, May +2, Jun −1. April shows the biggest increase."),
 10: ("C", None), 11: ("C", None), 12: ("B", None), 13: ("B", None), 14: ("A", None),
 15: ("C", "30% of the 512 LandRanger claims were for transmission problems: 0.30 × 512 ≈ 153."),
 16: ("E", None), 17: ("B", None), 18: ("A", None), 19: ("C", None), 20: ("D", None),
 21: ("A", "15% of 119 ≈ 18 graduates chose sports medicine. In a 2:1 ratio that is 12 male and 6 female."),
 22: ("D", None), 23: ("D", "Sports medicine 15%, emergency medicine 11%, family practice 48% — about 15 : 11 : 48 ≈ 3 : 2 : 10."),
 24: ("C", None), 25: ("B", None), 26: ("C", None), 27: ("D", None), 28: ("B", None), 29: ("A", None), 30: ("D", None),
 31: ("C", None), 32: ("E", None), 33: ("B", None), 34: ("A", None),
 35: ("?", "Body kits fitted: 20% of 10,804 = 2,161. Revenue 2,161 × $350 = $756,350; profit at 30% = $226,905. Doubling the number fitted adds about $226,900, which matches none of the options."),
 36: ("B", None), 37: ("A", "60% of 7,762 = 4,657 body kits × $350 = $1.63 million revenue; 30% margin = $0.49 million."), 38: ("D", None), 39: ("E", None),
 40: ("E", None), 41: ("B", None), 42: ("D", None), 43: ("A", None), 44: ("B", None),
 45: ("C", None), 46: ("D", None), 47: ("A", None), 48: ("E", None), 49: ("D", None), 50: ("C", None),
 51: ("B", "The ZXC43 price falls from $15 to $12, and sales double from March's 48 to 96 units: 96 × $12 = $1,152."),
 52: ("D", "ZXC43: 9 × $15 = $135. ZXC53: 8 × $13 = $104. Total $239."),
 53: ("C", None), 54: ("A", None), 55: ("C", "ZXC63 revenue: $240 + $280 + $340 = $860."),
 56: ("E", None), 57: ("B", None), 58: ("C", None), 59: ("E", None), 60: ("B", None), 61: ("D", None), 62: ("A", None),
 63: ("D", "666 science students over three years; 45% female: 0.45 × 666 = 299.7 ≈ 300."), 64: ("D", None), 65: ("A", None), 66: ("D", None), 67: ("C", None),
 68: ("C", "Lamb 1,520 kg × $3.75 = $5,700; beef 1,670 kg × $4.20 = $7,014; pork 1,660 kg × $3.56 = $5,909.60. Pork is 5,909.60 ÷ 18,623.60 ≈ 31.7%."),
 69: ("E", None), 70: ("B", None), 71: ("B", None), 72: ("E", None), 73: ("A", None), 74: ("B", None), 75: ("C", None),
 76: ("C", None), 77: ("E", None), 78: ("A", None), 79: ("B", "Under 31 means the 15–20 and 21–30 groups: Blues 2 + 3 = 5 out of 33 + 33 = 66, so 5 ÷ 66 ≈ 7.6%, closest option 7.5%."),
 80: ("E", "Total students = 1,049 ÷ 0.23 ≈ 4,560. Medicine is 5%: 228 students. 34 ÷ 228 ≈ 14.9%, so 15%."),
 81: ("D", "Total students ≈ 4,560 (1,049 Arts students are 23%). Science is 21%: 0.21 × 4,560 ≈ 958. 6% of 958 ≈ 57."),
 82: ("B", "1,049 Arts students are 23% of the total: 1,049 ÷ 0.23 ≈ 4,560."), 83: ("B", None), 84: ("D", None),
 85: ("C", "Totals 2000–2005: Harvard 305, Yale 271, Princeton 246, Stanford 235, Duke 197. Yale is second."),
 86: ("C", "Princeton published more than Harvard only in 2002 (42 against 33)."), 87: ("A", "Duke and Yale both published 10 papers in 2000."),
 88: ("C", "Stanford's highest year was 2002, with 50 papers."), 89: ("D", "Yale published 65 papers in 2002."),
 90: ("A", "Sheet Jan–Mar: 40 + 37 + 36 = 113. Coil: 30 + 31 + 32 = 93. 113 : 93 ≈ 11 : 9."),
 91: ("E", "Sheet Jan–Mar: 40 + 37 + 36 = 113. Coil: 30 + 31 + 32 = 93. Difference 113 − 93 = 20 thousand tons."),
 92: ("D", "Scrap 190, coil 201, sheet 217 thousand tons. 190 ÷ 608 ≈ 31.2%."), 93: ("C", None),
 94: ("B", "Monthly totals: Jan 102, Feb 102, Mar 99, Apr 100, May 102, Jun 103. The largest fall is in March."),
 95: ("E", None), 96: ("C", None), 97: ("C", None), 98: ("A", None), 99: ("C", None), 100: ("D", None),
}
FB_OPTIONS = {}

WF_EX = {1: {range(36, 41): (["stores"], None), range(41, 46): (["demog"], None), range(46, 51): (["products"], None)},
         2: {range(36, 41): (["regions"], None), range(41, 46): (["income"], None), range(46, 51): (["earnings"], None)},
         3: {range(36, 41): (["stores_nonEU", "stores_EU"], None), range(41, 46): (["employees"], None), range(46, 51): (["balance"], None)},
         4: {range(16, 21): (["gills"], None), range(21, 26): (["expenses"], None)},
         5: {range(16, 21): (["monthly"], None), range(21, 26): (["laptops"], None)}}

WF_VERIFY = {
 (1, 36): ("E", "Week 1: actual 95 against target 75 (20 over). Week 3: actual 120 against target 130 (10 under)."),
 (1, 37): ("C", None), (1, 38): ("B", None), (1, 39): ("E", None), (1, 40): ("A", None), (1, 41): ("D", None), (1, 42): ("C", None),
 (1, 43): ("B", None), (1, 44): ("E", "Sales value 105,800 × 3.5 = 370,300. Tax: 22% of 200,000 = 44,000, plus 20% of 170,300 = 34,060. Total 78,060 — closest option 78,000."),
 (1, 45): ("D", None), (1, 46): ("A", None), (1, 47): ("C", None), (1, 48): ("D", None), (1, 49): ("C", None), (1, 50): ("B", None),
 (2, 36): ("A", "Only the Northern region held its sales level (310 then 310) and is projected to rise (320)."),
 (2, 37): ("E", "Current year: highest Northern 310, lowest Central 90. 310 − 90 = £220 million."),
 (2, 38): ("C", "Northern 320 × ¾ = 240; Southern 165 × ⅘ = 132; Eastern 275 × ⅘ = 220; Western 270 × ¾ = 202.5; Central 125. Total £919.5 million."),
 (2, 39): ("D", None), (2, 40): ("A", "Combined current + next year: Central 215, Southern 325, Western 550, Eastern 575, Northern 630."),
 (2, 41): ("C", None), (2, 42): ("B", None), (2, 43): ("E", None), (2, 44): ("A", None), (2, 45): ("A", None),
 (2, 46): ("D", None), (2, 47): ("D", None), (2, 48): ("B", None), (2, 49): ("C", None), (2, 50): ("E", None),
 (3, 36): ("C", None), (3, 37): ("B", None), (3, 38): ("D", None),
 (3, 39): ("A", "Units sold = sales ÷ price. Non-European: DE45 200, PU20 100, AE25 100, PU10 160, FD24 50. European: DE45 140, PU20 187.5, AE25 122.5, PU10 170, FD24 163. Combined: DE45 340 is the highest."),
 (3, 40): ("C", None), (3, 41): ("C", "Subsidiary 4, 2007–2009: (1,528 + 1,548 + 1,583) ÷ 3 = 1,553."), (3, 42): ("A", None),
 (3, 43): ("B", None), (3, 44): ("D", None), (3, 45): ("E", None), (3, 46): ("A", None), (3, 47): ("D", None),
 (3, 48): ("B", None), (3, 49): ("B", None), (3, 50): ("D", None),
 (4, 16): ("C", None), (4, 17): ("B", None), (4, 18): ("A", None), (4, 19): ("C", None),
 (4, 20): ("E", "Average profit before tax 2006–2009 = (114.6 + 112.4 + 109.4 + 107.2) ÷ 4 = 110.9. After 21% tax: 110.9 × 0.79 ≈ £87.6 million."),
 (4, 21): ("E", None), (4, 22): ("D", None), (4, 23): ("E", None),
 (4, 24): ("D", "Finance spent 4,257 + 4,830 + 4,545 + 4,463 = £18,095. Receipts cover 14,476 ÷ 18,095 = 80%, so 20% has no receipts."),
 (4, 25): ("B", "Apply each department's Q3→Q4 change again: HR 1,346 × 1.031 = 1,388; Marketing 4,309 × 1.180 = 5,084; Sales 5,245 × 1.030 = 5,404; IT 956 × 1.019 = 974; Finance 4,463 × 0.982 = 4,383; R&D 1,821 × 1.038 = 1,890. Total ≈ £19,122, so £19,100."),
 # Workforce 5 has no key: these are suggestions only
 (5, 16): ("D?", "Asset turnover = sales ÷ fixed assets: Jan 3.58, Feb 3.97, Mar 4.27, Apr 3.47, May 3.63. April is lowest."),
 (5, 17): ("A?", "June sales 145,000 × 1.08 = 156,600; operating expenses 55,000 × 0.93 = 51,150. Income = £105,450."),
 (5, 18): ("C?", "(Current assets − liabilities) ÷ total assets: Jan 0.228, Feb 0.207, Mar 0.241, Apr 0.219, May 0.228. March is highest."),
 (5, 19): ("E?", "April–June total = 3 × 150,000 = 450,000. June = 450,000 − 151,000 − 142,500 = £156,500."),
 (5, 20): ("C?", "Average Jan–May = 708,500 ÷ 5 = 141,700. Twelve months × 141,700 = £1,700,400."),
 (5, 21): ("E?", "Manufacturing − design as % of manufacturing: Adelphi 64%, Adele 36%, Faze 50%, Stunn 20.7%, Brete 33%. None is under 20%."),
 (5, 22): ("C?", "Using the normal UK price: mark-up Adele 120, Stunn 160, Adelphi 175, Faze 200, Brete 325."),
 (5, 23): ("C?", "At normal UK prices one of each costs 400 + 350 + 380 + 420 + 650 = £2,200, so £220,000 means 100 of each. (At sale prices the answer is not a whole number.)"),
 (5, 24): ("A?", "Sale prices: Adele £262.50, Faze £152, Stunn £210, Brete £433.33. A = £19,688; B = 150 × £105 = £15,750; C = £7,600 + £10,500 = £18,100; D = £19,500; E = £18,900. A is highest."),
 (5, 25): ("E?", "UK sale price £380 × 2/5 = £152. US $182.40 ÷ 1.5 = £121.60. France €255.36 ÷ 1.2 = £212.80. Rounded: 152 : 122 : 213."),
}
WF_OPTIONS = {
 (1, 36): {"A": "10 over target (Week 1); 10 under target (Week 3)", "B": "10 over target (Week 1); 15 under target (Week 3)",
           "C": "15 over target (Week 1); 10 under target (Week 3)", "D": "15 over target (Week 1); 15 under target (Week 3)",
           "E": "20 over target (Week 1); 10 under target (Week 3)"},
 (2, 40): {"A": "Central, Southern, Western, Eastern, Northern", "B": "Central, Southern, Eastern, Western, Northern",
           "C": "Southern, Central, Western, Eastern, Northern", "D": "Central, Western, Southern, Eastern, Northern",
           "E": "Northern, Eastern, Western, Southern, Central"},
}
