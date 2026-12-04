"""Build the step-by-step schema for the Start of Care packet from its fillable PDF.
Labels come from the printed text next to each box (OCR on scanned pages); headings group boxes into sections."""
import json, re, sys
import pymupdf

SRC, FIELDS, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
TESS = '/usr/share/tesseract-ocr/5/tessdata'
doc = pymupdf.open(SRC)
H = 792.0
F = json.load(open(FIELDS))

TITLES = {1: 'Chart Audit', 2: 'Emergency Kardex', 3: 'Emergency Kardex (patient copy)', 4: 'Initial Patient Assessment', 5: 'Systems Assessment',
          6: 'Nutritional Assessment', 7: 'Fall Risk Screen', 8: 'Body Diagram & Wounds', 9: 'Pressure Ulcer Risk Screen', 10: 'Safety & Environment',
          11: 'Medication Profile', 12: 'Teaching Checklist', 13: 'Plan of Care', 14: 'Plan of Care (continued)', 15: 'Comprehensive Care Plan',
          16: 'Nursing Documentation', 17: 'Perception of Care', 18: 'Financial Disclosure', 19: 'Welcome Letter', 20: 'Patient Agreement',
          21: 'Advance Directives', 22: 'Back-up Agreement', 23: 'Photo Release'}
ICONS = {1: 'list', 2: 'phone', 3: 'phone', 4: 'user', 5: 'heart', 6: 'pill', 7: 'shield', 8: 'band', 9: 'band', 10: 'home', 11: 'pill', 12: 'grad',
         13: 'sheet', 14: 'sheet', 15: 'sheet', 16: 'note', 17: 'check', 18: 'cash', 19: 'mail', 20: 'pen', 21: 'pen', 22: 'users', 23: 'pen'}
GENERIC = re.compile(r'^(text|check ?box|undefined|field|untitled|button|row)[\s_]*\d*$', re.I)


def titlecase(s):
    if s and s.upper() == s:
        return re.sub(r"(^|[\s/(&-])([a-z])", lambda m: m.group(1) + m.group(2).upper(), s.lower())
    return s


def clean(s):
    s = re.sub(r'_{2,}', ' ', s or '')
    s = re.sub(r'\s+', ' ', s).strip(' :;,.|-–•*')
    return s.strip()


# ---------------------------------------------------------------- widgets (top-left coordinates)
W = []
for f in F:
    if f['type'] not in ('text', 'check', 'radio', 'select', 'sig'):
        continue
    for w in f['widgets']:
        if w['page'] < 0:
            continue
        W.append(dict(name=f['name'], type=f['type'], page=w['page'], x0=w['x'], x1=w['x'] + w['w'], y0=H - (w['y'] + w['h']), y1=H - w['y'], field=f))
for w in W:
    w['cx'] = (w['x0'] + w['x1']) / 2
    w['cy'] = (w['y0'] + w['y1']) / 2
byPage = {}
for w in W:
    byPage.setdefault(w['page'], []).append(w)


# ---------------------------------------------------------------- words and phrases
def page_words(pno):
    page = doc[pno]
    words = page.get_text('words')
    bold = []
    ocr = len(words) < 40
    if ocr:
        tp = page.get_textpage_ocr(flags=0, dpi=300, full=True, tessdata=TESS)
        words = page.get_text('words', textpage=tp)
    else:
        for b in page.get_text('dict')['blocks']:
            for l in b.get('lines', []):
                for sp in l['spans']:
                    if (sp['flags'] & 16) or 'Bold' in sp['font']:
                        bold.append(pymupdf.Rect(sp['bbox']))
    out = []
    ws = byPage.get(pno, [])
    for x0, y0, x1, y1, t, *_ in words:
        t = t.replace('☐', '').replace('', '').replace('', '').strip()
        if not t or re.fullmatch(r'[_\-–.:|□■○o0O\[\]\(\)]+', t):
            continue
        if ocr and len(t) == 1 and t in 'DOoQ0Ul|[]':
            continue  # check boxes read as letters
        area = max(1.0, (x1 - x0) * (y1 - y0))
        cover = 0
        for w in ws:
            ix = max(0, min(x1, w['x1']) - max(x0, w['x0'])); iy = max(0, min(y1, w['y1']) - max(y0, w['y0']))
            cover = max(cover, ix * iy / area)
        if cover > 0.45:
            continue
        cxw, cyw = (x0 + x1) / 2, (y0 + y1) / 2
        b = any(r.contains(pymupdf.Point(cxw, cyw)) for r in bold)
        out.append(dict(x0=x0, y0=y0, x1=x1, y1=y1, t=t, b=b))
    return out, ocr


def phrases(words):
    words = sorted(words, key=lambda w: (round((w['y0'] + w['y1']) / 2 / 3.5), w['x0']))
    out = []
    for w in words:
        h = w['y1'] - w['y0']
        p = out[-1] if out else None
        if p and abs((p['y0'] + p['y1']) / 2 - (w['y0'] + w['y1']) / 2) < max(3.5, h * 0.45) and 0 <= w['x0'] - p['x1'] < max(7, h * 0.9) and not p['t'].endswith(':'):
            p['t'] += ' ' + w['t']; p['x1'] = w['x1']; p['y0'] = min(p['y0'], w['y0']); p['y1'] = max(p['y1'], w['y1']); p['b'] = p['b'] and w['b']; p['n'] += 1
        else:
            out.append(dict(w, n=1))
    for p in out:
        p['cy'] = (p['y0'] + p['y1']) / 2
        p['used'] = False
    return out


def is_heading(p, ocr):
    t = clean(p['t'])
    if len(t) < 3 or ':' in p['t'][-2:] or re.match(r'^page\b', t, re.I) or re.search(r'complete|home care|services|specialized|st\.? albans|tel|fax', t, re.I):
        return False
    letters = re.sub(r'[^A-Za-z]', '', t)
    if len(letters) < 3:
        return False
    if ocr:
        return t.upper() == t and p['n'] <= 6 and not re.search(r'\d', t)
    t2 = re.sub(r'\(.*', '', t).strip()
    return p['b'] and p['n'] <= 16 and len(t2) >= 3 and (t2.upper() == t2 or (p['y1'] - p['y0']) >= 11.5)


# ---------------------------------------------------------------- build
placed = set()
steps = []
meta = {}
sig_groups = {}
CTX = {}
for pno in range(len(doc)):
    ws = [w for w in byPage.get(pno, [])]
    if not ws:
        continue
    words, ocr = page_words(pno)
    P = phrases(words)
    heads = [p for p in P if is_heading(p, ocr)]

    def line_items(w):
        return [o for o in ws if o is not w and abs(o['cy'] - w['cy']) < max(4, (w['y1'] - w['y0']) * 0.6)]

    def left_phrase(w):
        prev = [o['x1'] for o in line_items(w) if o['x1'] <= w['x0'] + 2]
        lim = max(prev) - 2 if prev else -1
        c = [p for p in P if abs(p['cy'] - w['cy']) < max(5, (w['y1'] - w['y0']) * 0.7) and p['x1'] <= w['x0'] + 8 and p['x0'] >= lim and p['x1'] > w['x0'] - 260]
        return max(c, key=lambda p: p['x1']) if c else None

    def right_phrase(w):
        nxt = [o['x0'] for o in line_items(w) if o['x0'] >= w['x1'] - 2]
        lim = min(nxt) + 2 if nxt else 1e9
        c = [p for p in P if abs(p['cy'] - w['cy']) < max(5, (w['y1'] - w['y0']) * 0.8) and p['x0'] >= w['x1'] - 4 and p['x0'] < w['x1'] + 30 and p['x0'] < lim]
        return min(c, key=lambda p: p['x0']) if c else None

    def above_phrase(w, maxd=30):
        c = [p for p in P if p['y1'] <= w['y0'] + 3 and w['y0'] - p['y1'] < maxd and p['x0'] < w['x1'] - 2 and p['x1'] > w['x0'] + 2]
        return max(c, key=lambda p: p['y1']) if c else None

    def below_phrase(w):
        c = [p for p in P if p['y0'] >= w['y1'] - 3 and p['y0'] - w['y1'] < 13 and p['x0'] < w['x1'] and p['x1'] > w['x0'] and not line_items(w)]
        return min(c, key=lambda p: p['y0']) if c else None

    def col_header(w):
        c = [p for p in P if p['y1'] <= w['y0'] + 2 and w['y0'] - p['y1'] < 420 and p['x0'] - 10 <= w['cx'] <= p['x1'] + 10 and p['n'] <= 3]
        return min(c, key=lambda p: w['y0'] - p['y1']) if c else None

    # ---- label every widget
    for w in ws:
        f = w['field']
        tu = clean(f.get('tu', ''))
        if GENERIC.match(tu) or tu.lower() == clean(w['name']).lower() and GENERIC.match(w['name']):
            tu = ''
        lab, how = '', ''
        if w['type'] == 'check':
            r = right_phrase(w); l = left_phrase(w)
            gr = (r['x0'] - w['x1']) if r else 1e9
            gl = (w['x0'] - l['x1']) if l else 1e9
            if l and gl < 7 and gl < gr - 2 and not clean(l['t']).endswith(':') and len(clean(l['t'])) < 30:
                lab, how = clean(l['t']), 'left'
            elif r:
                lab, how = clean(r['t']), 'right'
            elif l:
                lab, how = clean(l['t']), 'left'
        else:
            l = left_phrase(w)
            if l:
                lab, how = clean(l['t']), 'left'
            else:
                a = above_phrase(w)
                if a:
                    lab, how = clean(a['t']), 'above'
                else:
                    b = below_phrase(w)
                    if b:
                        lab, how = clean(b['t']), 'below'
        if not lab:
            lab = tu or ('' if GENERIC.match(w['name']) else clean(re.sub(r'([a-z])([A-Z])', r'\1 \2', w['name'].replace('_', ' '))))
            how = 'name'
        w['label'], w['how'] = titlecase(lab[:90]), how

    # ---- check boxes in YES / NO / N/A columns
    rows = {}
    for w in ws:
        if w['type'] == 'check' and w['how'] in ('', 'name', 'left'):
            hd = col_header(w)
            if hd and re.fullmatch(r'(yes|no|n/?a|na|never|sometimes|always|done|not done|met|not met|\d)', clean(hd['t']), re.I):
                w['col'] = clean(hd['t'])
    # ---- section of each widget: nearest heading above in the same column
    def section_of(w):
        best, bd = None, 1e9
        for h in heads:
            if h['y1'] > w['y0'] + 3:
                continue
            dx = 0 if h['x0'] - 20 <= w['x0'] <= h['x1'] + 160 else min(abs(w['x0'] - h['x0']), abs(w['x0'] - h['x1']))
            if dx > 150:
                continue
            d = (w['y0'] - h['y1']) + dx * 1.5
            if d < bd:
                best, bd = h, d
        return best
    for w in ws:
        w['sec'] = section_of(w)
    CTX[pno] = dict(ws=ws, P=P, heads=heads, ocr=ocr, left_phrase=left_phrase)

# ---------------------------------------------------------------- repeated information: type once, print everywhere
REPEAT = [('patient', r'^(patient|client)(\s*\(optional\))?(\s*name)?(\s*\(optional\))?$|^name of patient$|^patient name$'),
          ('id', r'^(patient\s*)?(id|pt id|id ?#|#|patient #|patient id|mr ?#|mrn|id number|number)$'),
          ('dob', r'^(dob|d\.o\.b|date of birth|birth ?date)$'),
          ('physician', r'^(physician|md|md / np / pa|attending physician|physician name|doctor)$'),
          ('dx1', r'^(primary )?diagnosis$|^primary diagnosis$'), ('dx2', r'^secondary diagnosis$'),
          ('caregiver', r'^(caregiver|care giver|caregiver name|care giver in home)$'), ('address', r'^(address|patient address)$'),
          ('phone', r'^(patient )?phone$'), ('allergies', r'^allergies$'), ('height', r'^height$'), ('weight', r'^weight$'),
          ('soc', r'^soc date$|^start of care( date)?$'), ('contract', r'^contract$'), ('county', r'^county code$'), ('tal', r'^tal$'),
          ('language', r'^primary language$'), ('emergency', r'^emergency contact( name)?$')]
first = {}
copies = {}
order = sorted([w for p in CTX for w in CTX[p]['ws'] if w['type'] == 'text'], key=lambda w: (w['page'] if w['page'] != 0 else 99, w['y0'], w['x0']))  # the assessment pages come before the chart audit
seen_names = set()
for w in order:
    if w['name'] in seen_names:
        continue
    seen_names.add(w['name'])
    lab = clean(w['label']).lower()
    for key, rx in REPEAT:
        if re.search(rx, lab, re.I):
            if key not in first:
                first[key] = w['name']
            elif first[key] != w['name']:
                copies.setdefault(first[key], []).append(w['name'])
                placed.add(w['name'])   # asked once, printed on every page
            break
meta = dict(patient=first.get('patient', ''), dob=first.get('dob', ''))
print('repeated info:', {k: len(copies.get(v, [])) + 1 for k, v in first.items()}, file=sys.stderr)

ORDER = [4, 5, 6, 7, 8, 9, 10, 11, 12, 2, 3, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 1]
FORM_PAGES = (1, 11, 14, 15)
for pno in sorted(CTX, key=lambda x: ORDER.index(x + 1) if x + 1 in ORDER else 99):
    c = CTX[pno]; ws = [w for w in c['ws'] if w['name'] not in placed]; P = c['P']; ocr = c['ocr']; left_phrase = c['left_phrase']
    if ocr or (pno + 1) in FORM_PAGES:
        # scanned page or a big grid: the nurse fills it on the page itself (labels can't be read reliably)
        for w in ws:
            placed.add(w['name'])
        steps.append(dict(title=TITLES.get(pno + 1, 'Page %d' % (pno + 1)), icon=ICONS.get(pno + 1, 'sheet'), page=pno, form=True, items=[dict(t='pageview', page=pno)]))
        print('page %2d %-34s fields %3d  (on the form)' % (pno + 1, TITLES.get(pno + 1, ''), len(ws)), file=sys.stderr)
        continue
    if not ws:
        continue
    seen_here = set(); ws = [w for w in ws if not (w['name'] in seen_here or seen_here.add(w['name']))]

    # ---- order: by section, then reading order
    def key(w):
        s = w['sec']
        return ((s['y0'], s['x0']) if s else (w['y0'] - 0.5, w['x0']), round(w['cy'] / 5), w['x0'])
    ws.sort(key=key)

    # ---- turn widgets into items
    items_by_sec = []
    cur_sec, cur = 'none', None
    i = 0
    while i < len(ws):
        w = ws[i]
        if w['name'] in placed:
            i += 1; continue
        if w['sec'] is not cur_sec:
            cur_sec = w['sec']
            cur = dict(t='group', l=titlecase(clean(re.sub(r'\(.*', '', cur_sec['t']))) if cur_sec else '', items=[])
            items_by_sec.append(cur)
        f = w['field']
        name = w['name']
        lab = w['label']
        # yes / no / n/a in columns on one line -> one choice
        if w.get('col'):
            row = [o for o in ws[i:] if o.get('col') and abs(o['cy'] - w['cy']) < 4 and o['name'] not in placed]
            q = left_phrase(row[0])
            ql = clean(q['t']) if q else (lab if w['how'] == 'left' else 'Choose')
            cur['items'].append(dict(t='radio', l=ql, o=[[o['name'], o['col'].upper() if len(o['col']) <= 3 else o['col'].title()] for o in row]))
            for o in row:
                placed.add(o['name'])
            i += 1; continue
        # "Yes" / "No" boxes next to each other -> Yes/No buttons
        if w['type'] == 'check' and re.fullmatch(r'yes', lab, re.I):
            nxt = [o for o in ws[i + 1:i + 3] if o['type'] == 'check' and abs(o['cy'] - w['cy']) < 4 and re.fullmatch(r'no', o['label'], re.I)]
            if nxt:
                q = left_phrase(w)
                cur['items'].append(dict(t='yn', l=clean(q['t']) if q else 'Yes / No', y=name, n=nxt[0]['name']))
                placed.add(name); placed.add(nxt[0]['name'])
                i += 1; continue
        if w['type'] == 'check':
            cur['items'].append(dict(t='check', f=name, l=lab or 'Yes', chip=True))
        elif re.search(r'signature', lab + ' ' + name, re.I) and w['type'] == 'text' and not re.search(r'date', lab, re.I):
            role = 'patient' if re.search(r'patient|client|caregiver|guardian|representative|responsible|witness|parent', lab, re.I) else 'nurse'
            g = sig_groups.get(role)
            if g:
                g['also'].append(name)
            else:
                g = dict(t='sig', f=name, l='Patient / representative signature' if role == 'patient' else 'Nurse signature', role=role, also=[], req=1 if role == 'nurse' else 0, patient=role == 'patient')
                sig_groups[role] = g
                cur['items'].append(g)
        else:
            it = dict(t='text', f=name, l=lab or 'Details')
            if copies.get(name):
                it['copy'] = copies[name]
            prev = cur['items'][-1] if cur['items'] else None
            if prev and prev.get('t') == 'check' and prev['l'] == it['l']:
                it['l'] = prev['l'] + ': details'; it['show'] = prev['f']
            if name == meta.get('patient'):
                it['req'] = 1; it['list'] = 'patients'
            h = w['y1'] - w['y0']; wd = w['x1'] - w['x0']
            if re.search(r'\bdate\b|\bdob\b|birth', lab, re.I) and wd < 200:
                it['kind'] = 'date'
            elif re.search(r'\btime\b', lab, re.I) and wd < 120:
                it['kind'] = 'time'
            elif f.get('multi') and h > 18 or h > 40:
                it['kind'] = 'long'; it['rows'] = 4 if h > 60 else 3
            elif re.search(r'phone|tel\b|cell|fax', lab, re.I):
                it['ph'] = '(718) 555-0100'
            if wd < 140 and it.get('kind') != 'long':
                it['w'] = 'half'
            if w['how'] == 'below':
                it['hint'] = ''
            cur['items'].append(it)
        placed.add(name)
        i += 1

    # merge small groups, drop empty
    groups = [g for g in items_by_sec if g['items']]
    total = sum(len(g['items']) for g in groups)
    title = TITLES.get(pno + 1, 'Page %d' % (pno + 1))
    # split long pages into several steps
    chunk, n, k = [], 0, 1
    for g in groups:
        if chunk and n + len(g['items']) > 45:
            steps.append(dict(title=title if k == 1 else title + ' (%d)' % k, icon=ICONS.get(pno + 1, 'sheet'), page=pno, items=chunk)); chunk, n = [], 0; k += 1
        chunk.append(g); n += len(g['items'])
    if chunk:
        steps.append(dict(title=title if k == 1 else title + ' (%d)' % k, icon=ICONS.get(pno + 1, 'sheet'), page=pno, items=chunk))
    print('page %2d %-34s fields %3d  groups %2d  ocr=%s' % (pno + 1, title, total, len(groups), ocr), file=sys.stderr)

steps.sort(key=lambda st: ORDER.index(st['page'] + 1) if st['page'] + 1 in ORDER else 99)
# a step continuing a page is named after its first section
for i, st in enumerate(steps):
    if i and re.search(r'\(\d+\)$', st['title']):
        g = next((g for g in st['items'] if g.get('l')), None)
        if g and g['l'] != steps[i - 1]['title']:
            st['title'] = g['l']
json.dump(dict(steps=steps, meta=meta), open(OUT, 'w'))

