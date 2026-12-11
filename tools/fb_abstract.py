import json, io, base64, re, sys
import pypdfium2 as pdfium
from PIL import Image, ImageDraw
import pdfplumber
PL = pdfplumber.open(SRC) if False else None
SRC = sys.argv[1] if len(sys.argv) > 1 else '/mnt/user-data/uploads/71746275-FIRST-BANK-PAST-QUESTIONS-ANSWERS.pdf'
doc = pdfium.PdfDocument(SRC); S = 2.5
PL = pdfplumber.open(SRC)
pos = json.load(open('abs/fb_pos.json')); raw = json.load(open('abs/fb_abs.json'))
pages = {}
def page(p):
    if p not in pages:
        im = doc[p - 1].render(scale=S).to_pil().convert('L'); d = ImageDraw.Draw(im)
        for c in PL.pages[p - 1].chars:  # printed text (headers, explanations) that overlaps a figure is painted out
            d.rectangle([c['x0'] * S - 1, c['top'] * S - 1, c['x1'] * S + 1, c['bottom'] * S + 1], fill=255)
        pages[p] = im
    return pages[p]
out = []
for n in range(1, 91):
    v = pos[str(n)]; x0, t, x1, b = v['bbox']
    im = page(v['page']).crop((int((x0 - 3) * S), int((t - 3) * S), int((x1 + 3) * S), int((b + 3) * S)))
    bw = im.point(lambda g: 0 if g < 160 else 255).convert('1')   # drops the light diagonal watermark
    if bw.width > 700: bw = bw.resize((700, round(bw.height * 700 / bw.width)), Image.LANCZOS).point(lambda g: 0 if g < 140 else 255).convert('1')
    bw.save(f'abs/fb_{n:02d}.png')
    buf = io.BytesIO(); bw.save(buf, 'PNG', optimize=True)
    expl = re.sub(r'FIRST BANK PAST( QUESTIONS & ANSWERS)?|T QUESTIONS & ANSWERS', '', v['text'])
    expl = re.sub(r'^Explanation\s*:?\s*', '', expl.strip()).strip()
    out.append(dict(no=n, question=raw[str(n)]['q'], answer=v['ans'][0], explanation=expl,
                    image='data:image/png;base64,' + base64.b64encode(buf.getvalue()).decode()))
json.dump(out, open('abs/fb_abstract.json', 'w'))
print(len(out), sum(len(o['image']) for o in out) // 1024, 'KB')
