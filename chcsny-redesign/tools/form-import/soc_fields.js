// Dump every field of the SOC packet the way pdf-lib (the portal's PDF library) sees it.
const fs = require('fs');
const L = require('/home/user/CyberSecurity/chcs-portal/app/vendor/pdf-lib.min.js');
(async () => {
  const doc = await L.PDFDocument.load(fs.readFileSync(process.argv[2]), { ignoreEncryption: true });
  const pages = doc.getPages(), form = doc.getForm();
  const pageOf = (w) => {
    const P = w.P(); if (P) for (let i = 0; i < pages.length; i++) if (String(pages[i].ref) === String(P)) return i;
    const ref = doc.context.getObjectRef(w.dict);
    for (let i = 0; i < pages.length; i++) { const an = pages[i].node.Annots(); if (!an) continue; for (let j = 0; j < an.size(); j++) if (String(an.get(j)) === String(ref)) return i; }
    return -1;
  };
  const out = [];
  for (const f of form.getFields()) {
    const type = f instanceof L.PDFCheckBox ? 'check' : f instanceof L.PDFRadioGroup ? 'radio' : f instanceof L.PDFTextField ? 'text' : f instanceof L.PDFDropdown ? 'select' : f instanceof L.PDFOptionList ? 'list' : f instanceof L.PDFSignature ? 'sig' : f instanceof L.PDFButton ? 'button' : 'other';
    let tu = ''; try { const t = f.acroField.dict.get(L.PDFName.of('TU')); tu = t && t.decodeText ? t.decodeText() : ''; } catch (e) { /* none */ }
    const ws = f.acroField.getWidgets().map((w) => { const r = w.getRectangle(); return { page: pageOf(w), x: r.x, y: r.y, w: r.width, h: r.height }; });
    const o = { name: f.getName(), type, tu, widgets: ws };
    if (type === 'radio' || type === 'select' || type === 'list') o.options = f.getOptions();
    if (type === 'text') { o.multi = f.isMultiline(); o.max = f.getMaxLength() || 0; o.value = f.getText() || ''; }
    if (type === 'check') o.checked = f.isChecked();
    out.push(o);
  }
  fs.writeFileSync(process.argv[3], JSON.stringify(out));
  const c = {}; out.forEach((x) => { c[x.type] = (c[x.type] || 0) + 1; });
  console.log('fields', out.length, JSON.stringify(c), 'prefilled text', out.filter((x) => x.value).length, 'checked', out.filter((x) => x.checked).length, 'multi-widget', out.filter((x) => x.widgets.length > 1).length);
})();
