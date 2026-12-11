import pdfplumber, pypdfium2 as pdfium, re, io, base64, json
from PIL import Image
FILES = {1: '0d904f84-Workforce_Ability_Questions_and_Answers_1.0', 2: '128abf67-Workforce_Ability_Answer_2.0', 3: 'a535a15d-Workforce_Ability_Answer_3.0'}
S = 2.5; out = []
for t, f in FILES.items():
    path = f'/mnt/user-data/uploads/{f}.pdf'; pdf = pdfplumber.open(path); doc = pdfium.PdfDocument(path)
    for i, pg in enumerate(pdf.pages):
        txt = pg.extract_text() or ''
        m = re.search(r'(?m)^Q(2\d|30)\b', txt)
        if not m or not pg.images: continue
        no = int(m.group(1))
        im = max(pg.images, key=lambda z: (z['x1'] - z['x0']) * (z['bottom'] - z['top']))
        rgb = doc[i].render(scale=S).to_pil().convert('RGB')
        crop = rgb.crop((int(im['x0'] * S), int(im['top'] * S), int(im['x1'] * S), int(im['bottom'] * S)))
        crop.save(f'abs/wf{t}_{no}_rgb.png')
        a = re.search(r'(?:correct|right)\s+(?:answer|option)\s+is\s*:?\s*([A-E])\b', txt, re.I)
        body = re.sub(r'\s+', ' ', txt.split(a.group(0))[1] if a else '').strip()
        body = re.split(r'\bQ\d{2}\b|Numerical|Page \d+', body)[0].strip()
        g = crop.convert('L')
        if g.width > 700: g = g.resize((700, round(g.height * 700 / g.width)), Image.LANCZOS)
        import numpy as np
        arr = np.asarray(g) < 128
        def longest(row):
            best = run = 0
            for v in row:
                run = run + 1 if v else 0; best = max(best, run)
            return best
        top = next(y for y in range(arr.shape[0]) if longest(arr[y]) > 60)  # first box edge: drops the stray caption strip above the figure
        g = g.crop((0, max(0, top - 6), g.width, g.height))
        g = g.quantize(16).convert('L').point(lambda v: 255 if v > 235 else v)  # keeps the hatching; white background stays white
        g = g.convert('P', palette=Image.ADAPTIVE, colors=16)
        g.save(f'abs/wf{t}_{no}.png'); buf = io.BytesIO(); g.save(buf, 'PNG', optimize=True)
        out.append(dict(test=t, no=no, answer=a.group(1).upper() if a else None, explanation=body,
                        image='data:image/png;base64,' + base64.b64encode(buf.getvalue()).decode()))
json.dump(out, open('abs/wf_abstract.json', 'w'))
print(len(out), [(o['test'], o['no']) for o in out if not o['answer'] or not o['explanation']], sum(len(o['image']) for o in out) // 1024, 'KB')
for o in out[:3] + out[10:12]: print(o['test'], o['no'], o['answer'], o['explanation'][:160])
