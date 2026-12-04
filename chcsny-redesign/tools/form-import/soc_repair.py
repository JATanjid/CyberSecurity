"""Register every box of the SOC packet in the PDF's form list so the portal's PDF library can fill all of them."""
import sys
import pypdf
from pypdf.generic import NameObject, TextStringObject, ArrayObject, DictionaryObject

src, out = sys.argv[1], sys.argv[2]
w = pypdf.PdfWriter(clone_from=src)
af = w._root_object['/AcroForm']
fields = af['/Fields']
reg = set()


def walk(ref):
    reg.add(ref.idnum)
    for k in (ref.get_object().raw_get('/Kids') if '/Kids' in ref.get_object() else []):
        walk(k)


for f in list(fields):
    walk(f)
added = named = 0
for pi, page in enumerate(w.pages):
    annots = page.raw_get('/Annots') if '/Annots' in page else []
    annots = annots.get_object() if hasattr(annots, 'get_object') else annots
    for i, a in enumerate(annots):
        o = a.get_object()
        if o.get('/Subtype') != '/Widget' or a.idnum in reg:
            continue
        top = a
        while '/Parent' in top.get_object():
            top = top.get_object().raw_get('/Parent')
        if top.idnum in reg:
            continue
        t = top.get_object()
        if '/T' not in t:
            t[NameObject('/T')] = TextStringObject('box_p%d_%d' % (pi + 1, i))
            named += 1
        if '/FT' not in t and '/FT' not in o:
            ap = o.get('/AP', {}).get('/N') if o.get('/AP') else None
            states = [k for k in (ap.keys() if hasattr(ap, 'keys') else []) if k not in ('/Off',)] if ap is not None else []
            btn = '/AS' in o or (states and not ('/BBox' in ap or '/Subtype' in ap))
            t[NameObject('/FT')] = NameObject('/Btn' if btn else '/Tx')
        fields.append(top)
        walk(top)
        added += 1
w.write(out)
print('added', added, 'named', named)
