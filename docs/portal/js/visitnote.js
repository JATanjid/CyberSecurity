/* CHCS Portal — Visit Note engine.
   Shows a PDF form (the Optum visit note, or any fillable PDF the office uploads) as a phone-friendly,
   step-by-step form, and prints the answers onto the original PDF so the output looks exactly like the paper form.
   Loaded on demand by app.js: window.CHCSVisitNote.init(kit). */
(function () {
  'use strict';

  /* ------------------------------------------------------------------ Optum Visit Note (Infusion Administration Monitoring Flow Sheet) */
  function c(n) { return 'Check Box' + n; }
  function tx(f, l, o) { return Object.assign({ t: 'text', f: f, l: l }, o || {}); }
  function ck(l, opts, other, o) { return Object.assign({ t: 'checks', l: l, o: opts.map(function (x) { return [c(x[0]), x[1], x[2]]; }), other: other ? [c(other[0]), other[1]] : null }, o || {}); }
  function yn(l, y, n, o) { return Object.assign({ t: 'yn', l: l, y: c(y), n: c(n) }, o || {}); }
  function rad(l, opts, o) { return Object.assign({ t: 'radio', l: l, o: opts.map(function (x) { return [c(x[0]), x[1]]; }) }, o || {}); }
  function range(a, b) { var r = []; for (var i = a; i <= b; i++) r.push(i); return r; }
  var LIMBS = function (a) { return { t: 'checks', l: 'Where', small: true, o: [[c(a), 'RUE'], [c(a + 1), 'LUE'], [c(a + 2), 'RLE'], [c(a + 3), 'LLE']] }; };

  var OPTUM = {
    key: 'optum', title: 'Optum Visit Note', pdfTitle: 'Infusion Administration Monitoring Flow Sheet', file: 'forms/optum-visit-note.pdf',
    meta: { patient: 'Patient Name', date: 'Text1', dob: 'Date of Birth', start: 'Text2', end: 'Text3' }, tplSkip: ['Date_2'],
    steps: [
      { title: 'Visit & patient', icon: 'user', items: [
        tx('Text1', 'Visit date', { kind: 'date', req: 1, def: 'today', w: 'half' }),
        tx('Text2', 'Time in', { kind: 'time', w: 'half' }),
        tx('Text13', 'Travel start time', { kind: 'time', w: 'half' }),
        tx('Text3', 'Time out', { kind: 'time', w: 'half' }),
        tx('Text14', 'Travel end time', { kind: 'time', w: 'half' }),
        tx('Patient Name', 'Patient name', { req: 1, list: 'patients', copy: ['Text4', 'Text6', 'Text8', 'Text10'] }),
        tx('Date of Birth', 'Date of birth', { kind: 'date', w: 'half', copy: ['Text5', 'Text7', 'Text9', 'Text11'] }),
        { t: 'check', f: c(44), l: 'Optum RN', w: 'half' },
        tx('Text12', 'H.H. Agency', { def: 'Complete Homecare Services' }),
        tx('Primary Diagnosis', 'Primary diagnosis', { w: 'half' }),
        tx('Secondary Diagnosis', 'Secondary diagnosis', { w: 'half' }),
        tx('Allergies', 'Allergies', { quick: ['NKDA', 'None known'] }),
        yn('Allergies reviewed with patient: prescription, OTC, herbal, food and contact allergies', 66, 67),
        tx('Primary Language', 'Primary language', { w: 'half', quick: ['English', 'Spanish'] }),
        tx('CulturalReligious Practices Affecting Care', 'Cultural / religious practices affecting care', { w: 'half', quick: ['None'] }),
        yn('Does the patient have a living will / advance directives?', 68, 69),
        yn('If yes, do we have a copy on file?', 70, 71, { show: c(68) }),
        tx('Primary Caregiver', 'Primary caregiver'),
        ck('Reason for visit', [[5, 'Assessment'], [6, 'Teaching / Training'], [7, 'Intravenous therapy administration'], [8, 'Catheter care'], [9, 'Lab draw']], [10, 'Other'])
      ] },
      { title: 'Vital signs', icon: 'heart', items: [
        tx('Ht', 'Height (inches)', { kind: 'num', w: 'third' }),
        tx('Wt', 'Weight (lbs)', { kind: 'num', w: 'third' }),
        tx('Wt in KG', 'Weight (kg)', { kind: 'num', w: 'third', calc: 'kg', hint: 'Filled in for you: lbs ÷ 2.2' }),
        yn('Weight verified with patient against dose and/or calculations used (if applicable) for accuracy?', 64, 65, { warn: 1 }),
        tx('Temp', 'Temp (°F)', { kind: 'num', w: 'third' }),
        tx('Pulse', 'Pulse', { kind: 'num', w: 'third' }),
        tx('Resp', 'Resp', { kind: 'num', w: 'third' }),
        rad('Pulse', [[11, 'Regular'], [12, 'Irregular']], { w: 'half' }),
        rad('Respirations', [[13, 'Regular'], [14, 'Labored']], { w: 'half' }),
        tx('BP', 'Blood pressure', { w: 'third', ph: '120/80' }),
        rad('Position', [[15, 'Lying'], [16, 'Sitting'], [17, 'Standing']], { w: 'twothirds' }),
        rad('Arm', [[18, 'Right'], [19, 'Left']]),
        yn('Hospitalizations / ER visits since last visit?', 62, 63),
        yn('Infections since last visit?', 60, 61),
        yn('Medication changes since last visit?', 58, 59),
        { t: 'rows', l: 'Medication changes', show: c(58), cols: [['Medication'], ['Route / dose'], ['Start / stop date']], rows: range(1, 4).map(function (n) { return ['MedicationRow' + n, 'RouteDoseRow' + n, 'StartStop DateRow' + n]; }) }
      ] },
      { title: 'Systems review', icon: 'list', items: [
        { t: 'note', text: 'Mark everything that applies. Tap WNL when the system is within normal limits.' },
        ck('General', [[72, 'Recent weight loss / gain'], [73, 'Malnourished'], [74, 'Fatigue'], [75, 'Appears ill'], [76, 'Lethargic']], [77, 'Other_2']),
        ck('Respiratory', [[78, 'WNL'], [79, 'Dyspnea'], [80, 'Cough / sputum'], [81, 'Wheezes'], [82, 'Smokes', [tx('PPD', 'PPD (packs per day)', { kind: 'num', w: 'half' })]], [83, 'O2']], [84, 'Other_4']),
        ck('Cardiac', [[85, 'WNL'], [86, 'Chest pain'], [87, 'Edema'], [88, 'Pitting', [rad('Grade', [[89, '1+'], [90, '2+'], [91, '3+'], [92, '4+']]), LIMBS(93)]]], [97, 'Other_3']),
        ck('Neuro', [[98, 'WNL'], [99, 'Disoriented'], [100, 'Forgetful'], [101, 'Syncope / vertigo'], [102, 'Depressed'], [103, 'Anxiety'], [104, 'Numbness / tingling']], [105, 'Other_5']),
        ck('Emotional status', [[106, 'WNL'], [107, 'Disoriented'], [108, 'Forgetful'], [109, 'Depressed'], [110, 'Anxious'], [111, 'Agitated']], [112, 'Other_7']),
        ck('Functional limitations', [[113, 'Ambulation'], [114, 'Contracture'], [115, 'Endurance'], [116, 'Dyspnea'], [117, 'Visual / hearing deficit'], [118, 'Use of assistive devices']], [119, 'Other_8']),
        ck('Musculoskeletal', [[120, 'WNL'], [121, 'Decreased ROM', [LIMBS(122)]], [126, 'Unsteady gait'], [127, 'Generalized weakness'], [128, 'History of falls', [{ t: 'note', text: 'Complete an incident report.' }, tx('Date', 'Date of fall', { kind: 'date', w: 'half' })]]], [129, 'Other_9']),
        ck('Hematological', [[130, 'WNL'], [131, 'Anemia'], [132, 'Bleeding disorder'], [133, 'Sickle cell disease'], [134, 'Leukemia'], [135, 'Lymphoma']], [136, 'Other_6'])
      ] },
      { title: 'Systems review 2', icon: 'list', items: [
        ck('Genitourinary', [[137, 'WNL'], [138, 'Urgency'], [139, 'Frequency'], [140, 'Dysuria'], [141, 'Incontinent'], [142, 'Catheter', [tx('Type', 'Catheter type', { w: 'half' }), tx('Date Changed', 'Date changed', { kind: 'date', w: 'half' })]], [143, 'Renal insufficiency']], [144, 'Other_10']),
        ck('Gastrointestinal', [[145, 'Nausea / vomiting'], [146, 'Abdominal distension'], [147, 'Dysphagia'], [148, 'Diarrhea / constipation'], [149, 'Enteral access G/J'], [150, 'Colostomy / ileostomy'], [151, 'Incontinent'], [152, 'Special diet', [tx('Special Diet', 'Special diet')]]], [153, 'Other_12'], { after: [tx('Last BM', 'Last BM', { w: 'half' })] }),
        ck('Skin', [[154, 'WNL'], [155, 'Warm / dry / cool / moist'], [156, 'Cellulitis'], [157, 'Pressure sore'], [158, 'Wound'], [159, 'Scar'], [160, 'Bruising / petechia']], [161, 'Other_11']),
        { t: 'body', f: 'body diagram', l: 'Chart the location on the body diagram', page: 1, rect: [454, 247, 598, 432] },
        ck('Endocrine', [[162, 'WNL'], [163, 'Diabetes'], [164, 'Hypothyroidism / hyperthyroidism'], [165, 'Adrenal insufficiency']], [166, 'Other_13'], { after: [tx('Last blood sugar', 'Last blood sugar', { w: 'half', kind: 'num' })] }),
        ck('Reproductive', [[167, 'WNL'], [168, 'Pregnant'], [169, 'Post-partum'], [170, 'Abnormal bleeding'], [171, 'Discharge']], [172, 'Other_14']),
        ck('HEENT', [[173, 'WNL'], [174, 'Visual changes: glasses / contacts'], [175, 'Hearing aid(s)'], [176, 'Stomatitis'], [177, 'Missing / loose teeth']], [178, 'Other_15']),
        ck('Pain', [[179, 'None'], [180, 'Present', [tx('Location', 'Location', { w: 'half' }), tx('Severity 010', 'Severity (0–10)', { kind: 'num', w: 'half', quick: ['0', '2', '4', '6', '8', '10'] }), tx('Character', 'Character', { w: 'half' }), tx('Duration', 'Duration', { w: 'half' })]]], [181, 'Other_16'], { one: true })
      ] },
      { title: 'IV access & labs', icon: 'drop', items: [
        ck('Intravenous access', [[20, 'Peripheral'], [21, 'Implanted port'], [22, 'PICC'], [23, 'Central catheter'], [24, 'Other']]),
        tx('Date placed', 'Date placed', { kind: 'date', w: 'half' }),
        tx('Date of dressing change', 'Date of dressing change', { kind: 'date', w: 'half' }),
        tx('Location_2', 'Location', { w: 'half' }),
        tx('Lumen', 'Lumen #', { w: 'third', kind: 'num' }),
        tx('Gauge', 'Gauge', { w: 'third' }),
        tx('Length', 'Length', { w: 'third' }),
        tx('of attempts', '# of attempts', { kind: 'num', w: 'half', hint: 'Start an incident report when more than 2 IV attempts are made.' }),
        ck('Site condition', [[25, 'Clean, dry and intact'], [26, 'Erythema'], [27, 'Swelling'], [28, 'Drainage present']], [29, 'Other_17']),
        tx('Labs Ordered', 'Labs ordered', { quick: ['None'] }),
        tx('Lab Requestion', 'Lab requisition #'),
        ck('Site of lab draw', [[30, 'Peripheral'], [31, 'Implanted port'], [32, 'PICC'], [33, 'Central catheter']]),
        ck('Labs dropped off at', [[34, 'LabCorp'], [35, 'Quest'], [36, 'Lab-in-a-Box']]),
        ck('Prior to medication administration (check all that apply)', [[37, 'Verify patient identity x 2'], [38, 'Verify physician order'], [39, 'Review medication profile'], [40, 'Verify patient and drug dose'], [41, 'Verify ANA kit available and not expired', [tx('Exp Date for ANA kit', 'ANA kit expiration date', { kind: 'date', w: 'half' })]], [42, 'Check medication temperature and appearance']], null, { all: true })
      ] },
      { title: 'Medications', icon: 'pill', items: [
        { t: 'rows', l: 'Ancillary medications', hint: 'Pre-meds and any meds given during or after the infusion other than the primary drug.', cols: [['Ancillary medication'], ['Dose given (mg, mL, units)'], ['Route'], ['Time', 'time'], ['Administered by']], rows: range(1, 5).map(function (n) { return ['Ancillary MedicationRow' + n, 'Dose Given mg mL UnitsRow' + n, 'RouteRow' + n, 'TimeRow' + n, 'Administered ByRow' + n]; }) },
        tx('Enter Medication Order as Written on Rx', 'Medication order as written on the Rx', { kind: 'long' }),
        { t: 'rows', l: 'Primary drug', hint: 'Only the primary drug. Document all ancillary drugs above.', cols: [['Drug / lot # / expiration date'], ['Start time', 'time'], ['Stop time', 'time'], ['Dose'], ['Amount infused']], rows: range(1, 6).map(function (n) { return ['Drug Lot Expiration DateRow' + n, 'Start TimeRow' + n, 'Stop TimeRow' + n, 'DoseRow' + n, 'Amount InfusedRow' + n]; }) },
        yn('Has the patient had any side effects or adverse reactions to this medication since the last infusion?', 43, 45),
        { t: 'head', l: 'Subcutaneous Ig administration' },
        tx(' of SitesRow1', '# of sites', { kind: 'num', w: 'third' }),
        tx('Infused volume per siteRow1', 'Volume per site', { w: 'third' }),
        tx('Infused rate per site per hourRow1', 'Rate per site / hour', { w: 'third' })
      ] },
      { title: 'Vitals monitoring', icon: 'clock', items: [
        { t: 'note', text: 'Vital signs every 15 min for the 1st hour, every 30 min for the next hour, then every hour until the end of the infusion. Restart at 15 min intervals for a change in patient status or rate.' },
        { t: 'rows', l: 'Vital signs monitoring record', now: true, cols: [['Date', 'date'], ['Time', 'time'], ['Temp', 'num'], ['Pulse', 'num'], ['Resp', 'num'], ['BP'], ['Rate'], ['Comments, including any adverse reactions']], rows: range(1, 10).map(function (n) { return ['DateRow' + n, 'Time_' + (n + 1), 'Temp_' + (n + 1), 'Pulse_' + (n + 1), 'Resp_' + (n + 1), 'BP_' + (n + 1), n === 1 ? 'Rate' : 'Rate_' + (n - 1), n === 1 ? 'Comments including any adverse reactions' : 'Comments including any adverse reactions_' + (n - 1)]; }) },
        yn('Any side effects and/or adverse reactions from today\'s infusion?', 46, 47)
      ] },
      { title: 'Teaching & sign', icon: 'pen', items: [
        ck('Education / teaching provided to patient / caregiver', [[48, 'Fall prevention'], [49, 'Emergency preparedness'], [50, 'Medication storage'], [51, 'Access device care'], [52, 'Complications of therapy'], [53, 'Administration of therapy'], [54, 'Side effects']], null, { all: true }),
        tx('Narrative Note', 'Narrative note', { kind: 'long', rows: 6 }),
        tx('Refill', 'Refill request', { kind: 'long', rows: 3 }),
        rad('Response to therapy', [[55, 'Improved'], [56, 'Decline']]),
        tx('Document change', 'Document change'),
        tx('Next scheduled visit', 'Next scheduled visit', { w: 'half' }),
        tx('Date_2', 'Date', { kind: 'date', def: 'today', w: 'half' }),
        { t: 'sig', f: 'Signature57_es_:signer:signature', l: 'Patient signature', patient: true, typed: true },
        { t: 'sig', f: 'Signature2_es_:signer:signature', l: 'Clinician signature', req: 1, typed: true }
      ] }
    ]
  };

  // the printed ":" in each Time box of the vital signs record (page 5), covered when a time is typed there
  OPTUM.masks = {};
  [188.11, 217.99, 247.15, 276.91, 306.67, 336.55, 365.71, 395.59, 424.87, 454.87].forEach(function (top, i) { OPTUM.masks['Time_' + (i + 2)] = [4, (i === 9 ? 121.3 : 121.6), 792 - top - 15.3, 4.2, 15.6]; });

  /* The agency's own Infusion Note: the same flow sheet with Complete Home Care Services' logo and name (no Optum branding). */
  var INFUSION = JSON.parse(JSON.stringify(OPTUM));
  INFUSION.steps.forEach(function (st) { (st.items || []).forEach(function (it) { if (it.t === 'sig') delete it.typed; }); });   // typed signatures are for the Optum note only
  INFUSION.key = 'infusion'; INFUSION.title = 'Infusion Note'; INFUSION.file = 'forms/chcs-infusion-note.pdf';
  INFUSION.steps[0].items = INFUSION.steps[0].items.filter(function (it) { return it.f !== 'Check Box44' && it.f !== 'Text12'; });   // "Optum RN" and the agency line are printed on the form

  var VN = window.CHCSVisitNote = {
    schemas: { optum: OPTUM, infusion: INFUSION },
    init: function (K) { VN.K = K; return VN; }
  };

  /* ------------------------------------------------------------------ helpers */
  function K() { return VN.K; }
  function esc(s) { return K().esc(s); }
  function ico(n) { return K().ico(n); }
  function walk(schema, fn) {
    function each(items, parent) { (items || []).forEach(function (it) { fn(it, parent); if (it.o && it.t === 'checks') it.o.forEach(function (o) { if (o[2]) each(o[2], it); }); if (it.after) each(it.after, it); if (it.t === 'group') each(it.items, it); }); }
    schema.steps.forEach(function (s) { each(s.items, null); });
  }
  function fieldItems(schema) { var m = {}; walk(schema, function (it) { if (it.f) m[it.f] = it; if (it.also) it.also.forEach(function (x) { m[x] = it; }); if (it.copy) it.copy.forEach(function (x) { m[x] = it; }); if (it.t === 'rows') it.rows.forEach(function (r) { r.forEach(function (f, i) { m[f] = { t: 'text', f: f, l: it.l + ': ' + it.cols[i][0], kind: it.cols[i][1] }; }); }); }); return m; }
  function todayIso() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function nowHM() { var d = new Date(); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }
  function fmtDate(v) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || ''); return m ? m[2] + '/' + m[3] + '/' + m[1] : (v || ''); }
  function fmtTime(v) { var m = /^(\d{2}):(\d{2})$/.exec(v || ''); if (!m) return v || ''; var h = +m[1]; return ((h % 12) || 12) + ':' + m[2] + ' ' + (h >= 12 ? 'PM' : 'AM'); }

  /* What goes into each PDF field: formatted text, true/false for check boxes, copies included. */
  function outputValues(schema, V) {
    var out = {}, items = fieldItems(schema);
    Object.keys(V).forEach(function (f) {
      if (f.charAt(0) === '_') return;
      var v = V[f], it = items[f] || {};
      if (typeof v === 'string') v = it.kind === 'date' ? fmtDate(v) : it.kind === 'time' ? fmtTime(v) : v;
      out[f] = v;
      if (it.copy && it.f === f) it.copy.forEach(function (x) { out[x] = v; });
    });
    return out;
  }

  /* ------------------------------------------------------------------ libraries */
  async function pdfLib() { await K().loadScript(K().ASSET + 'vendor/pdf-lib.min.js'); return window.PDFLib; }
  async function pdfJs() {
    await K().loadScript(K().ASSET + 'vendor/pdfjs.min.js');
    var L = window.pdfjsLib; if (!L.GlobalWorkerOptions.workerSrc) L.GlobalWorkerOptions.workerSrc = K().ASSET + 'vendor/pdfjs.worker.min.js';
    return L;
  }
  var srcCache = {};
  /* The blank PDF of a note: the Optum file shipped with the portal, or an uploaded form from the database. */
  VN.source = async function (key) {
    if (srcCache[key]) return srcCache[key];
    var bytes;
    if (VN.schemas[key] && VN.schemas[key].file) {
      var r = await fetch(K().ASSET + VN.schemas[key].file + '?v=2', { cache: 'no-cache' });
      if (!r.ok) throw new Error('Could not open the blank form. Check your connection.');
      bytes = new Uint8Array(await r.arrayBuffer());
    } else {
      var f = await K().API.get('notes/forms/' + key.slice(4) + '/file'); bytes = K().b64ToBytes(f.data);
    }
    srcCache[key] = bytes; return bytes;
  };
  VN.forget = function (key) { delete srcCache[key]; };
  var REMOTE = { soc: { script: 'forms/soc-note.js', title: 'Start of Care' }, reassess: { script: 'forms/soc-note.js', title: 'Reassessment' }, child: { script: 'forms/child-note.js', title: 'Child Visit Note' }, nurse_visit: { script: 'forms/nurse-visit-note.js', title: 'Nurse Visit' } };
  VN.remoteKeys = Object.keys(REMOTE);
  /* Form Builder: forms made by the office (key "form:ID") and edited versions of the built-in designed notes. */
  VN.custom = {}; VN.overrides = {};
  VN.getSchema = async function (key) {
    if (VN.custom[key]) return VN.custom[key];
    var base = await VN.baseSchema(key);
    if (base && VN.overrides[key] && VN.overrides[key].steps) return Object.assign({}, base, VN.overrides[key]);
    return base;
  };
  VN.baseSchema = async function (key) {
    if (VN.schemas[key]) return VN.schemas[key];
    var R = REMOTE[key]; if (!R) return null;
    if (R.script) { await K().loadScript(K().ASSET + R.script + '?v=' + encodeURIComponent(K().version || '1')); if (VN.schemas[key]) return VN.schemas[key]; throw new Error('Could not open the ' + R.title + ' note. Check your connection.'); }
    var r = await fetch(K().ASSET + R.schema + '?v=' + encodeURIComponent(K().version || '1'), { cache: 'no-cache' });
    if (!r.ok) throw new Error('Could not open the ' + R.title + ' note. Check your connection.');
    var sc = await r.json();
    VN.schemas[key] = Object.assign({ key: key, title: R.title, pdfTitle: R.pdfTitle, file: R.file }, sc);
    return VN.schemas[key];
  };

  /* Boxes of one page, read from the PDF itself (for the "on the form" view). */
  var widgetCache = {};
  VN.pageWidgets = async function (key) {
    if (widgetCache[key]) return widgetCache[key];
    var L = await pdfLib(), doc = await L.PDFDocument.load(await VN.source(key), { ignoreEncryption: true });
    var pages = doc.getPages(), out = { sizes: pages.map(function (p) { var sz = p.getSize(); return [sz.width, sz.height]; }), byPage: {} };
    doc.getForm().getFields().forEach(function (f) {
      var type = f instanceof L.PDFCheckBox ? 'check' : f instanceof L.PDFTextField ? 'text' : f instanceof L.PDFRadioGroup ? 'radio' : f instanceof L.PDFDropdown ? 'select' : '';
      if (!type) return;
      var multi = type === 'text' && f.isMultiline();
      f.acroField.getWidgets().forEach(function (w) {
        var pi = widgetPage(doc, w), r = w.getRectangle();
        (out.byPage[pi] = out.byPage[pi] || []).push({ f: f.getName(), type: type, x: r.x, y: r.y, w: r.width, h: r.height, multi: multi });
      });
    });
    widgetCache[key] = out; return out;
  };

  /* ------------------------------------------------------------------ building the PDF */
  function wrapLines(font, text, size, width) {
    var out = [];
    String(text).split(/\r?\n/).forEach(function (para) {
      var words = para.split(/\s+/).filter(Boolean), line = '';
      if (!words.length) { out.push(''); return; }
      words.forEach(function (w) {
        while (font.widthOfTextAtSize(w, size) > width && w.length > 1) { // very long word: break it
          var k = w.length; while (k > 1 && font.widthOfTextAtSize(w.slice(0, k), size) > width) k--;
          if (line) { out.push(line); line = ''; } out.push(w.slice(0, k)); w = w.slice(k);
        }
        var t = line ? line + ' ' + w : w;
        if (font.widthOfTextAtSize(t, size) > width && line) { out.push(line); line = w; } else line = t;
      });
      out.push(line);
    });
    return out;
  }
  function fitBlock(font, text, w, h) {
    for (var size = 9; size >= 6; size -= 0.5) {
      var lh = font.heightAtSize(size) * 1.12, lines = wrapLines(font, text, size, w);
      if (lines.length * lh <= h) return { size: size, text: lines.join('\n'), rest: false };
    }
    size = 6; lh = font.heightAtSize(size) * 1.12; lines = wrapLines(font, text, size, w);
    var fit = Math.max(1, Math.floor(h / lh)), keep = lines.slice(0, fit - 1);
    keep.push('(continued on the last page)');
    return { size: size, text: keep.join('\n'), rest: true };
  }
  function daSize(L, f) { try { var da = f.acroField.getDefaultAppearance() || '', m = /([\d.]+)\s+Tf/.exec(da); return m ? +m[1] : 0; } catch (e) { return 0; } }
  function widgetPage(doc, w) {
    var pages = doc.getPages(), P = w.P();
    if (P) for (var i = 0; i < pages.length; i++) if (pages[i].ref === P || String(pages[i].ref) === String(P)) return i;
    var ref = doc.context.getObjectRef(w.dict);
    for (i = 0; i < pages.length; i++) { var an = pages[i].node.Annots(); if (!an) continue; for (var j = 0; j < an.size(); j++) if (String(an.get(j)) === String(ref)) return i; }
    return 0;
  }
  function dataUrlBytes(u) { return K().b64ToBytes(String(u).replace(/^data:[^,]*,/, '')); }

  /* Fill the original PDF. Returns { bytes, pages }. */
  /* Signatures of a note saved before they were kept with its answers: read them back out of the signed PDF.
     Signature pads are 600 x 180 images, so they are told apart from logos; each one is matched to its box by
     the paper form's signature field (PDF forms) or by the caption printed under it (designed notes). */
  VN.recoverSigs = async function (key, schema, bytes) {
    var sigItems = []; walk(schema, function (it) { if (it.t === 'sig' && it.f) sigItems.push(it); });
    if (!sigItems.length) return {};
    var J = await pdfJs(), pdf = await J.getDocument({ data: bytes.slice(0), isOffscreenCanvasSupported: false }).promise, OPS = J.OPS, imgs = [];
    function mul(a, b) { return [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]]; }
    function getObj(page, name) { return new Promise(function (res) { var objs = name.indexOf('g_') === 0 ? page.commonObjs : page.objs; try { objs.get(name, res); } catch (e) { res(null); } setTimeout(function () { res(null); }, 4000); }); }
    function toUrl(im) {
      var c = document.createElement('canvas'); c.width = im.width; c.height = im.height; var x = c.getContext('2d');
      if (im.bitmap) x.drawImage(im.bitmap, 0, 0);
      else if (im.data) {
        var d = x.createImageData(im.width, im.height), n = im.width * im.height, src = im.data;
        if (src.length === n * 4) d.data.set(src);
        else if (src.length === n * 3) for (var i = 0, j = 0; i < n; i++, j += 3) { d.data[i * 4] = src[j]; d.data[i * 4 + 1] = src[j + 1]; d.data[i * 4 + 2] = src[j + 2]; d.data[i * 4 + 3] = 255; }
        else return '';
        x.putImageData(d, 0, 0);
      } else return '';
      return c.toDataURL('image/png');
    }
    for (var pi = 1; pi <= pdf.numPages; pi++) {
      var page = await pdf.getPage(pi), ops = await page.getOperatorList(), ctm = [1, 0, 0, 1, 0, 0], stack = [];
      for (var i = 0; i < ops.fnArray.length; i++) {
        var fn = ops.fnArray[i], a = ops.argsArray[i];
        if (fn === OPS.save) stack.push(ctm.slice());
        else if (fn === OPS.restore) ctm = stack.pop() || [1, 0, 0, 1, 0, 0];
        else if (fn === OPS.transform) ctm = mul(ctm, a);
        else if (fn === OPS.paintImageXObject) {
          var im = await getObj(page, a[0]);
          if (!im || im.width !== 600 || im.height !== 180) continue;
          var url = toUrl(im); if (!url) continue;
          imgs.push({ page: pi, x: ctm[4], y: ctm[5], w: ctm[0], h: ctm[3], url: url, pg: page });
        }
      }
    }
    if (!imgs.length) return {};
    var out = {}, patientSig = sigItems.filter(function (it) { return it.patient; })[0], otherSig = sigItems.filter(function (it) { return !it.patient; })[0];
    if (schema.report) {
      // designed notes: the caption under the signature line says whose signature it is
      for (var k2 = 0; k2 < imgs.length; k2++) {
        var g = imgs[k2], tc = await g.pg.getTextContent(), bd = 1e9, best = '';
        var near = tc.items.filter(function (t) { var tx = t.transform[4], dy = g.y - t.transform[5]; return /\S/.test(t.str) && dy > 0 && dy < 22 && tx >= g.x - 20 && tx < g.x + g.w + 40; });
        near.forEach(function (t) { bd = Math.min(bd, g.y - t.transform[5]); });
        near.forEach(function (t) { if (Math.abs(g.y - t.transform[5] - bd) < 1.5) best += ' ' + t.str; });   // the whole caption line
        var it2 = best && /patient|responsible/i.test(best) ? patientSig : otherSig;
        if (it2 && !out[it2.f]) out[it2.f] = g.url;
      }
    } else {
      // paper forms: the signature sits inside its form field
      var src = await J.getDocument({ data: (await VN.source(key)).slice(0) }).promise, fields = [];
      for (var sp = 1; sp <= src.numPages; sp++) (await (await src.getPage(sp)).getAnnotations()).forEach(function (an) { if (an.fieldName) fields.push({ page: sp, f: an.fieldName, r: an.rect }); });
      imgs.forEach(function (g) {
        var cx = g.x + g.w / 2, cy = g.y + g.h / 2;
        sigItems.forEach(function (it) {
          if (out[it.f]) return;
          var fr = fields.filter(function (x) { return x.f === it.f && x.page === g.page; })[0];
          if (fr && cx >= fr.r[0] - 12 && cx <= fr.r[2] + 12 && cy >= fr.r[1] - 12 && cy <= fr.r[3] + 12) out[it.f] = g.url;
        });
      });
    }
    return out;
  };

  VN.build = async function (key, schema, V, sigs, opts) {
    opts = opts || {};
    if (schema.report) return VN.report(schema, V, sigs, opts);   // designed in the portal: drawn fresh, no paper PDF
    var L = await pdfLib(), src = await VN.source(key);
    var doc = await L.PDFDocument.load(src, { ignoreEncryption: true, updateMetadata: false });
    var form = doc.getForm(), font = await doc.embedFont(L.StandardFonts.Helvetica), bold = await doc.embedFont(L.StandardFonts.HelveticaBold);
    var out = outputValues(schema, V), items = fieldItems(schema), overflow = [], sigFields = [];
    form.getFields().forEach(function (f) {
      var name = f.getName(), v = out[name], it = items[name];
      try {
        if ((it && it.t === 'sig') || f instanceof L.PDFSignature) { sigFields.push(f); return; }
        if (f instanceof L.PDFTextField) {
          var s = v == null || v === false ? '' : String(v), ml = f.getMaxLength();
          if (it && it.t === 'body') s = '';
          if (ml && s.length > ml) s = s.slice(0, ml);
          if (!s) { f.setText(''); return; }
          var r = f.acroField.getWidgets()[0].getRectangle(), long = (it && it.kind === 'long') || f.isMultiline() || r.height > 30;
          if (long && !f.isCombed()) {
            f.enableMultiline();
            var fit = fitBlock(font, s, r.width - 6, r.height - 4);
            f.setText(fit.text); f.setFontSize(fit.size);
            if (fit.rest) overflow.push({ label: (it && it.l) || name, text: s });
          } else {
            var size = Math.min(daSize(L, f) || 10, 10), avail = r.width - 5, tw = font.widthOfTextAtSize(s, size);
            if (tw > avail) size = Math.max(5, size * avail / tw);
            if (font.widthOfTextAtSize(s, 5) > avail) overflow.push({ label: (it && it.l) || name, text: s });
            f.setText(s); f.setFontSize(Math.floor(size * 2) / 2);
          }
        } else if (f instanceof L.PDFCheckBox) {
          if (v) f.check(); else f.uncheck();
          // Draw the tick as lines, not with a font: forms made in Word/Acrobat often use a ZapfDingbats tick that some viewers can't show.
          try {
            f.acroField.getWidgets().forEach(function (w) {   // keep the square around the box
              var mk = w.getOrCreateAppearanceCharacteristics(); if (!mk.getBorderColor()) mk.setBorderColor([0, 0, 0]);
              var bs = w.getOrCreateBorderStyle(); if (!bs.getWidth()) bs.setWidth(1);
            });
            f.updateAppearances();
          } catch (e) { /* keep the form's own tick */ }
        }
        else if (f instanceof L.PDFRadioGroup) { if (v) f.select(String(v)); else f.clear(); }
        else if (f instanceof L.PDFDropdown) { if (v) { if (f.getOptions().indexOf(String(v)) === -1) f.enableEditing(); f.select(String(v)); } else f.clear(); }
        else if (f instanceof L.PDFOptionList) { if (v) f.select(String(v)); else f.clear(); }
      } catch (e) { /* a field the library cannot set is left as it is */ }
    });
    try { form.updateFieldAppearances(font); } catch (e) { /* keep going */ }
    var pages = doc.getPages();
    // signatures: drawn inside the signature box
    for (var i = 0; i < sigFields.length; i++) {
      var sf = sigFields[i], png = sigs && sigs[sf.getName()];
      var ws = sf.acroField.getWidgets();
      if (png) {
        var img = await doc.embedPng(dataUrlBytes(png));
        ws.forEach(function (w) {
          var r = w.getRectangle(), p = pages[widgetPage(doc, w)], sc = Math.min((r.width - 4) / img.width, (r.height - 2) / img.height);
          p.drawImage(img, { x: r.x + 2, y: r.y + 1, width: img.width * sc, height: img.height * sc });
        });
      }
      try { form.removeField(sf); } catch (e) { /* leave it */ }
    }
    // marks on a body diagram
    walk(schema, function (it) {
      if (it.t !== 'body' || !(V._marks && V._marks.length)) return;
      var p = pages[it.page || 0], x0 = it.rect[0], y1 = it.rect[3], w = it.rect[2] - it.rect[0], h = it.rect[3] - it.rect[1];
      V._marks.forEach(function (m, n) {
        var x = x0 + m.x * w, y = y1 - m.y * h, red = L.rgb(0.8, 0.12, 0.18);
        p.drawCircle({ x: x, y: y, size: 5.5, borderColor: red, borderWidth: 1.2, color: L.rgb(1, 1, 1), opacity: 0.85 });
        var t = String(n + 1); p.drawText(t, { x: x - bold.widthOfTextAtSize(t, 6.5) / 2, y: y - 2.3, size: 6.5, font: bold, color: red });
      });
      var legend = V._marks.map(function (m, n) { return (n + 1) + '. ' + (m.d || '(no description)'); }).join('\n');
      overflow.push({ label: 'Skin: marks on the body diagram', text: legend });
    });
    // cover marks printed inside a box (the ":" in the Optum time column) when an answer goes there
    if (schema.masks) Object.keys(schema.masks).forEach(function (f) { var m = schema.masks[f]; if (out[f] && pages[m[0]]) pages[m[0]].drawRectangle({ x: m[1], y: m[2], width: m[3], height: m[4], color: L.rgb(1, 1, 1) }); });
    try { form.flatten({ updateFieldAppearances: false }); } catch (e) { /* leave the fields in place */ }
    // continuation page(s) for text that did not fit
    if (overflow.length) {
      var W = 612, Hh = 792, M = 44, page, y;
      var newPage = function () {
        page = doc.addPage([W, Hh]); y = Hh - M;
        page.drawText((schema.pdfTitle || schema.title) + ' (continued)', { x: M, y: y, size: 14, font: bold, color: L.rgb(0.08, 0.1, 0.3) }); y -= 18;
        var who = [V[schema.meta && schema.meta.patient] ? 'Patient: ' + V[schema.meta.patient] : '', schema.meta && schema.meta.dob && V[schema.meta.dob] ? 'Date of birth: ' + fmtDate(V[schema.meta.dob]) : '', schema.meta && schema.meta.date && V[schema.meta.date] ? 'Visit date: ' + fmtDate(V[schema.meta.date]) : ''].filter(Boolean).join('     ');
        if (who) { page.drawText(who, { x: M, y: y, size: 9.5, font: font, color: L.rgb(0.25, 0.27, 0.4) }); y -= 10; }
        page.drawLine({ start: { x: M, y: y }, end: { x: W - M, y: y }, thickness: 0.8, color: L.rgb(0.6, 0.62, 0.8) }); y -= 20;
      };
      newPage();
      overflow.forEach(function (o) {
        if (y < M + 40) newPage();
        page.drawText(o.label, { x: M, y: y, size: 10.5, font: bold, color: L.rgb(0.08, 0.1, 0.3) }); y -= 15;
        wrapLines(font, o.text, 10, W - 2 * M).forEach(function (ln) { if (y < M) newPage(); page.drawText(ln, { x: M, y: y, size: 10, font: font, color: L.rgb(0.1, 0.1, 0.15) }); y -= 13.5; });
        y -= 10;
      });
    }
    // Some forms made in older Acrobat versions leave references to the boxes that flattening removed; drop them so every PDF reader opens the file cleanly.
    try {
      await doc.flush();   // write the signature images and fonts first, or they look "missing" to the clean-up
      var live = doc.context.indirectObjects, seen = new Set();
      var sweep = function (ob) {
        if (!ob || seen.has(ob)) return; seen.add(ob);
        if (ob instanceof L.PDFArray) { for (var ai = ob.size() - 1; ai >= 0; ai--) { var av = ob.get(ai); if (av instanceof L.PDFRef) { if (!live.has(av)) ob.remove(ai); } else sweep(av); } }
        else if (ob instanceof L.PDFDict) ob.entries().forEach(function (kv) { if (kv[1] instanceof L.PDFRef) { if (!live.has(kv[1])) ob.delete(kv[0]); } else sweep(kv[1]); });
      };
      doc.context.enumerateIndirectObjects().forEach(function (pair) { sweep(pair[1] instanceof L.PDFStream ? pair[1].dict : pair[1]); });
    } catch (e) { /* the file is still usable */ }
    doc.setTitle(schema.title + (opts.patient ? ' — ' + opts.patient : ''));
    doc.setProducer('CHCS Portal'); doc.setCreator('CHCS Portal'); doc.setAuthor(''); doc.setModificationDate(new Date());
    var bytes = await doc.save();
    return { bytes: bytes, pages: doc.getPageCount() };
  };

  /* Render PDF pages as images (preview of the output). */
  VN.renderPages = async function (bytes, host, maxW) {
    var L = await pdfJs(), pdf = await L.getDocument({ data: bytes.slice(0) }).promise;
    host.innerHTML = '';
    for (var i = 1; i <= pdf.numPages; i++) {
      var page = await pdf.getPage(i), base = page.getViewport({ scale: 1 }), sc = Math.min(2.2, (maxW || 900) / base.width) * (window.devicePixelRatio > 1 ? 1.5 : 1);
      var vp = page.getViewport({ scale: sc }), cv = document.createElement('canvas'); cv.width = vp.width; cv.height = vp.height; cv.className = 'vn-page';
      cv.setAttribute('aria-label', 'Page ' + i);
      await page.render({ canvasContext: cv.getContext('2d'), viewport: vp }).promise;
      host.appendChild(cv);
    }
    return pdf.numPages;
  };
  /* A piece of a page as an image (used for the body diagram). */
  VN.clip = async function (key, pageIndex, rect) {
    var L = await pdfJs(), pdf = await L.getDocument({ data: (await VN.source(key)).slice(0) }).promise, page = await pdf.getPage(pageIndex + 1), sc = 3;
    var vp = page.getViewport({ scale: sc }), cv = document.createElement('canvas'); cv.width = vp.width; cv.height = vp.height;
    await page.render({ canvasContext: cv.getContext('2d'), viewport: vp }).promise;
    var w = (rect[2] - rect[0]) * sc, h = (rect[3] - rect[1]) * sc, out = document.createElement('canvas'); out.width = w; out.height = h;
    out.getContext('2d').drawImage(cv, rect[0] * sc, (page.getViewport({ scale: 1 }).height - rect[3]) * sc, w, h, 0, 0, w, h);
    return out.toDataURL('image/png');
  };

  /* ------------------------------------------------------------------ reading an uploaded PDF: fields + labels → a form */
  VN.analyze = async function (bytes) {
    var L = await pdfLib(), J = await pdfJs();
    var doc = await L.PDFDocument.load(bytes, { ignoreEncryption: true }), form = doc.getForm(), fields = form.getFields();
    var pdf = await J.getDocument({ data: bytes.slice(0) }).promise, texts = [];
    for (var i = 1; i <= pdf.numPages; i++) {
      var tc = await (await pdf.getPage(i)).getTextContent();
      texts.push(tc.items.filter(function (t) { return t.str && t.str.trim(); }).map(function (t) { return { s: t.str.replace(/_{2,}/g, ' ').trim(), x: t.transform[4], y: t.transform[5], w: t.width, h: Math.abs(t.transform[3]) || 8 }; }).filter(function (t) { return t.s; }));
    }
    var widgets = [];
    fields.forEach(function (f) {
      var type = f instanceof L.PDFCheckBox ? 'check' : f instanceof L.PDFRadioGroup ? 'radio' : f instanceof L.PDFDropdown || f instanceof L.PDFOptionList ? 'select' : f instanceof L.PDFSignature ? 'sig' : f instanceof L.PDFTextField ? 'text' : '';
      if (!type || f instanceof L.PDFButton) return;
      var ws = f.acroField.getWidgets(); if (!ws.length) return;
      var r = ws[0].getRectangle();
      var tu = ''; try { var t = f.acroField.dict.get(L.PDFName.of('TU')); tu = t && t.decodeText ? t.decodeText() : ''; } catch (e) { tu = ''; }
      var w = { f: f.getName(), type: type, page: widgetPage(doc, ws[0]), x: r.x, y: r.y, w: r.width, h: r.height, tu: tu };
      if (type === 'radio') { w.opts = f.getOptions(); }
      if (type === 'select') { w.opts = f.getOptions(); }
      if (type === 'text') { w.multi = f.isMultiline(); }
      widgets.push(w);
    });
    function near(w) {
      var T = texts[w.page] || [], cy = w.y + w.h / 2, line = T.filter(function (t) { return Math.abs(t.y + t.h * 0.35 - cy) < Math.max(7, w.h / 2); });
      if (w.type === 'check' || w.type === 'radio') {
        var right = line.filter(function (t) { return t.x >= w.x + w.w - 3 && t.x < w.x + w.w + 160; }).sort(function (a, b) { return a.x - b.x; });
        if (right.length) return right[0].s;
      }
      var left = line.filter(function (t) { return t.x + t.w <= w.x + 6 && t.x + t.w > w.x - 220; }).sort(function (a, b) { return (b.x + b.w) - (a.x + a.w); });
      if (left.length) return left[0].s;
      var above = T.filter(function (t) { return t.y > w.y + w.h - 2 && t.y < w.y + w.h + 60 && t.x < w.x + w.w && t.x + t.w > w.x; }).sort(function (a, b) { return a.y - b.y; });
      if (above.length) return above[0].s;
      return '';
    }
    function nice(s) { return String(s || '').replace(/[:\s_#*\[\]\/]+$/, '').replace(/^[\[\]\s]+/, '').replace(/\s+/g, ' ').trim().slice(0, 70); }
    function lineText(w) { // the question printed before a short Yes / No box on the same line
      var T = texts[w.page] || [], cy = w.y + w.h / 2;
      var l = T.filter(function (t) { return Math.abs(t.y + t.h * 0.35 - cy) < Math.max(7, w.h / 2) && t.x + t.w <= w.x + 2 && t.x + t.w > w.x - 400; }).sort(function (a, b) { return (b.x + b.w) - (a.x + a.w); });
      var out = []; for (var i = 0; i < l.length && i < 4; i++) { if (/^(yes|no)\W*$/i.test(l[i].s)) continue; out.unshift(l[i].s); if (/\?\s*$|:\s*$/.test(l[i].s) || out.join(' ').length > 40) break; }
      return nice(out.join(' '));
    }
    function fromName(n) { return n.replace(/[_.]+/g, ' ').replace(/([a-z])([A-Z])/g, '$1 $2').replace(/\s+\d+$/, '').trim(); }
    widgets.forEach(function (w) {
      var lab = nice(w.tu) || nice(near(w));
      if (!lab || /^(text|check ?box|field)\s*\d*$/i.test(lab)) lab = nice(near(w)) || fromName(w.f);
      if (/^(text|check ?box)\s*\d*$/i.test(lab)) lab = w.type === 'check' ? 'Check box' : 'Text';
      if (w.type === 'check' && /^(yes|no|n\/a)\b/i.test(lab)) { var q = lineText(w); if (q) lab = q + ': ' + lab.replace(/\W+$/, '').split(/\s/)[0]; }
      w.l = lab;
    });
    var schema = { steps: [], meta: {} }, byPage = {};
    // reading order: page, then line (boxes within 6 pt are on the same line), then left to right
    widgets.sort(function (a, b) { var ya = a.y + a.h / 2, yb = b.y + b.h / 2; return a.page - b.page || (Math.abs(ya - yb) > 6 ? yb - ya : a.x - b.x); });
    widgets.forEach(function (w) {
      var it;
      if (w.type === 'check') it = { t: 'check', f: w.f, l: w.l };
      else if (w.type === 'radio') it = { t: 'pradio', f: w.f, l: w.l, o: w.opts.map(function (o) { return [o, o]; }) };
      else if (w.type === 'select') it = { t: 'select', f: w.f, l: w.l, o: w.opts };
      else if (w.type === 'sig' || /sign/i.test(w.f + ' ' + w.l) && w.type === 'text' && !/date/i.test(w.l)) it = { t: 'sig', f: w.f, l: w.l || 'Signature' };
      else {
        it = { t: 'text', f: w.f, l: w.l };
        if (/date|d\.o\.b|dob|birth/i.test(w.l)) it.kind = 'date';
        else if (/\btime\b/i.test(w.l) && w.w < 120) it.kind = 'time';
        else if (w.multi || w.h > 30) it.kind = 'long';
        if (w.w < 120 && !it.kind) it.w = 'half';
      }
      (byPage[w.page] = byPage[w.page] || []).push(it);
    });
    // patient name / DOB printed on every page: ask once
    var first = {};
    Object.keys(byPage).forEach(function (p) {
      byPage[p] = byPage[p].filter(function (it) {
        if (it.t !== 'text') return true;
        var kind = /patient('?s)?\s*name|name of patient|^patient$|^name$/i.test(it.l) ? 'patient' : /date of birth|d\.?o\.?b|birth ?date/i.test(it.l) ? 'dob' : /visit date|date of (visit|service)/i.test(it.l) ? 'date' : '';
        if (!kind) return true;
        if (!first[kind]) { first[kind] = it; schema.meta[kind] = it.f; if (kind === 'patient') { it.req = 1; it.list = 'patients'; } if (kind === 'date') { it.req = 1; it.def = 'today'; } return true; }
        (first[kind].copy = first[kind].copy || []).push(it.f); return false;
      });
    });
    Object.keys(byPage).sort(function (a, b) { return a - b; }).forEach(function (p) { schema.steps.push({ title: 'Page ' + (+p + 1), icon: 'sheet', items: byPage[p] }); });
    return { schema: schema, pages: doc.getPageCount(), fields: widgets.length };
  };

  /* ------------------------------------------------------------------ the assessment notes (Infusion, Nurse Visit, Wound Care, Respiratory, SOC, Recert, Homebound)
     The agency's assessment form keeps making the PDF (so it looks exactly as before). It is opened hidden, and its pages are
     read into the same clean step-by-step screens as the Optum note. Every answer is written straight into the hidden form. */
  var HTML_TITLES = { wound_care: 'Wound Care', respiratory: 'Respiratory', nurse_visit: 'Nurse Visit', recert: 'Recertification', homebound: 'Homebound' };
  VN.htmlKeys = Object.keys(HTML_TITLES).filter(function (k) { return k !== 'nurse_visit'; });   // Nurse Visit is a native note now; the old form only opens notes made with it
  var SKIP_IDS = { 'chk-soc': 1, 'chk-recert': 1, 'chk-homebound': 1, 'chk-followup': 1, 'select-followup': 1 };
  function clean(s) { return String(s || '').replace(/\s+/g, ' ').replace(/^[\s|•:,–-]+|[\s|•,–-]+$/g, '').trim(); }
  function lastPart(s) { var p = clean(s).split('|'); return clean(p[p.length - 1]).replace(/:+$/, '').trim(); }
  function titleCase(s) { s = clean(s); if (s !== s.toUpperCase()) return s; return s.toLowerCase().replace(/(^|[\s/(&-])([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); }).replace(/\b(Iv|Picc|Cvad|Snv|Prn|Adl|Adls|Dme|Hha|Rn|Lpn|O2|Ns|Bp|Cbc|Bmp|Cmp|Npwt|Copd|Chf|Ptinr|Inr|Mrn|Dob|Sob|Uti|Gi|Gu|Heent)\b/g, function (w) { return w.toUpperCase(); }); }

  // a section title without the counters, notes and check boxes that sit inside it
  function headText(el) {
    var c = el.cloneNode(true);
    Array.prototype.forEach.call(c.querySelectorAll('label, input, select, small, .char-counter, [class*="count"]'), function (x) { if (x.parentNode) x.parentNode.removeChild(x); });
    var t = clean(c.textContent || el.textContent).replace(/\([^)]*\)/g, '').replace(/\*/g, '').replace(/\b\d+\s*\/\s*\d+\b/g, '').replace(/^\d+[.)]\s*/, '').replace(/\s+N\/A$/i, '');
    return clean(t);
  }
  function isControl(el) { return el.matches('input, select, textarea, [contenteditable="true"]'); }
  function extractForm(d, pageIds) {
    var steps = [], step = null, map = {}, n = 0, sig = false, radios = {}, prevGroupTd = null, prevGroup = null;
    var between = function (a, b) { var r = d.createRange(); try { if (a) r.setStartAfter(a); else r.setStart(b.parentNode.closest('div, td, li, p') || b.parentNode, 0); r.setEndBefore(b); return r.toString(); } catch (e) { return ''; } };
    function newStep(title, pid) { step = { title: titleCase(title) || 'Notes', icon: 'sheet', page: pid, items: [] }; steps.push(step); prevGroup = null; }
    function node(el) { var l = el.closest('label'); return l && l.contains(el) && !l.matches('.wound-map-top label') ? l : el; }
    pageIds.forEach(function (pid) {
      var page = d.getElementById(pid); if (!page) return;
      if (!step) newStep('Visit', pid);
      var all = page.querySelectorAll('.section-head, td.bg-gray, input, select, textarea, [contenteditable="true"], .signature-trigger-box, .wound-map-stage');
      var line = null, group = null, lastNode = null, lastCheck = null;
      function flush() {
        if (!group || !group.items.length) { group = null; return; }
        var td = line && (line.closest('table') || line.closest('td'));
        if (!group.l && prevGroup && td && td === prevGroupTd) prevGroup.items = prevGroup.items.concat(group.items);
        else if (group.items.length === 1 && group.items[0].t !== 'check' && group.items[0].t !== 'radio') { var it = group.items[0]; if (!it.l) it.l = group.l || 'Notes'; step.items.push(it); prevGroup = null; }
        else { step.items.push(group); prevGroup = group; prevGroupTd = td; }
        group = null;
      }
      Array.prototype.forEach.call(all, function (el) {
        if (el.closest('.header-table')) return;
        if (el.matches('.section-head')) { flush(); line = null; var t = headText(el); if (step.items.length) newStep(t, pid); else { step.title = titleCase(t); step.page = pid; } return; }
        if (el.matches('td.bg-gray')) { flush(); line = null; step.items.push({ t: 'head', l: titleCase(el.textContent) }); return; }
        if (el.matches('.signature-trigger-box')) { flush(); line = null; if (!sig) { sig = true; step.items.push({ t: 'sig', f: '_sig', l: 'Nurse signature', req: 1, nurse: true }); } return; }
        if (el.matches('.wound-map-stage')) { flush(); line = null; step.items.push({ t: 'wound', l: 'Body map: tap where the wound is' }); return; }
        if (!isControl(el) || el.closest('.wound-map-stage')) return;
        var tbl = el.closest('table');
        if (tbl && tbl.tHead && tbl.tHead.querySelectorAll('th').length > 2 && el.closest('tbody')) {
          if (tbl.getAttribute('data-vn-rows')) return;
          tbl.setAttribute('data-vn-rows', '1'); flush(); line = null;
          var cols = Array.prototype.map.call(tbl.tHead.querySelectorAll('th'), function (th) { var t2 = titleCase(clean(th.textContent).replace(/^\(|\)$/g, '')); return [t2.length > 40 ? t2.slice(0, 40) + '…' : t2]; });
          var rows = [];
          Array.prototype.forEach.call(tbl.tBodies[0].rows, function (tr) {
            var r2 = Array.prototype.map.call(tr.cells, function (td) { var c2 = td.querySelector('input, textarea, select'); if (!c2) return null; var f2 = 'h' + (n++); c2.setAttribute('data-vnf', f2); map[f2] = c2; return f2; });
            if (r2.some(Boolean)) rows.push(r2.map(function (f2) { return f2 || ''; }));
          });
          step.items.push({ t: 'rows', l: step.title, cols: cols.slice(0, rows[0] ? rows[0].length : cols.length), rows: rows });
          return;
        }
        if (el.type === 'hidden' || el.type === 'button' || el.type === 'submit' || SKIP_IDS[el.id] || el.classList.contains('nurse-sig-date-elem')) return;
        if ((el.classList.contains('patient-name-sync') && el.id !== 'patient-name-field') || (el.classList.contains('mrn-sync') && el.id !== 'mrn-field')) return;
        if (el.closest('[contenteditable="true"]') && el.getAttribute('contenteditable') !== 'true') return;
        var ln = el.closest('.wound-map-top > div') || (el.parentNode.closest ? el.parentNode.closest('div, td, li, p') : null) || page;
        if (ln !== line) { flush(); line = ln; lastNode = null; lastCheck = null; group = { t: 'group', l: '', items: [] }; }
        var f = 'h' + (n++); el.setAttribute('data-vnf', f); map[f] = el;
        var me = node(el), pre = between(lastNode, me), it;
        if (!group.items.length) { group.l = lastPart(pre); if (/^(yes|no)$/i.test(group.l)) group.l = ''; }
        if (el.type === 'checkbox' || el.type === 'radio') {
          var lab = clean(me !== el ? me.textContent : '') || clean(el.nextSibling && el.nextSibling.textContent) || clean(el.value) || 'Yes';
          lab = lab.replace(/:$/, '');
          if (el.type === 'radio') {
            var key = el.name + '|' + pid;
            if (radios[key] && group.items.indexOf(radios[key]) !== -1) radios[key].o.push([f, lab]);
            else { it = radios[key] = { t: 'radio', l: group.items.length ? lastPart(pre) || group.l : group.l, o: [[f, lab]] }; if (it.l === group.l && !group.items.length) group.l = ''; group.items.push(it); }
          } else { it = { t: 'check', f: f, l: lab, chip: true }; group.items.push(it); lastCheck = it; }
        } else {
          var label = group.items.length ? lastPart(pre) : '', prevIt = group.items[group.items.length - 1];
          if (prevIt && prevIt.suffix && label.indexOf(prevIt.suffix) === 0) label = clean(label.slice(prevIt.suffix.length));
          if (!group.items.length && group.l) { label = group.l; if (!/^(td|li)$/i.test(ln.tagName) || ln.querySelectorAll('input,select,textarea,[contenteditable="true"]').length === 1) group.l = ''; }
          if (!label && lastCheck && group.items[group.items.length - 1] === lastCheck) label = lastCheck.l;
          if (!label) { var lb = el.closest('label'); label = lb ? clean(lb.textContent) : ''; }
          if (!label && el.previousElementSibling && el.previousElementSibling.tagName === 'LABEL') label = clean(el.previousElementSibling.textContent);
          label = label.replace(/\*$/, '').replace(/:$/, '');
          if (el.matches('[contenteditable="true"]')) it = { t: 'text', f: f, l: label || 'Notes', kind: 'long', rows: 5, html: true };
          else if (el.tagName === 'SELECT') it = { t: 'select', f: f, l: label || 'Choose', o: Array.prototype.map.call(el.options, function (o) { return o.text; }) };
          else {
            it = { t: 'text', f: f, l: label || el.placeholder || 'Details' };
            if (el.type === 'date') it.kind = 'date'; else if (el.type === 'time') it.kind = 'time'; else if (el.type === 'number') it.kind = 'num';
            else if (el.tagName === 'TEXTAREA') it.kind = 'long';
            if (el.placeholder && it.l !== el.placeholder) it.ph = el.placeholder;
            if (el.readOnly) it.ro = 1;
            if (el.required) it.req = 1;
            var nxt = el.nextSibling && el.nextSibling.nodeType === 3 ? clean(el.nextSibling.textContent).split('|')[0].trim() : '';
            if (nxt && nxt.length <= 24 && !/:$/.test(nxt)) it.suffix = nxt;
            if (it.kind === 'num' || it.kind === 'time' || it.kind === 'date' || it.suffix || (el.style.width && parseFloat(el.style.width) <= 12 && /%$/.test(el.style.width))) it.w = 'half';
          }
          group.items.push(it); lastCheck = null;
        }
        lastNode = me;
      });
      flush();
    });
    // tiny sections join the one before them (fewer, fuller steps)
    var out = [];
    steps.forEach(function (s) {
      var count = 0; s.items.forEach(function (it) { count += it.items ? it.items.length : (it.t === 'head' ? 0 : 1); });
      if (!count) return;
      var prev = out[out.length - 1];
      if (prev && prev.page === s.page && (count < 4 || prev.count < 4)) { prev.items.push({ t: 'head', l: s.title }); prev.items = prev.items.concat(s.items); prev.count += count; if (prev.count2 === undefined) prev.title = prev.title; }
      else { s.count = count; out.push(s); }
    });
    var split = [];
    out.forEach(function (s2) {
      var size = function (it) { return it.items ? it.items.length : (it.t === 'head' ? 0 : 1); };
      if (s2.count <= 45) { split.push(s2); return; }
      var part = null, n2 = 0, k2 = 0;
      s2.items.forEach(function (it) {
        if (!part || (n2 >= 30 && (it.t === 'head' || it.t === 'group'))) { k2++; var sub = it.l && it.l !== s2.title ? clean(clean(it.l).replace(/^\d+[.)]\s*/, '').split(':')[0]) : ''; part = { title: k2 === 1 ? s2.title : (sub ? sub : s2.title + ' (' + k2 + ')'), icon: s2.icon, page: s2.page, items: [] }; split.push(part); n2 = 0; }
        part.items.push(it); n2 += size(it);
      });
    });
    // two steps with the same name: the second is named after what it starts with
    split.forEach(function (s2, i) {
      if (!i || s2.title !== split[i - 1].title) return;
      var first = s2.items.find(function (it) { return it.l && (it.t === 'group' || it.t === 'head'); });
      s2.title = first ? clean(clean(first.l).replace(/^\d+[.)]\s*/, '').split(':')[0]) : s2.title + ' (continued)';
    });
    var pn = d.getElementById('patient-name-field');
    split.forEach(function (s2) { s2.items.forEach(function walkIt(it) { if (pn && it.f === pn.getAttribute('data-vnf')) { it.list = 'patients'; it.req = 1; } (it.items || []).forEach(walkIt); }); });
    return { steps: split, map: map };
  }

  /* Open the assessment form hidden and wire it to the clean screens. Resolves to { schema, backend }. */
  VN.htmlNote = function (key, prefill) {
    return new Promise(function (resolve, reject) {
      var fr = document.createElement('iframe');
      fr.setAttribute('aria-hidden', 'true'); fr.setAttribute('data-vn-hidden', '1'); fr.tabIndex = -1; fr.title = 'Assessment form (hidden)';
      fr.style.cssText = 'position:fixed;left:-12000px;top:0;width:1100px;height:1400px;border:0;pointer-events:none;';
      fr.src = K().ASSET + 'forms/patient-assessment.html?portal=1&engine=1';
      var timer = setTimeout(function () { reject(new Error('The assessment form took too long to open. Check your connection and try again.')); }, 45000);
      fr.onload = function () {
        clearTimeout(timer);
        try {
          var w = fr.contentWindow, d = fr.contentDocument, A = w.CHCSFormAPI;
          if (!A) throw new Error('The assessment form is out of date. Reload the page.');
          if (prefill) try { prefill(fr); } catch (e) { /* optional */ }
          A.setNote(key);
          var pages = A.visiblePageIds(), ex = extractForm(d, pages), map = ex.map;
          var schema = { key: key, title: HTML_TITLES[key] + ' note', pdfTitle: 'Patient Assessment Form', html: true, notePages: A.notePages(key), steps: ex.steps, meta: { patient: idOf('patient-name-field'), date: idOf('patient-date-field'), dob: idOf('dob-field'), mrn: idOf('mrn-field'), start: onPage('-visit-start'), end: onPage('-visit-end') } };
          function idOf(id) { var el = d.getElementById(id); return el && el.getAttribute('data-vnf'); }
          function onPage(cls) { for (var pi = 0; pi < pages.length; pi++) { var pg = d.getElementById(pages[pi]), el = pg && pg.querySelector('[class*="' + cls + '"]'); if (el && el.getAttribute('data-vnf')) return el.getAttribute('data-vnf'); } return null; }
          function fire(el) { el.dispatchEvent(new w.Event('input', { bubbles: true })); el.dispatchEvent(new w.Event('change', { bubbles: true })); }
          var backend = {
            frame: fr, api: A, doc: d,
            read: function () {
              var V = {};
              Object.keys(map).forEach(function (f) {
                var el = map[f];
                if (el.type === 'checkbox' || el.type === 'radio') { if (el.checked) V[f] = true; }
                else if (el.matches('[contenteditable="true"]')) { var t = el.innerText.replace(/ /g, ' ').trim(); if (t) V[f] = t; }
                else if (el.tagName === 'SELECT') { var o = el.options[el.selectedIndex]; if (o && el.value) V[f] = o.text; }
                else if (el.value) V[f] = el.value;
              });
              return V;
            },
            set: function (f, v) {
              var el = map[f]; if (!el) return;
              if (el.id === 'patient-name-field') { A.setPatientName(v || ''); return; }
              if (el.type === 'checkbox' || el.type === 'radio') el.checked = !!v;
              else if (el.matches('[contenteditable="true"]')) el.innerText = v || '';
              else if (el.tagName === 'SELECT') { var idx = Array.prototype.findIndex.call(el.options, function (o) { return o.text === v; }); el.selectedIndex = idx < 0 ? 0 : idx; }
              else el.value = v == null || v === true ? '' : v;
              fire(el);
            },
            apply: function (data) { return A.apply(data, null); },   // templates hold the whole note
            templateData: function () { return A.collect(null); },
            noteData: function () { return A.collect(null); },
            build: async function (V, sigs) {
              A.sign((sigs && sigs._sig) || null, V._sigName || '', V._sigEmail || '');
              A.afterChange();
              var r = await A.pdf();
              return { bytes: r.bytes, pages: r.pages, filename: r.filename };
            },
            wound: A,
            close: function () { if (fr.parentNode) fr.parentNode.removeChild(fr); }
          };
          resolve({ schema: schema, backend: backend });
        } catch (e) { reject(e); }
      };
      document.body.appendChild(fr);
    });
  };

  /* ------------------------------------------------------------------ designed report (notes made in the portal, not on a paper PDF)
     Draws a clean, branded PDF from the note's steps and answers: header with the logo, a patient banner on every page,
     section bars, two-column fields, tick boxes, tables, scores, consent text and signatures. */
  function scoreOf(it, V) {
    var t = 0; (it.of || []).forEach(function (p) { if (V[p[0]]) t += +p[1] || 0; });
    if (it.add) it.add.forEach(function (f) { var n = parseFloat(V[f]); if (isFinite(n)) t += n; });
    var band = (it.bands || []).find(function (b) { return t >= b[0] && t <= b[1]; });
    return { total: t, band: band ? band[2] : '', tone: band ? band[3] : '' };
  }
  VN.scoreOf = scoreOf;
  VN.report = async function (schema, V, sigs, opts) {
    var L = await pdfLib(), doc = await L.PDFDocument.create();
    var font = await doc.embedFont(L.StandardFonts.Helvetica), bold = await doc.embedFont(L.StandardFonts.HelveticaBold), ital = await doc.embedFont(L.StandardFonts.HelveticaOblique);
    var logo = null; try { var lr = await fetch(K().ASSET + 'assets/logo.png'); if (lr.ok) logo = await doc.embedPng(new Uint8Array(await lr.arrayBuffer())); } catch (e) { logo = null; }
    var NAVY = L.rgb(0.09, 0.11, 0.33), ORANGE = L.rgb(0.89, 0.4, 0.11), GREY = L.rgb(0.42, 0.44, 0.55), INK = L.rgb(0.08, 0.08, 0.12), LINE = L.rgb(0.82, 0.84, 0.9), SOFT = L.rgb(0.94, 0.95, 0.98), WHITE = L.rgb(1, 1, 1);
    var W = 612, H = 792, M = 40, CW = W - 2 * M, page, y, pages = [];
    var meta = schema.meta || {}, safe = function (s) { return String(s == null ? '' : s).replace(/[^\x20-\x7E\xA0-\xFF\n]/g, function (c) { return ({ '–': '-', '—': '-', '‘': "'", '’': "'", '“': '"', '”': '"', '•': '-', '≤': '<=', '≥': '>=', '°': '°' })[c] || ''; }); };
    var fmt = function (it, v) { if (v == null || v === '' || v === true) return ''; if (it && it.kind === 'date') return fmtDate(v); if (it && it.kind === 'time') return fmtTime(v); return safe(v) + (it && it.suffix ? ' ' + it.suffix : ''); };
    var items = fieldItems(schema);
    function txt(t, x, yy, size, f, color) { page.drawText(safe(t), { x: x, y: yy, size: size, font: f || font, color: color || INK }); }
    function wrap(t, size, width, f) { return wrapLines(f || font, safe(t), size, width); }
    function header() {
      page = doc.addPage([W, H]); pages.push(page);
      if (logo) { var lh = 34, lw = lh * logo.width / logo.height; page.drawImage(logo, { x: M, y: H - 56, width: lw, height: lh }); }
      var lx = M + 42;
      txt('COMPLETE HOME CARE SERVICES, INC.', lx, H - 36, 10, bold, NAVY);
      txt('117-03 203rd Street, St. Albans, NY 11412  -  (718) 528-5493', lx, H - 48, 7.2, font, GREY);
      var t1 = safe(schema.pdfTitle || schema.title), tw = bold.widthOfTextAtSize(t1, 13);
      txt(t1, W - M - tw, H - 38, 13, bold, NAVY);
      if (schema.pdfSub) { var t2 = safe(schema.pdfSub), w2 = font.widthOfTextAtSize(t2, 7.5); txt(t2, W - M - w2, H - 49, 7.5, font, GREY); }
      page.drawRectangle({ x: M, y: H - 80, width: CW, height: 20, color: SOFT, borderColor: LINE, borderWidth: 0.6 });
      var bits = [['Patient', V[meta.patient]], ['DOB', meta.dob && V[meta.dob] ? fmtDate(V[meta.dob]) : ''], ['ID #', meta.id && V[meta.id]], ['Visit date', meta.date && V[meta.date] ? fmtDate(V[meta.date]) : '']];
      var bx = M + 8;
      bits.forEach(function (b) { if (!b[1] && b[0] !== 'Patient') return; txt(b[0] + ':', bx, H - 73.5, 7.5, font, GREY); var lw2 = font.widthOfTextAtSize(b[0] + ': ', 7.5); txt(b[1] || '', bx + lw2, H - 73.5, 8.5, bold, INK); bx += lw2 + bold.widthOfTextAtSize(safe(b[1] || ''), 8.5) + 22; });
      y = H - 96;
    }
    function ensure(h) { if (y - h < M + 22) header(); }
    function section(t) {
      ensure(96);   // keep the heading with the start of its content
      page.drawRectangle({ x: M, y: y - 16, width: CW, height: 18, color: NAVY });
      page.drawRectangle({ x: M, y: y - 16, width: 4, height: 18, color: ORANGE });
      txt(String(t).toUpperCase(), M + 10, y - 11, 9.5, bold, WHITE);
      y -= 26;
    }
    function subhead(t) {
      ensure(58); txt(t, M, y - 9, 9.5, bold, NAVY);
      page.drawLine({ start: { x: M, y: y - 12.5 }, end: { x: W - M, y: y - 12.5 }, thickness: 0.6, color: LINE }); y -= 18;
    }
    function box(x, yy, on, round) {
      if (round) { page.drawCircle({ x: x + 3.6, y: yy + 3.2, size: 3.6, borderColor: on ? ORANGE : GREY, borderWidth: 0.8, color: WHITE }); if (on) page.drawCircle({ x: x + 3.6, y: yy + 3.2, size: 1.9, color: ORANGE }); return; }
      page.drawRectangle({ x: x, y: yy - 0.4, width: 7.2, height: 7.2, borderColor: on ? ORANGE : GREY, borderWidth: 0.8, color: on ? ORANGE : WHITE });
      if (on) page.drawSvgPath('M1.4 3.8 L3 5.5 L6 1.6', { x: x, y: yy + 7.2 - 0.4, borderColor: WHITE, borderWidth: 1.2 });
    }
    // short fields in a grid of 3 (or 2) columns: small grey label over the answer
    var grid = [];
    function flushGrid() {
      if (!grid.length) return;
      var cols = 3, cw = (CW - (cols - 1) * 12) / cols, i = 0;
      while (i < grid.length) {
        var row = [], span = 0;
        while (i < grid.length && span + grid[i].span <= cols) { row.push(grid[i]); span += grid[i].span; i++; }
        if (!row.length) { row.push(grid[i]); i++; }
        var hs = row.map(function (g) { return wrap(g.v || '-', 9, g.span * cw + (g.span - 1) * 12 - 2).length; }), rh = 12 + Math.max.apply(null, hs) * 11;
        ensure(rh + 4);
        var x = M;
        row.forEach(function (g, k) {
          var w = g.span * cw + (g.span - 1) * 12;
          txt(g.l, x, y - 7, 6.8, font, GREY);
          wrap(g.v || '-', 9, w - 2).forEach(function (ln, j) { txt(ln, x, y - 18 - j * 11, 9, g.v ? bold : font, g.v ? INK : LINE); });
          page.drawLine({ start: { x: x, y: y - rh + 2 }, end: { x: x + w, y: y - rh + 2 }, thickness: 0.4, color: LINE });
          x += w + 12;
        });
        y -= rh + 4;
      }
      grid = [];
    }
    function field(it) {
      var v = fmt(it, V[it.f]);
      if (it.kind === 'long') { flushGrid(); para(it.l, v); return; }
      grid.push({ l: safe(it.l), v: v, span: it.w === 'half' || it.w === 'third' ? 1 : it.w === 'twothirds' ? 2 : (v.length > 34 || it.l.length > 34 ? 3 : 1) });
    }
    function para(label, v) {
      var lines = wrap(v || '-', 9, CW - 12);
      ensure(16 + Math.min(lines.length, 6) * 11.5);
      txt(label, M, y - 7, 6.8, font, GREY); y -= 12;
      lines.forEach(function (ln) { ensure(13); txt(ln, M + 6, y - 8, 9, v ? font : font, v ? INK : LINE); y -= 11.5; });
      y -= 5;
    }
    function choices(label, opts, round, extra) {
      flushGrid();
      var x = M, lineH = 12.5;
      ensure(28);
      // short question with a few answers: one line, answers lined up in a column
      var ow = opts.reduce(function (sum, o) { return sum + 11 + font.widthOfTextAtSize(safe(o[0]), 8.5) + 12; }, 0);
      if (label && !extra && bold.widthOfTextAtSize(safe(label), 8.5) < 290 && ow < CW - 300) {
        ensure(15); txt(label, M, y - 8, 8.5, bold, INK); x = M + 300;
        opts.forEach(function (o) { var lt = safe(o[0]); box(x, y - 8.5, o[1], round); txt(lt, x + 11, y - 8, 8.5, o[1] ? bold : font, o[1] ? INK : GREY); x += 11 + font.widthOfTextAtSize(lt, 8.5) + 12; });
        page.drawLine({ start: { x: M, y: y - 12 }, end: { x: W - M, y: y - 12 }, thickness: 0.3, color: LINE });
        y -= 15; return;
      }
      if (label) { wrap(label, 8.5, CW, bold).forEach(function (ln) { ensure(14); txt(ln, M, y - 8, 8.5, bold, INK); y -= 11.5; }); }
      y -= 2;
      opts.forEach(function (o) {
        var lt = safe(o[0]), w = 11 + font.widthOfTextAtSize(lt, 8.5) + 12;
        if (x + w > W - M) { x = M; y -= lineH; ensure(lineH); }
        box(x, y - 8, o[1], round); txt(lt, x + 11, y - 7.5, 8.5, o[1] ? bold : font, o[1] ? INK : GREY);
        x += w;
      });
      y -= lineH + (extra ? 0 : 3);
      if (extra) { txt(extra, M + 11, y - 6, 8.5, ital, INK); y -= 14; }
    }
    function table(label, cols, rows) {
      flushGrid();
      var filled = rows.filter(function (r) { return r.some(function (f) { return f && V[f]; }); });
      if (label) { ensure(30); txt(label, M, y - 8, 8.5, bold, INK); y -= 13; }
      if (!filled.length) { txt('None recorded', M + 6, y - 7, 8.5, ital, GREY); y -= 15; return; }
      var n = cols.length, cw = CW / n;
      var headH = 14;
      var drawHead = function () { page.drawRectangle({ x: M, y: y - headH, width: CW, height: headH, color: SOFT }); cols.forEach(function (c, i) { txt(wrap(c[0], 7, cw - 6, bold)[0] || '', M + i * cw + 3, y - 9.5, 7, bold, NAVY); }); y -= headH; };
      ensure(headH + 16); drawHead();
      filled.forEach(function (r) {
        var cells = r.map(function (f, i) { return wrap(f ? fmt({ kind: cols[i][1] }, V[f]) : '', 8, cw - 6); }), rh = 6 + Math.max(1, Math.max.apply(null, cells.map(function (c) { return c.length; }))) * 10;
        if (y - rh < M + 22) { header(); drawHead(); }
        cells.forEach(function (c, i) { c.forEach(function (ln, j) { txt(ln, M + i * cw + 3, y - 9 - j * 10, 8, font, INK); }); });
        page.drawLine({ start: { x: M, y: y - rh }, end: { x: W - M, y: y - rh }, thickness: 0.4, color: LINE });
        y -= rh;
      });
      y -= 8;
    }
    async function signature(it) {
      flushGrid(); ensure(62);
      var png = sigs && sigs[it.f];
      if (png) { var img = await doc.embedPng(dataUrlBytes(png)), sc = Math.min(170 / img.width, 40 / img.height); page.drawImage(img, { x: M + 4, y: y - 44, width: img.width * sc, height: img.height * sc }); }
      page.drawLine({ start: { x: M, y: y - 46 }, end: { x: M + 220, y: y - 46 }, thickness: 0.7, color: INK });
      var who = it.nurse ? (V._sigName || '') : (it.patient && V._noPatientSig ? 'Patient unable to sign' : (it.nameField ? V[it.nameField] || '' : ''));
      txt(safe(it.l) + (who ? ':  ' + who : ''), M, y - 55, 7.5, font, GREY);
      if (png) txt('Signed ' + new Date().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' }), M + 250, y - 55, 7.5, font, GREY);
      y -= 66;
    }
    var imgCache = {};
    async function sigImage(f) { var png = sigs && sigs[f]; if (!png) return null; if (!imgCache[f]) imgCache[f] = await doc.embedPng(dataUrlBytes(png)); return imgCache[f]; }
    async function sigBlock(x, w, f, caption, name) {
      var img = await sigImage(f);
      if (img) { var sc = Math.min((w - 10) / img.width, 34 / img.height); page.drawImage(img, { x: x + 4, y: y - 38, width: img.width * sc, height: img.height * sc }); }
      page.drawLine({ start: { x: x, y: y - 40 }, end: { x: x + w, y: y - 40 }, thickness: 0.7, color: INK });
      txt(caption, x, y - 49, 7, font, GREY);
      if (name) txt(name, x, y - 58, 7.5, bold, INK);
    }
    async function sigRef(it) {
      flushGrid(); ensure(74);
      var when = V[it.dateField || ''] || V[meta.date] || '', date = when ? fmtDate(when) : '';
      var pname = V._noPatientSig ? 'Patient unable to sign' : (V.sig_patient_name ? V.sig_patient_name + (V.sig_patient_rel ? ' (' + V.sig_patient_rel + ')' : '') : (V[meta.patient] || ''));
      var colW = it.witness ? (CW - 30) / 2 : CW * 0.55;
      await sigBlock(M, colW, it.of, safe(it.l || 'Patient / responsible party signature') + (date ? '   -   Date ' + date : ''), safe(it.of === 'sig_nurse' ? (V._sigName || '') : pname));
      if (it.witness) await sigBlock(M + colW + 30, colW, it.witness, safe(it.wl || 'Complete Home Care Services representative') + (date ? '   -   Date ' + date : ''), safe(V._sigName || ''));
      y -= 68;
    }
    function naLine(it) {
      if (it.t === 'group') { if (it.l) subhead(it.l); ensure(15); txt('Not assessed at this visit', M, y - 8, 8.5, ital, GREY); y -= 16; return; }
      ensure(15);
      var lab = safe(it.l || ''), lines = wrap(lab, 8.5, 290, bold);
      lines.forEach(function (ln, i) { txt(ln, M, y - 8 - i * 10.5, 8.5, bold, INK); });
      txt('Not assessed', M + 300, y - 8, 8.5, ital, GREY);
      var h = Math.max(1, lines.length) * 10.5 + 4;
      page.drawLine({ start: { x: M, y: y - h }, end: { x: W - M, y: y - h }, thickness: 0.3, color: LINE });
      y -= h + 3;
    }
    async function walkItems(list) {
      for (var i = 0; i < list.length; i++) {
        var it = list[i];
        if (it.hide || it.noPrint) continue;
        if (it.show && !V[it.show]) continue;
        if (it.naKey && V[it.naKey]) { flushGrid(); naLine(it); continue; }
        if (it.t === 'group') { flushGrid(); if (it.l) subhead(it.l); await walkItems(it.items); flushGrid(); continue; }
        if (it.t === 'head') { flushGrid(); subhead(it.l); continue; }
        if (it.t === 'note') { flushGrid(); if (it.print) { wrap(it.text, 8.2, CW).forEach(function (ln) { ensure(12); txt(ln, M, y - 8, 8.2, font, INK); y -= 10.5; }); y -= 4; } continue; }
        if (it.t === 'text') { field(it); continue; }
        if (it.t === 'check') { var run = [it]; while (list[i + 1] && list[i + 1].t === 'check' && !list[i + 1].show) run.push(list[++i]); choices('', run.map(function (c) { return [c.l, !!V[c.f]]; })); continue; }
        if (it.t === 'checks') {
          var other = it.other && V[it.other[0]] ? 'Other: ' + safe(V[it.other[1]] || '') : '';
          choices(it.l, it.o.map(function (o) { return [o[1], !!V[o[0]]]; }).concat(it.other ? [['Other', !!V[it.other[0]]]] : []), false, other);
          for (var k = 0; k < it.o.length; k++) if (it.o[k][2] && V[it.o[k][0]]) { await walkItems(it.o[k][2]); flushGrid(); }
          if (it.after) { await walkItems(it.after); flushGrid(); }
          continue;
        }
        if (it.t === 'yn') { choices(it.l, [['Yes', !!V[it.y]], ['No', !!V[it.n]]], true); continue; }
        if (it.t === 'radio') { choices(it.l, it.o.map(function (o) { return [o[1], !!V[o[0]]]; }), true); continue; }
        if (it.t === 'rows') { table(it.l, it.cols, it.rows); continue; }
        if (it.t === 'score') { flushGrid(); var sc2 = scoreOf(it, V); ensure(24); page.drawRectangle({ x: M, y: y - 17, width: CW, height: 18, color: SOFT, borderColor: LINE, borderWidth: 0.5 }); txt(safe(it.l) + ':  ' + sc2.total + (sc2.band ? '   -   ' + sc2.band : ''), M + 8, y - 11.5, 9, bold, sc2.tone === 'bad' ? L.rgb(0.75, 0.12, 0.15) : NAVY); y -= 26; continue; }
        if (it.t === 'sig') { await signature(it); continue; }
        if (it.t === 'sigref') { await sigRef(it); continue; }
      }
    }
    header();
    for (var s = 0; s < schema.steps.length; s++) {
      var st = schema.steps[s]; if (st.noPrint) continue;
      if (st.noPrintIfEmpty) { var any = false; walk({ steps: [st] }, function (it) { if ((it.f && V[it.f]) || (it.o && it.o.some(function (o) { return V[o[0]]; })) || (it.y && (V[it.y] || V[it.n]))) any = true; }); if (!any) continue; }
      flushGrid(); section(st.title);
      if (st.intro) { wrap(st.intro, 8.2, CW).forEach(function (ln) { ensure(12); txt(ln, M, y - 8, 8.2, ital, GREY); y -= 10.5; }); y -= 4; }
      await walkItems(st.items); flushGrid(); y -= 6;
    }
    pages.forEach(function (p, i) {
      var t = 'Page ' + (i + 1) + ' of ' + pages.length;
      p.drawLine({ start: { x: M, y: 30 }, end: { x: W - M, y: 30 }, thickness: 0.5, color: LINE });
      p.drawText(safe((schema.pdfTitle || schema.title) + '  -  ' + (V[meta.patient] || '')), { x: M, y: 19, size: 7, font: font, color: GREY });
      p.drawText(t, { x: W - M - font.widthOfTextAtSize(t, 7), y: 19, size: 7, font: font, color: GREY });
    });
    doc.setTitle(safe(schema.title + (opts && opts.patient ? ' - ' + opts.patient : '')));
    doc.setAuthor('Complete Home Care Services, Inc.'); doc.setCreator('CHCS Portal'); doc.setProducer('CHCS Portal');
    var bytes = await doc.save();
    return { bytes: bytes, pages: pages.length };
  };

  /* ------------------------------------------------------------------ the form */
  var TPL_KEY = 'chcs-vn-draft-';
  function draftKey(o) { return TPL_KEY + o.key + (o.edit ? '-e' + o.edit.id : '') + (o.assignment ? '-a' + o.assignment.id : '') + (o.mode === 'template' ? '-tpl' + (o.template ? o.template.id : 'new') : ''); }
  function loadDraft(o) { try { return JSON.parse(localStorage.getItem(draftKey(o)) || 'null'); } catch (e) { return null; } }
  function saveDraft(o, V) { try { localStorage.setItem(draftKey(o), JSON.stringify({ at: Date.now(), V: V })); } catch (e) { /* storage blocked or full */ } }
  function dropDraft(o) { try { localStorage.removeItem(draftKey(o)); } catch (e) { /* blocked */ } }

  /* opts: { key, schema, title, mode: 'note'|'template', template, assignment, patient, data (values to start from), onSubmit, onSaveTemplate, onClose, templates() } */
  VN.open = function (host, o) {
    var presetSigs = (o.data && o.data._sigs) || {}, scoreItems = [], k = K(), schema = o.schema, V = {}, pads = {}, step = 0, steps = schema.steps.slice(), dirty = false, timer = null;
    var isTpl = o.mode === 'template', B = o.backend || null;
    /* Every note needs the visit start and end time: the note's own time fields when it has them, otherwise two on the Review step. */
    var tStart = null, tEnd = null;
    walk(schema, function (it) { if (it.f && schema.meta && it.f === schema.meta.start) tStart = it; if (it.f && schema.meta && it.f === schema.meta.end) tEnd = it; });
    if (tStart && tEnd) { tStart.req = 1; tEnd.req = 1; }
    var TK = tStart && tEnd ? [tStart.f, tEnd.f] : ['_visitStart', '_visitEnd'], ownTimes = !!(tStart && tEnd);
    steps.push({ title: isTpl ? 'Save template' : o.edit ? 'Review & save' : 'Review & submit', icon: 'check', review: true });
    // starting values: defaults, then the draft / template / assignment / last note
    var draft = !o.data && !isTpl ? loadDraft(o) : null;
    if (B) {
      // the hidden assessment form holds the answers; the template / last note / draft go into it first
      if (o.data) B.apply(o.data, false);
      else if (isTpl && o.template) B.apply(o.template.data, false);
      V = B.read();
      if (draft && draft.V) {
        Object.keys(V).forEach(function (f) { if (!(f in draft.V)) B.set(f, ''); });
        Object.keys(draft.V).forEach(function (f) { if (f.charAt(0) !== '_' && draft.V[f] !== V[f]) B.set(f, draft.V[f]); });
        V = Object.assign(B.read(), pick(draft.V));
      }
      if (o.patient && schema.meta.patient) { B.set(schema.meta.patient, o.patient); V[schema.meta.patient] = o.patient; }
      if (o.visitDate && schema.meta.date) { B.set(schema.meta.date, o.visitDate); V[schema.meta.date] = o.visitDate; }
      draft = draft && draft.V ? draft : null;
    } else walk(schema, function (it) { if (it.def && it.f) V[it.f] = it.def === 'today' ? todayIso() : it.def; });
    function pick(x) { var r = {}; Object.keys(x || {}).forEach(function (f) { if (f.charAt(0) === '_') r[f] = x[f]; }); return r; }
    if (B) { /* done above */ } else if (o.data && o.data.controls) k.toast('That template or note was made for the old Infusion form, so it can\'t fill this one. Make a new template from this note.', 'bad');
    else if (o.data) Object.assign(V, o.data);
    delete V._sigs;   // the signatures are in the pads, not in the answers
    if (o.data && o.data._sigName) { V._sigName = o.data._sigName; V._sigEmail = o.data._sigEmail || ''; }   // editing keeps the nurse who signed
    else if (isTpl && o.template) Object.assign(V, o.template.data);
    if (draft && draft.V) Object.assign(V, draft.V);
    if (o.patient && schema.meta && schema.meta.patient) V[schema.meta.patient] = o.patient;
    if (o.visitDate && schema.meta && schema.meta.date) V[schema.meta.date] = o.visitDate;

    if (o.edit && o.edit.startTime && !V[TK[0]]) { V[TK[0]] = o.edit.startTime; V[TK[1]] = o.edit.endTime || ''; }   // editing keeps the visit times
    if (!V._sigName && o.nurseName) V._sigName = o.nurseName;     // the nurse signing is the person logged in
    if (!V._sigEmail && o.nurseEmail) V._sigEmail = o.nurseEmail;
    var mobile = window.matchMedia('(max-width: 900px)').matches;
    host.innerHTML = '<div class="vn' + (mobile ? ' vn--full' : '') + '" id="vn">' +
      '<header class="vn-top"><button class="vn-x" type="button" data-vn="close" aria-label="Close">' + ico('x') + '</button>' +
      '<div class="vn-title"><b>' + esc((isTpl ? (o.template ? 'Edit template: ' + o.template.name : 'New template') + ' · ' : '') + (o.title || schema.title)) + '</b><span id="vn-sub"></span><span class="vn-saved" id="vn-saved" aria-live="polite"></span></div>' +
      '<button class="vn-x" type="button" data-vn="menu" aria-label="More options">' + ico('more') + '</button></header>' +
      '<nav class="vn-steps" id="vn-steps">' + steps.map(function (s, i) { return '<button type="button" data-step="' + i + '"><span>' + (i + 1) + '</span>' + esc(s.title) + '</button>'; }).join('') + '</nav>' +
      (o.assignment ? '<div class="vn-asg">' + ico('inbox') + '<div><b>Assigned by ' + esc(o.assignment.assignedByName) + '</b>' + (o.assignment.dueDate ? ' · due ' + esc(k.H.fmtDate(o.assignment.dueDate, { month: 'short', day: 'numeric' })) : '') + (o.assignment.instructions ? '<div>' + esc(o.assignment.instructions) + '</div>' : '') + '</div></div>' : '') +
      (o.edit ? '<div class="vn-asg vn-asg--tpl">' + ico('pen') + '<div><b>Editing a submitted note</b> by ' + esc(o.edit.userName || '') + '. Saving rebuilds the PDF; the earlier version is kept, and the change is recorded.</div></div>' : '') +
      (isTpl ? '<div class="vn-asg vn-asg--tpl">' + ico('note') + '<div><b>Template mode.</b> Everything you fill in is saved in the template, patient information included. Signatures are added at each visit, and the visit date is the day the template is used.</div></div>' : '') +
      '<main class="vn-body" id="vn-body">' + steps.map(function (s, i) {
        var both = !B && s.page != null && !s.form && (schema.file !== undefined || /^pdf:/.test(o.key));
        return '<section class="vn-step" data-pane="' + i + '"' + (i ? ' hidden' : '') + '>' + (s.review ? '' : '<div class="vn-h-row"><h2 class="vn-h">' + ico(s.icon || 'sheet') + esc(s.title) + '</h2>' +
          (both ? '<div class="vn-seg vn-seg--sm" role="group" aria-label="How to fill this page"><button type="button" class="is-on" data-vnview="list">List</button><button type="button" data-vnview="form">On the form</button></div>' : '') + '</div>' +
          '<div class="vn-grid" data-list>' + items(s.items) + '</div>' + (both ? '<div class="vn-grid" data-formview hidden>' + item({ t: 'pageview', page: s.page }) + '</div>' : '')) + '</section>';
      }).join('') + '</main>' +
      '<footer class="vn-foot"><button class="btn btn--ghost" type="button" data-vn="back">' + ico('left') + 'Back</button><span class="vn-count" id="vn-count"></span><button class="btn" type="button" data-vn="next">Next' + ico('right') + '</button></footer></div>';
    var root = host.querySelector('#vn'), body = root.querySelector('#vn-body');
    // filled in for you: hours worked from start / finish (past midnight too), day of the week from a date
    var calcs = []; walk(schema, function (it) { if ((it.f || it.t === 'radio') && /^(hours|dow|span|age)$/.test(it.calc || '')) calcs.push(it); });
    function runCalcs(f) {
      calcs.forEach(function (it) {
        if (f && it.from.indexOf(f) === -1) return;
        var v = '';
        if (it.calc === 'hours') {
          var a = V[it.from[0]], z = V[it.from[1]];
          if (/^\d{1,2}:\d{2}$/.test(a || '') && /^\d{1,2}:\d{2}$/.test(z || '')) { var m = (+z.split(':')[0] * 60 + +z.split(':')[1]) - (+a.split(':')[0] * 60 + +a.split(':')[1]); if (m <= 0) m += 1440; v = String(Math.round(m / 60 * 100) / 100); }
        } else if (it.calc === 'age') {   // from the date of birth to the visit date (or today)
          var db = V[it.from[0]], to = V[it.from[1]] || todayIso();
          if (/^\d{4}-\d{2}-\d{2}$/.test(db || '')) {
            var d1 = new Date(db + 'T12:00:00'), d2 = new Date(to + 'T12:00:00'), yrs = d2.getFullYear() - d1.getFullYear() - ((d2.getMonth() < d1.getMonth() || (d2.getMonth() === d1.getMonth() && d2.getDate() < d1.getDate())) ? 1 : 0);
            var days = Math.round((d2 - d1) / 86400000), mos = (d2.getFullYear() - d1.getFullYear()) * 12 + d2.getMonth() - d1.getMonth() - (d2.getDate() < d1.getDate() ? 1 : 0);
            v = days < 0 ? '' : yrs >= 2 ? yrs + ' yrs' : mos >= 1 ? mos + ' mos' : days + ' days';
          }
        } else if (it.calc === 'span') {
          var a2 = V[it.from[0]], z2 = V[it.from[1]], hm = function (x) { var hh = +x.split(':')[0]; return (hh % 12 || 12) + ':' + x.split(':')[1] + (hh < 12 ? ' AM' : ' PM'); };
          if (/^\d{1,2}:\d{2}$/.test(a2 || '') && /^\d{1,2}:\d{2}$/.test(z2 || '')) v = hm(a2) + ' - ' + hm(z2);
        } else if (/^\d{4}-\d{2}-\d{2}$/.test(V[it.from[0]] || '')) {
          var wd = new Date(V[it.from[0]] + 'T12:00:00').getDay();
          if (it.t === 'radio') {   // Monday-first day boxes (M T W Th F Sa Su): tick the day of the date
            it.o.forEach(function (x, i) { var on = i === (wd + 6) % 7; if (on) V[x[0]] = true; else delete V[x[0]]; var bt = root.querySelector('[data-seg="' + x[0] + '"]'); if (bt) { bt.classList.toggle('is-on', on); bt.setAttribute('aria-pressed', on); } });
            return;
          }
          v = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][wd];
        }
        if (!v) return;
        V[it.f] = v; var el = root.querySelector('[data-f="' + it.f + '"]'); if (el) el.value = v;
      });
    }
    if (mobile) { document.body.classList.add('note-open'); document.body.style.overflow = 'hidden'; }

    function items(list) {
      var out = '', chips = '';
      (list || []).forEach(function (it) {
        if (it.t === 'check' && it.chip) { chips += '<label class="vn-chip"><input type="checkbox" data-f="' + esc(it.f) + '"' + (V[it.f] ? ' checked' : '') + '><span>' + esc(it.l) + '</span></label>'; return; }
        if (chips) { out += '<div class="vn-chips vn-w-full">' + chips + '</div>'; chips = ''; }
        out += item(it);
      });
      if (chips) out += '<div class="vn-chips vn-w-full">' + chips + '</div>';
      return out;
    }
    function wcls(it) { return ' vn-w-' + (it.w || 'full'); }
    function show(it) { return it.show ? ' data-show="' + esc(it.show) + '"' : ''; }
    function val(f) { return V[f] == null ? '' : V[f]; }
    function item(it) {
      var html = itemInner(it);
      if (!it.naKey || !html || it.hide) return html;
      var on = !!V[it.naKey];
      return '<div class="vn-naw' + wcls(it) + (it.t === 'group' ? ' vn-naw--group' : '') + (on ? ' is-na' : '') + '" data-na-wrap="' + esc(it.naKey) + '"' + show(it) + '><button type="button" class="vn-na-btn" data-na="' + esc(it.naKey) + '" aria-pressed="' + on + '" title="Mark this ' + (it.t === 'group' ? 'section' : 'question') + ' as not assessed at this visit">' + (it.t === 'group' ? 'Section not assessed' : '<span class="vn-na-l">Not assessed</span><span class="vn-na-s">N/A</span>') + '</button>' + html + '</div>';
    }
    function itemInner(it) {
      var id = 'vn-' + Math.random().toString(36).slice(2, 9);
      if (it.hide) return '';   // the office chose "Don't ask" for this box
      if (it.t === 'note') return '<p class="vn-note vn-w-full"' + show(it) + '>' + esc(it.text) + '</p>';
      if (it.t === 'head') return '<h3 class="vn-sh vn-w-full"' + show(it) + '>' + esc(it.l) + '</h3>';
      if (it.t === 'text') {
        var v = val(it.f), inp;
        if (it.kind === 'long') inp = '<textarea class="input" id="' + id + '" data-f="' + esc(it.f) + '" rows="' + (it.rows || 3) + '">' + esc(v) + '</textarea>';
        else if (it.kind === 'date') inp = '<input class="input" type="date" id="' + id + '" data-f="' + esc(it.f) + '" value="' + esc(v) + '">';
        else if (it.kind === 'time') return '<div class="vn-f' + wcls(it) + '"' + show(it) + '>' + k.timeField(it.f, it.l, v).replace('<input type="hidden" name="' + esc(it.f) + '"', '<input type="hidden" data-f="' + esc(it.f) + '" name="' + esc(it.f) + '"') + '</div>';
        else inp = '<input class="input" id="' + id + '" data-f="' + esc(it.f) + '" value="' + esc(v) + '"' + (it.kind === 'num' ? ' inputmode="decimal"' : '') + (it.ph ? ' placeholder="' + esc(it.ph) + '"' : '') + (it.list ? ' list="vn-patients" autocomplete="off"' : '') + (it.ro ? ' readonly tabindex="-1"' : '') + '>';
        if (it.suffix && it.kind !== 'long') inp = '<div class="vn-suffix">' + inp + '<span>' + esc(it.suffix) + '</span></div>';
        return '<div class="vn-f' + wcls(it) + '"' + show(it) + '><label class="label" for="' + id + '">' + esc(it.l) + (it.req ? ' <span class="vn-req">*</span>' : '') + '</label>' + inp +
          (it.quick ? '<div class="vn-quick">' + it.quick.map(function (q) { return '<button type="button" data-quick="' + esc(it.f) + '" data-v="' + esc(q) + '">' + esc(q) + '</button>'; }).join('') + '</div>' : '') +
          (it.hint ? '<small class="muted">' + esc(it.hint) + '</small>' : '') + '</div>';
      }
      if (it.t === 'group') return '<fieldset class="vn-group vn-w-full"' + show(it) + '>' + (it.l ? '<legend>' + esc(it.l) + '</legend>' : '') + '<div class="vn-grid">' + items(it.items) + '</div></fieldset>';
      if (it.t === 'score') { scoreItems.push(it); return '<div class="vn-score vn-w-full" data-score="' + (scoreItems.length - 1) + '"' + show(it) + '><span>' + esc(it.l) + '</span><b>0</b><em></em></div>'; }
      if (it.t === 'sigref' && it.of === 'sig_nurse') return '<p class="vn-note vn-w-full vn-sigref">' + ico('pen') + ' ' + esc(it.l || 'Nurse signature') + ': you sign once in the Signatures step; your signature and the date are printed here.</p>';
      if (it.t === 'sigref') return '<p class="vn-note vn-w-full vn-sigref">' + ico('pen') + ' ' + esc(it.l || 'Patient signature') + ': the patient signs once in the Signatures step; that signature is printed here' + (it.witness ? ', with the nurse\'s signature as the agency representative' : '') + '.</p>';
      if (it.t === 'pageview') return '<div class="vn-f vn-w-full"><div class="vn-pv-bar"><span class="small muted">Tap a box on the form to fill it in. Use + / − to zoom.</span><span class="grow"></span><button type="button" class="btn btn--ghost btn--sm" data-zoom="-1" aria-label="Zoom out">−</button><button type="button" class="btn btn--ghost btn--sm" data-zoom="1" aria-label="Zoom in">+</button></div><div class="vn-pv-scroll"><div class="vn-pv" data-pv="' + it.page + '"><div class="loading"><div class="spinner"></div><span>Opening the page…</span></div></div></div></div>';
      if (it.t === 'wound') return '<div class="vn-f vn-w-full"><span class="label">' + esc(it.l) + '</span><div class="vn-wound" id="vn-wound"><div class="spinner"></div></div></div>';
      if (it.t === 'check') return '<div class="vn-f' + wcls(it) + '"' + show(it) + '><label class="vn-chip vn-chip--solo"><input type="checkbox" data-f="' + esc(it.f) + '"' + (V[it.f] ? ' checked' : '') + '><span>' + esc(it.l) + '</span></label></div>';
      if (it.t === 'checks') {
        var subs = '';
        var chips = it.o.map(function (o) { if (o[2]) subs += '<div class="vn-sub" data-show="' + esc(o[0]) + '"><div class="vn-sub__t">' + esc(o[1]) + '</div><div class="vn-grid">' + items(o[2]) + '</div></div>'; return '<label class="vn-chip"><input type="checkbox" data-f="' + esc(o[0]) + '"' + (it.one ? ' data-one="' + esc(it.o.map(function (x) { return x[0]; }).join('|')) + '"' : '') + (V[o[0]] ? ' checked' : '') + '><span>' + esc(o[1]) + '</span></label>'; }).join('');
        if (it.other) chips += '<label class="vn-chip"><input type="checkbox" data-f="' + esc(it.other[0]) + '"' + (V[it.other[0]] ? ' checked' : '') + '><span>Other</span></label>';
        return '<fieldset class="vn-group vn-w-full' + (it.small ? ' vn-group--small' : '') + '"' + show(it) + '><legend>' + esc(it.l) + (it.all ? ' <button type="button" class="vn-all" data-all="' + esc(it.o.map(function (x) { return x[0]; }).join('|')) + '">Mark all</button>' : '') + '</legend><div class="vn-chips">' + chips + '</div>' +
          (it.other ? '<div class="vn-other" data-show="' + esc(it.other[0]) + '"><input class="input" data-f="' + esc(it.other[1]) + '" data-other-of="' + esc(it.other[0]) + '" value="' + esc(val(it.other[1])) + '" placeholder="Other: describe"></div>' : '') +
          subs + (it.after ? '<div class="vn-grid">' + items(it.after) + '</div>' : '') + '</fieldset>';
      }
      if (it.t === 'yn' || it.t === 'radio') {
        var opts = it.t === 'yn' ? [[it.y, 'Yes'], [it.n, 'No']] : it.o, grp = opts.map(function (x) { return x[0]; }).join('|');
        return '<div class="vn-f' + wcls(it) + (it.warn ? ' vn-f--warn' : '') + '"' + show(it) + '><span class="label">' + esc(it.l) + '</span><div class="vn-seg' + (opts.length > 3 && opts.every(function (x) { return String(x[1]).length <= 3; }) ? ' vn-seg--cols" style="--n:' + opts.length : '') + '" role="group" aria-label="' + esc(it.l) + '">' + opts.map(function (x) { return '<button type="button" data-seg="' + esc(x[0]) + '" data-grp="' + esc(grp) + '" aria-pressed="' + (!!V[x[0]]) + '" class="' + (V[x[0]] ? 'is-on' : '') + '">' + esc(x[1]) + '</button>'; }).join('') + '</div></div>';
      }
      if (it.t === 'pradio') return '<div class="vn-f' + wcls(it) + '"' + show(it) + '><span class="label">' + esc(it.l) + '</span><div class="vn-seg vn-seg--wrap">' + it.o.map(function (x) { return '<button type="button" data-pr="' + esc(it.f) + '" data-v="' + esc(x[0]) + '" class="' + (V[it.f] === x[0] ? 'is-on' : '') + '">' + esc(x[1]) + '</button>'; }).join('') + '</div></div>';
      if (it.t === 'select') return '<div class="vn-f' + wcls(it) + '"' + show(it) + '><label class="label" for="' + id + '">' + esc(it.l) + '</label><select class="input" id="' + id + '" data-f="' + esc(it.f) + '"><option value=""></option>' + it.o.map(function (x) { return '<option' + (V[it.f] === x ? ' selected' : '') + '>' + esc(x) + '</option>'; }).join('') + '</select></div>';
      if (it.t === 'rows') {
        var shown = Math.max(1, it.rows.filter(function (r) { return r.some(function (f) { return val(f) !== ''; }); }).length);
        return '<fieldset class="vn-group vn-w-full vn-rows"' + show(it) + ' data-rows="' + it.rows.length + '"><legend>' + esc(it.l) + '</legend>' + (it.hint ? '<p class="vn-note">' + esc(it.hint) + '</p>' : '') +
          it.rows.map(function (r, n) {
            return '<div class="vn-row"' + (n >= shown ? ' hidden' : '') + ' data-row="' + n + '"><div class="vn-row__n">' + (n + 1) + (it.now ? '<button type="button" class="vn-now" data-now="' + esc(r[0]) + '|' + esc(r[1]) + '">Now</button>' : '') + '</div><div class="vn-grid">' +
              r.map(function (f, i) { var col = it.cols[i] || ['']; if (!f) return ''; return item({ t: 'text', f: f, l: col[0], kind: col[1], w: col[1] === 'time' || col[1] === 'num' || col[1] === 'date' || it.cols.length > 3 && i > 0 && i < it.cols.length - 1 ? 'half' : 'full' }); }).join('') + '</div></div>';
          }).join('') + '<button type="button" class="btn btn--ghost btn--sm vn-addrow" data-addrow>' + ico('plus') + 'Add a row</button></fieldset>';
      }
      if (it.t === 'sig') {
        if (isTpl) return '<div class="vn-f vn-w-full"><span class="label">' + esc(it.l) + '</span><p class="vn-note">Signatures are added at the visit, not in a template.</p></div>';
        return '<div class="vn-f vn-w-full"' + show(it) + '><span class="label">' + esc(it.l) + (it.req ? ' <span class="vn-req">*</span>' : '') + '</span><div class="vn-sig" data-sig="' + esc(it.f) + '"></div>' + (it.nurse ? '<div class="vn-grid" style="margin-top:8px"><div class="vn-f vn-w-half"><label class="label">Nurse name</label><input class="input" data-f="_sigName" value="' + esc(val('_sigName')) + '"></div><div class="vn-f vn-w-half"><label class="label">Nurse email</label><input class="input" type="email" data-f="_sigEmail" value="' + esc(val('_sigEmail')) + '"></div></div>' : '') + (it.patient ? '<label class="check" style="margin-top:6px"><input type="checkbox" data-f="_noPatientSig"' + (V._noPatientSig ? ' checked' : '') + '> Patient unable to sign</label>' : '') + '</div>';
      }
      if (it.t === 'body') return '<div class="vn-f vn-w-full"' + show(it) + '><span class="label">' + esc(it.l) + '</span><div class="vn-body-d"><div class="vn-body-d__img" id="vn-bd"><div class="spinner"></div></div><ol class="vn-marks" id="vn-marks"></ol></div><small class="muted">Tap the body to add a numbered mark, then describe it. Marks print on the diagram; the descriptions print on the last page.</small></div>';
      return '';
    }

    // ---- live behaviour
    var datalist = document.createElement('datalist'); datalist.id = 'vn-patients'; root.appendChild(datalist);
    k.API.get('cases').then(function (cs) { datalist.innerHTML = cs.map(function (c2) { return '<option value="' + esc(c2.patientName) + '">'; }).join(''); }).catch(function () { /* no access to cases */ });
    k.bindTimeFields(root);
    $$('[data-sig]').forEach(function (h) { pads[h.dataset.sig] = k.sigPad(h, presetSigs[h.dataset.sig], sigOpts(h.dataset.sig)); });
    if (calcs.length) runCalcs();
    function $$(s) { return Array.prototype.slice.call(root.querySelectorAll(s)); }
    function updateScores() {
      $$('[data-score]').forEach(function (el) { var r = VN.scoreOf(scoreItems[+el.dataset.score], V); el.querySelector('b').textContent = r.total; el.querySelector('em').textContent = r.band; el.className = 'vn-score vn-w-full' + (r.tone ? ' is-' + r.tone : ''); });
    }
    function refreshShow() {
      updateScores();
      $$('[data-show]').forEach(function (el) { el.hidden = !V[el.dataset.show]; });
      var kg = root.querySelector('[data-f="Wt in KG"]');
      if (kg && !kg.dataset.touched && V.Wt !== undefined) { var lb = parseFloat(V.Wt); kg.value = isFinite(lb) ? (lb / 2.2).toFixed(1) : ''; V['Wt in KG'] = kg.value; }
    }
    function changed() { dirty = true; clearTimeout(timer); timer = setTimeout(function () { saveDraft(o, V); }, 600); if (o.onAutosave) { clearTimeout(autoTimer); autoTimer = setTimeout(autosave, 2000); setSaved('Unsaved changes'); } }
    /* Autosave: the note (or template) is saved to the office as it is filled in, so nothing entered is lost. */
    var autoTimer = null, autoBusy = false, autoAgain = false, autoPending = false;
    function setSaved(t) { var el = root.querySelector('#vn-saved'); if (el) el.textContent = t ? ' · ' + t : ''; autoPending = t === 'Unsaved changes'; }
    function snapshot() { if (isTpl) return tplData(); var d = B ? Object.assign(B.noteData(), pick(V)) : JSON.parse(JSON.stringify(V)); delete d._sigs; return d; }
    async function autosave() {
      if (!o.onAutosave) return;
      clearTimeout(autoTimer);
      if (autoBusy) { autoAgain = true; return; }
      autoBusy = true; setSaved('Saving…');
      try {
        var id = await o.onAutosave(snapshot(), { patient: (schema.meta && V[schema.meta.patient]) || '', id: V._autoId || o.autoId || 0 });
        if (id) V._autoId = id; saveDraft(o, V);
        setSaved((isTpl ? 'Template saved ' : 'Saved ') + new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }));
      } catch (e) { setSaved('Not saved to the office yet; kept on this device'); }
      autoBusy = false;
      if (autoAgain) { autoAgain = false; autosave(); }
    }
    function setV(f, v) { if (v === '' || v === false || v == null) delete V[f]; else V[f] = v; if (B && f.charAt(0) !== '_') B.set(f, v); if (calcs.length && f.charAt(0) !== '_') runCalcs(f); changed(); }
    root.addEventListener('input', function (e) {
      var t = e.target, f = t.dataset && t.dataset.f; if (!f) return;
      if (t.type === 'checkbox') return;
      if (f === 'Wt in KG') t.dataset.touched = '1';
      setV(f, t.value);
      if (t.dataset.otherOf && t.value && !V[t.dataset.otherOf]) { setV(t.dataset.otherOf, true); var cb = root.querySelector('input[type=checkbox][data-f="' + t.dataset.otherOf + '"]'); if (cb) cb.checked = true; }
      if (f === 'Wt' || scoreItems.length) refreshShow();
    });
    root.addEventListener('change', function (e) {
      var t = e.target, f = t.dataset && t.dataset.f; if (!f) return;
      if (t.type === 'checkbox') {
        setV(f, t.checked);
        if (t.checked && t.dataset.one) t.dataset.one.split('|').forEach(function (x) { if (x !== f) { setV(x, false); var o2 = root.querySelector('input[data-f="' + x + '"]'); if (o2) o2.checked = false; } });
        if (t.checked && /^WNL$|^None$/.test((t.nextElementSibling || {}).textContent || '')) { /* WNL: clear the problems in this group */ var grp = t.closest('.vn-chips'); if (grp) grp.querySelectorAll('input[type=checkbox]').forEach(function (x) { if (x !== t && x.checked) { x.checked = false; setV(x.dataset.f, false); } }); }
        else if (t.checked) { var g2 = t.closest('.vn-chips'); if (g2) g2.querySelectorAll('input[type=checkbox]').forEach(function (x) { if (x !== t && x.checked && /^(WNL|None)$/.test(x.nextElementSibling.textContent)) { x.checked = false; setV(x.dataset.f, false); } }); }
        refreshShow();
      } else setV(f, t.value);
    });
    root.addEventListener('click', function (e) {
      var nb = e.target.closest('[data-na]'); if (!nb || !root.contains(nb)) return;
      var key = nb.dataset.na, on = !V[key]; setV(key, on);
      var wrap = nb.closest('[data-na-wrap]'); wrap.classList.toggle('is-na', on); nb.setAttribute('aria-pressed', on);
      e.stopPropagation();
    });
    root.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || !root.contains(b)) return;
      if (b.dataset.seg) { var on = !V[b.dataset.seg]; b.dataset.grp.split('|').forEach(function (x) { if (x !== b.dataset.seg) setV(x, false); }); setV(b.dataset.seg, on); b.parentNode.querySelectorAll('button').forEach(function (x) { var s = !!V[x.dataset.seg]; x.classList.toggle('is-on', s); x.setAttribute('aria-pressed', s); }); changed(); refreshShow(); return; }
      if (b.dataset.pr) { var same = V[b.dataset.pr] === b.dataset.v; setV(b.dataset.pr, same ? '' : b.dataset.v); b.parentNode.querySelectorAll('button').forEach(function (x) { x.classList.toggle('is-on', V[b.dataset.pr] === x.dataset.v); }); return; }
      if (b.dataset.quick) { var inp = root.querySelector('[data-f="' + b.dataset.quick + '"]'); if (inp) { inp.value = b.dataset.v; setV(b.dataset.quick, b.dataset.v); } return; }
      if (b.dataset.all) { b.dataset.all.split('|').forEach(function (x) { setV(x, true); var cb = root.querySelector('input[data-f="' + x + '"]'); if (cb) cb.checked = true; }); changed(); refreshShow(); return; }
      if (b.hasAttribute('data-addrow')) { var hid = b.parentNode.querySelector('.vn-row[hidden]'); if (hid) { hid.hidden = false; var fi = hid.querySelector('input,textarea'); if (fi) fi.focus(); } if (!b.parentNode.querySelector('.vn-row[hidden]')) b.hidden = true; return; }
      if (b.dataset.now) { var pr = b.dataset.now.split('|'), d = root.querySelector('[data-f="' + pr[0] + '"]'), hv = nowHM(); if (d && !d.value) { d.value = V[schema.meta && schema.meta.date] || todayIso(); setV(pr[0], d.value); } var tf = root.querySelector('[data-time-for="' + pr[1] + '"]'); if (tf) { var h = +hv.slice(0, 2); tf.value = ((h % 12) || 12) + ':' + hv.slice(3); var wrap = tf.closest('.field'); wrap.querySelectorAll('[data-ap]').forEach(function (x) { x.classList.toggle('is-on', x.dataset.ap === (h >= 12 ? 'PM' : 'AM')); }); tf.dispatchEvent(new Event('blur')); } return; }
      if (b.dataset.step) { go(+b.dataset.step); return; }
      var a = b.dataset.vn;
      if (a === 'next') { if (step === steps.length - 1) finish(); else go(step + 1); }
      else if (a === 'back') { if (step > 0) go(step - 1); else close(); }
      else if (a === 'close') close();
      else if (a === 'menu') menu();
    });
    $$('.vn-rows').forEach(function (fs) { var b = fs.querySelector('[data-addrow]'); if (!fs.querySelector('.vn-row[hidden]')) b.hidden = true; });

    // body diagram: tap to add numbered marks
    function setupBody() {
      var bd = root.querySelector('#vn-bd'); if (!bd) return;
      var bit; walk(schema, function (it) { if (it.t === 'body') bit = it; });
      VN.clip(o.key, bit.page || 0, bit.rect).then(function (url) {
        bd.innerHTML = '<img src="' + url + '" alt="Body diagram, front and back" draggable="false"><div class="vn-bd-layer" id="vn-bd-layer"></div>';
        bd.style.aspectRatio = (bit.rect[2] - bit.rect[0]) + ' / ' + (bit.rect[3] - bit.rect[1]);
        drawMarks();
        bd.onclick = function (e) {
          if (e.target.closest('.vn-mark')) return;
          var r = bd.getBoundingClientRect(); V._marks = V._marks || []; V._marks.push({ x: +((e.clientX - r.left) / r.width).toFixed(4), y: +((e.clientY - r.top) / r.height).toFixed(4), d: '' }); changed(); drawMarks();
          var last = root.querySelector('#vn-marks li:last-child input'); if (last) last.focus();
        };
      }).catch(function () { bd.innerHTML = '<p class="vn-note">The diagram could not be shown. Describe the location in Skin → Other.</p>'; });
    }
    setupBody();
    // wound body map of the assessment form: the drawing is copied here, taps are passed to the form
    function setupWound() {
      var host2 = root.querySelector('#vn-wound'); if (!host2 || !B) return;
      var d = B.doc, front = d.getElementById('wound-map-front'), back = d.getElementById('wound-map-back'); if (!front) { host2.innerHTML = ''; return; }
      var css = ''; try { Array.prototype.forEach.call(d.styleSheets, function (sh) { try { Array.prototype.forEach.call(sh.cssRules, function (r) { if (/wound-map-svg|marker-(dot|text|badge)/.test(r.selectorText || '')) css += r.selectorText.split(',').map(function (x) { return '.vn-wound ' + x.trim(); }).join(', ') + ' { ' + r.style.cssText + ' }\n'; }); } catch (e) { /* other origin */ } }); } catch (e) { /* none */ }
      var chips = Array.prototype.map.call(d.querySelectorAll('#wound-map-chip-grid button, .wound-map-chip'), function (b2) { var m = /selectWoundQuickRegion\((['"])(.*?)\1(?:\s*,\s*(['"])(.*?)\3)?\)/.exec(b2.getAttribute('onclick') || ''); return m ? '<button type="button" class="vn-wq" data-wq="' + esc(m[2]) + '" data-ws="' + esc(m[4] || '') + '">' + esc(b2.textContent.trim()) + '</button>' : ''; }).join('');
      function svg(el, view) { var c = el.cloneNode(true); c.removeAttribute('onclick'); c.removeAttribute('id'); c.setAttribute('data-view', view); return c.outerHTML; }
      host2.innerHTML = '<style>' + css + '</style><div class="vn-wound__figs"><div><b>Front</b>' + svg(front, 'front') + '</div>' + (back ? '<div><b>Back</b>' + svg(back, 'back') + '</div>' : '') + '</div>' +
        '<div class="vn-wound__bar"><span id="vn-wcount"></span><button type="button" class="btn btn--ghost btn--sm" data-wact="undo">Undo last</button><button type="button" class="btn btn--ghost btn--sm btn--danger" data-wact="clear">Clear</button></div>' +
        (chips ? '<div class="vn-wound__quick"><span class="small muted">Quick regions</span><div>' + chips + '</div></div>' : '');
      function sync() {
        ['front', 'back'].forEach(function (v) { var src = d.querySelector('#wound-map-' + v + ' .markers-layer'), dst = host2.querySelector('svg[data-view="' + v + '"] .markers-layer'); if (src && dst) dst.innerHTML = src.innerHTML; });
        var n2 = B.wound.woundMarkers().length; host2.querySelector('#vn-wcount').textContent = n2 ? n2 + ' marker' + (n2 === 1 ? '' : 's') : 'No markers yet';
        V = Object.assign(B.read(), pick(V)); refreshInputs(); changed();
      }
      host2.addEventListener('click', function (e) {
        var sv = e.target.closest('svg[data-view]'), q = e.target.closest('[data-wq]'), act = e.target.closest('[data-wact]');
        if (sv) { var pt = sv.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; var t = pt.matrixTransform(sv.getScreenCTM().inverse()); B.wound.woundAdd(sv.getAttribute('data-view'), t.x, t.y); sync(); }
        else if (q) { B.wound.woundQuick(q.dataset.wq, q.dataset.ws); sync(); }
        else if (act) { if (act.dataset.wact === 'undo') B.wound.woundUndo(); else B.wound.woundClear(); sync(); }
      });
      sync();
    }
    function refreshInputs() {
      $$('[data-f]').forEach(function (el) {
        var f = el.dataset.f; if (el.type === 'hidden' || document.activeElement === el) return;
        if (el.type === 'checkbox') el.checked = !!V[f]; else el.value = V[f] == null ? '' : V[f];
      });
      $$('[data-seg]').forEach(function (b2) { var on2 = !!V[b2.dataset.seg]; b2.classList.toggle('is-on', on2); b2.setAttribute('aria-pressed', on2); });
    }
    setupWound();
    function drawMarks() {
      var layer = root.querySelector('#vn-bd-layer'), list = root.querySelector('#vn-marks'); if (!layer) return;
      var m = V._marks || [];
      layer.innerHTML = m.map(function (x, n) { return '<span class="vn-mark" style="left:' + (x.x * 100) + '%;top:' + (x.y * 100) + '%">' + (n + 1) + '</span>'; }).join('');
      list.innerHTML = m.map(function (x, n) { return '<li><span class="vn-mark vn-mark--static">' + (n + 1) + '</span><input class="input" data-mark="' + n + '" value="' + esc(x.d) + '" placeholder="e.g. Stage 2 pressure sore, left heel"><button type="button" class="btn btn--ghost btn--icon btn--sm" data-unmark="' + n + '" aria-label="Remove mark ' + (n + 1) + '">' + ico('x') + '</button></li>'; }).join('');
    }
    root.addEventListener('input', function (e) { if (e.target.dataset && e.target.dataset.mark != null) { V._marks[+e.target.dataset.mark].d = e.target.value; changed(); } });
    root.addEventListener('click', function (e) { var b = e.target.closest('[data-unmark]'); if (b) { V._marks.splice(+b.dataset.unmark, 1); if (!V._marks.length) delete V._marks; changed(); drawMarks(); } });

    // ---- steps
    var pvZoom = 1, copyOf = {};
    walk(schema, function (it) { (it.copy || []).forEach(function (x) { copyOf[x] = it.f; }); });
    async function drawPages() {
      var hosts = $$('.vn-step:not([hidden]) [data-pv]').filter(function (h) { return !h.closest('[hidden]'); });
      if (!hosts.length) return;
      var Wd; try { Wd = await VN.pageWidgets(o.key); } catch (e) { hosts.forEach(function (h) { h.innerHTML = '<div class="alert alert--bad">The page could not be opened.</div>'; }); return; }
      for (var i = 0; i < hosts.length; i++) {
        var h = hosts[i], pi = +h.dataset.pv, sz = Wd.sizes[pi]; if (!sz) continue;
        if (!h.dataset.ready) {
          var J = await pdfJs(), pdf = await J.getDocument({ data: (await VN.source(o.key)).slice(0) }).promise, page = await pdf.getPage(pi + 1), vp = page.getViewport({ scale: 2.2 });
          var cv = document.createElement('canvas'); cv.width = vp.width; cv.height = vp.height; cv.className = 'vn-pv__img';
          // the page without its form boxes (the boxes are drawn by the portal)
          await page.render({ canvasContext: cv.getContext('2d'), viewport: vp, annotationMode: J.AnnotationMode ? J.AnnotationMode.DISABLE : 0 }).promise;
          var boxes = (Wd.byPage[pi] || []).map(function (w) {
            var f = copyOf[w.f] || w.f, st = 'left:' + (w.x / sz[0] * 100) + '%;top:' + ((sz[1] - w.y - w.h) / sz[1] * 100) + '%;width:' + (w.w / sz[0] * 100) + '%;height:' + (w.h / sz[1] * 100) + '%';
            if (w.type === 'check') return '<label class="vn-pv__cb" style="' + st + '"><input type="checkbox" data-f="' + esc(f) + '"' + (V[f] ? ' checked' : '') + ' aria-label="' + esc(f) + '"><span></span></label>';
            var sigIt = fieldItemsCache()[f]; if (sigIt && sigIt.t === 'sig') return '<span class="vn-pv__sig" style="' + st + '" title="Signed in the signature step">✍</span>';
            if (w.multi || w.h > 30) return '<textarea class="vn-pv__tx" style="' + st + ';font-size:' + Math.max(8, Math.min(13, w.h * 0.5)) + 'px" data-f="' + esc(f) + '" aria-label="' + esc(f) + '">' + esc(V[f] || '') + '</textarea>';
            return '<input class="vn-pv__tx" style="' + st + '" data-f="' + esc(f) + '" value="' + esc(V[f] || '') + '" aria-label="' + esc(f) + '">';
          }).join('');
          h.innerHTML = ''; h.appendChild(cv); h.insertAdjacentHTML('beforeend', '<div class="vn-pv__boxes">' + boxes + '</div>');
          h.style.aspectRatio = sz[0] + ' / ' + sz[1]; h.dataset.ready = '1';
        }
      }
      applyZoom(); refreshInputs();
    }
    var fiCache = null; function fieldItemsCache() { return fiCache || (fiCache = fieldItems(schema)); }
    function applyZoom() { $$('.vn-pv').forEach(function (h) { h.style.width = (pvZoom * 100) + '%'; }); }
    root.addEventListener('click', function (e) {
      var z = e.target.closest('[data-zoom]'); if (z) { pvZoom = Math.max(1, Math.min(3, pvZoom + (+z.dataset.zoom) * 0.5)); applyZoom(); return; }
      var v = e.target.closest('[data-vnview]'); if (!v) return;
      var pane = v.closest('.vn-step'), form = v.dataset.vnview === 'form';
      v.parentNode.querySelectorAll('button').forEach(function (b) { b.classList.toggle('is-on', b === v); });
      pane.querySelector('[data-list]').hidden = form; pane.querySelector('[data-formview]').hidden = !form;
      refreshInputs(); if (form) drawPages();
    });
    function go(n) {
      step = Math.max(0, Math.min(steps.length - 1, n));
      $$('.vn-step').forEach(function (s) { s.hidden = +s.dataset.pane !== step; });
      $$('#vn-steps button').forEach(function (b) { var i = +b.dataset.step; b.classList.toggle('is-on', i === step); b.classList.toggle('is-done', i < step); });
      var cur = root.querySelector('#vn-steps .is-on'); if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: 'nearest', inline: 'center' });
      root.querySelector('#vn-count').textContent = (step + 1) + ' of ' + steps.length;
      root.querySelector('#vn-sub').textContent = steps[step].title;
      $$('.vn-asg').forEach(function (b) { b.hidden = step !== 0; });   // the assignment / template note shows on the first step only
      var nx = root.querySelector('[data-vn="next"]'); nx.innerHTML = step === steps.length - 1 ? (isTpl ? ico('check') + 'Save template' : ico('check') + (o.edit ? 'Save changes' : 'Submit note')) : (step === steps.length - 2 ? 'Review' : 'Next') + ico('right');
      nx.classList.toggle('btn--ok', step === steps.length - 1);
      root.querySelector('[data-vn="back"]').innerHTML = ico('left') + (step === 0 ? 'Close' : 'Back');
      body.scrollTop = 0; if (!mobile) { var top = root.getBoundingClientRect().top + window.scrollY - 70; if (window.scrollY > top) window.scrollTo(0, top); }
      if (steps[step].review) review(); else { refreshInputs(); drawPages(); }
    }
    function hhmm(v) { var m = /^(\d{1,2}):(\d{2})/.exec(String(v || '')); return m ? String(+m[1]).padStart(2, '0') + ':' + m[2] : ''; }
    function missing() {
      var m = [];
      walk(schema, function (it) {
        if (!it.req || isTpl || it.hide) return;
        if (it.t === 'sig') { if (pads[it.f] && pads[it.f].empty()) m.push(it.l); }
        else if (!V[it.f]) m.push(it.l);
        else if (it.min && String(V[it.f]).trim().length < it.min) m.push(it.l + ' (at least ' + it.min + ' characters, now ' + String(V[it.f]).trim().length + ')');
      });
      if (!isTpl) {   // a real start and end time on every note
        var lbS = ownTimes ? tStart.l : 'Visit start time', lbE = ownTimes ? tEnd.l : 'Visit end time';
        if (!hhmm(V[TK[0]]) && m.indexOf(lbS) === -1) m.push(lbS + (V[TK[0]] ? ' (not a time)' : ''));
        if (!hhmm(V[TK[1]]) && m.indexOf(lbE) === -1) m.push(lbE + (V[TK[1]] ? ' (not a time)' : ''));
      }
      return m;
    }
    function makePdf(opts) { return B ? B.build(V, sigs()) : VN.build(o.key, schema, V, sigs(), opts); }
    function sigOpts(f) { var o2 = null; walk(schema, function (it) { if (it.t === 'sig' && it.f === f && it.typed) o2 = { typed: true }; }); return o2; }
    function sigs() {
      var s = {}, also = {}; walk(schema, function (it) { if (it.t === 'sig' && it.also) also[it.f] = it.also; });
      Object.keys(pads).forEach(function (f) { if (!pads[f].empty()) { var png = pads[f].value(); s[f] = png; (also[f] || []).forEach(function (x) { s[x] = png; }); } });
      return s;
    }
    async function review() {
      var pane = root.querySelector('[data-pane="' + (steps.length - 1) + '"]'), miss = missing(), filled = Object.keys(V).filter(function (f) { return f.charAt(0) !== '_'; }).length;
      var noPatientSig = false; walk(schema, function (it) { if (it.t === 'sig' && it.patient && pads[it.f] && pads[it.f].empty() && !V._noPatientSig) noPatientSig = true; });
      pane.innerHTML = '<h2 class="vn-h">' + ico('check') + esc(isTpl ? 'Save this template' : 'Review & submit') + '</h2>' +
        (isTpl ? '<div class="vn-grid"><div class="vn-f vn-w-full"><label class="label" for="vn-tname">Template name</label><input class="input" id="vn-tname" value="' + esc(o.template ? o.template.name : '') + '" placeholder="e.g. Weekly IVIG, standard teaching"></div>' +
          '<label class="check vn-w-full"><input type="checkbox" id="vn-tshare"' + (!o.template || o.template.shared ? ' checked' : '') + '> Share with every nurse</label></div><p class="vn-note">' + filled + ' answers will be saved in the template.</p>'
          : (miss.length ? '<div class="alert alert--warn">' + ico('shield') + ' Still needed: ' + esc(miss.join(', ')) + '</div>' : '<div class="alert alert--ok">' + ico('check') + ' ' + (o.edit ? 'Ready to save the changes' : 'Ready to submit') + '. This is how the PDF will look.</div>') +
            (noPatientSig ? '<div class="alert alert--info small">The patient has not signed. Have the patient sign, or tick "Patient unable to sign".</div>' : '')) +
        (!isTpl && !ownTimes ? '<div class="vn-grid vn-times">' + item({ t: 'text', kind: 'time', f: '_visitStart', l: 'Visit start time', req: 1, w: 'half' }) + item({ t: 'text', kind: 'time', f: '_visitEnd', l: 'Visit end time', req: 1, w: 'half' }) + '</div>' : '') +
        '<div class="vn-preview" id="vn-preview"><div class="loading"><div class="spinner"></div><span>Building the PDF preview…</span></div></div>';
      if (!isTpl && !ownTimes) { k.bindTimeFields(pane); }
      try {
        var r = await makePdf({ patient: V[schema.meta && schema.meta.patient] });
        var pv = pane.querySelector('#vn-preview'); if (!pv) return;
        await VN.renderPages(r.bytes, pv, Math.min(900, pv.clientWidth || 600));
      } catch (e) { var pv2 = pane.querySelector('#vn-preview'); if (pv2) pv2.innerHTML = '<div class="alert alert--bad">The preview could not be built: ' + esc(e.message || e) + '</div>'; }
    }
    async function finish() {
      if (isTpl) {
        var name = (root.querySelector('#vn-tname') || {}).value || '';
        if (!name.trim()) { k.toast('Give the template a name.', 'bad'); var tn = root.querySelector('#vn-tname'); if (tn) tn.focus(); return; }
        var data = tplData();
        try { await o.onSaveTemplate({ name: name.trim(), shared: root.querySelector('#vn-tshare').checked, data: data }); dropDraft(o); dirty = false; cleanup(); } catch (e) { k.fail(e); }
        return;
      }
      var miss = missing(); if (miss.length) { k.toast('Still needed: ' + miss.join(', '), 'bad'); return; }
      var noPatientSig = false; walk(schema, function (it) { if (it.t === 'sig' && it.patient && pads[it.f] && pads[it.f].empty() && !V._noPatientSig) noPatientSig = true; });
      if (noPatientSig && !(await k.confirmBox('Submit without the patient\'s signature?', 'The patient signature box is empty. Submit anyway, or go back and have the patient sign.', 'Submit anyway'))) return;
      k.busy('Building the PDF…');
      try {
        var patient = V[schema.meta && schema.meta.patient] || (o.assignment && o.assignment.patientName) || '', visit = V[schema.meta && schema.meta.date] || todayIso();
        var r = await makePdf({ patient: patient });
        k.busy(o.edit ? 'Saving the changes…' : 'Submitting…');
        var fname = r.filename || (o.title || schema.title).replace(/[^\w]+/g, '_') + '_' + String(patient).replace(/[^\w]+/g, '_') + '_' + visit + '.pdf';
        var data2 = B ? B.noteData() : JSON.parse(JSON.stringify(V)), sg = sigs();
        if (B) { data2._sigName = V._sigName || ''; data2._sigEmail = V._sigEmail || ''; }
        if (Object.keys(sg).length) data2._sigs = sg;   // kept with the note so it can be edited later without signing again
        clearTimeout(autoTimer);
        await o.onSubmit({ draftId: V._autoId || o.autoId || 0, visitStart: hhmm(V[TK[0]]), visitEnd: hhmm(V[TK[1]]), patientName: patient, visitDate: /^\d{4}-\d{2}-\d{2}$/.test(visit) ? visit : todayIso(), noteKey: o.key, noteType: o.title || schema.title, pages: r.pages, data: data2, files: [{ name: fname, data: k.bytesToB64(r.bytes) }], assignmentId: o.assignment ? o.assignment.id : 0 });
        dropDraft(o); dirty = false; k.busyDone(o.edit ? 'Note updated' : 'Note submitted'); cleanup(); o.onClose && o.onClose(true);
      } catch (e) { if (document.querySelector('.busy')) document.querySelector('.busy').remove(); k.fail(e); }
    }
    function cleanup() { document.body.classList.remove('note-open'); document.body.style.overflow = ''; if (B && B.close) B.close(); }
    async function close() {
      if (o.onAutosave && (autoPending || autoBusy)) { await autosave(); }   // keep what was just typed
      if (dirty && !isTpl) k.toast(o.onAutosave ? 'Your note is saved as In progress. Find it on the Visit Note page to carry on.' : 'Your note is saved on this device. Open it again to carry on.', 'ok');
      if (dirty && isTpl && !o.onAutosave && !(await k.confirmBox('Leave without saving the template?', 'What you filled in stays on this device until you save the template.', 'Leave'))) return;
      cleanup(); o.onClose && o.onClose(false);
    }
    function menu() {
      var tpls = o.templates ? o.templates() : [];
      k.modal('Options', '<div class="modal__body stack vn-menu">' +
        (!isTpl && tpls.length ? '<label class="field"><span>Fill in from a template</span><select class="input" id="vn-usetpl"><option value="">Choose a template…</option>' + tpls.map(function (t) { return '<option value="' + t.id + '">' + esc(t.name) + (t.shared && !t.mine ? ' · ' + esc(t.userName) : '') + '</option>'; }).join('') + '</select></label>' : '') +
        (!isTpl ? '<button class="btn btn--ghost" data-m="last">' + ico('note') + 'Start from this patient\'s last note</button>' : '') +
        (!isTpl ? '<button class="btn btn--ghost" data-m="savetpl">' + ico('plus') + 'Save these answers as a template</button>' : '') +
        '<button class="btn btn--ghost" data-m="pdf">' + ico('dl') + 'Download a PDF copy</button>' +
        (o.classic ? '<a class="btn btn--ghost" href="' + esc(o.classic) + '">' + ico('ext') + 'Open the full paper-style form</a>' : '') +
        '<button class="btn btn--ghost btn--danger" data-m="clear">' + ico('trash') + 'Clear the form</button></div>', {
        mount: function (w, cl) {
          var sel = w.querySelector('#vn-usetpl');
          if (sel) sel.onchange = function () { var t = tpls.find(function (x) { return String(x.id) === sel.value; }); if (!t) return; cl(); applyData(t.data, 'Template "' + t.name + '"'); };
          w.addEventListener('click', async function (e) {
            var b = e.target.closest('[data-m]'); if (!b) return; var m = b.dataset.m;
            if (m === 'last') {
              var p = V[schema.meta && schema.meta.patient]; if (!p) { k.toast('Type the patient\'s name first (step 1).', 'bad'); return; }
              try { var last = await k.API.get('notes/last?patient=' + encodeURIComponent(p) + '&type=' + encodeURIComponent(o.key)); if (!last) { k.toast('No earlier ' + (o.title || schema.title) + ' for ' + p + '.', 'bad'); return; } cl(); applyData(last.data, p + '\'s note of ' + k.H.fmtDate(last.visitDate), true); } catch (er) { k.fail(er); }
            } else if (m === 'savetpl') { cl(); saveAsTemplate(); }
            else if (m === 'pdf') { b.disabled = true; try { var r = await makePdf({}); k.saveBlob(r.bytes, 'application/pdf', (o.title || schema.title).replace(/[^\w]+/g, '_') + '.pdf'); } catch (er) { k.fail(er); } b.disabled = false; }
            else if (m === 'clear') { if (await k.confirmBox('Clear the form?', 'Everything typed in this note is removed.', 'Clear', true)) { cl(); dropDraft(o); if (B) { Object.keys(V).forEach(function (f) { if (f.charAt(0) !== '_') B.set(f, ''); }); V = pick(V); redraw(); return; } V = {}; walk(schema, function (it) { if (it.def && it.f) V[it.f] = it.def === 'today' ? todayIso() : it.def; }); redraw(); } }
          });
        }
      });
    }
    function tplData() {
      if (B) return B.templateData();   // the note's own pages, in the form's template format
      var data = JSON.parse(JSON.stringify(V)); Object.keys(data).forEach(function (f) { if (f.charAt(0) === '_' && f !== '_marks') delete data[f]; });
      (schema.tplSkip || []).concat(schema.meta && schema.meta.date ? [schema.meta.date] : []).forEach(function (f) { delete data[f]; });   // the visit date is the day the template is used
      return data;
    }
    function applyData(data, what, keepVisit) {
      if (B) {
        var keepB = keepVisit && schema.meta.date ? V[schema.meta.date] : '', nb = B.apply(data), extra = pick(V);
        V = Object.assign(B.read(), extra); if (keepB) setV(schema.meta.date, keepB);
        changed(); redraw(); k.toast(what + ' filled ' + nb + ' answers. Check everything before you sign.', 'ok'); return;
      }
      if (data && data.controls) { k.toast('That template or note was made for the old Infusion form, so it can\'t fill this one. Make a new template from this note.', 'bad'); return; }
      var keep = {}; if (keepVisit && schema.meta) ['date'].forEach(function (x) { var f = schema.meta[x]; if (f && V[f]) keep[f] = V[f]; });
      var n = 0; Object.keys(data || {}).forEach(function (f) { if (f === '_noPatientSig') return; V[f] = data[f]; n++; }); Object.assign(V, keep);
      changed(); redraw(); k.toast(what + ' filled ' + n + ' answers. Check everything before you sign.', 'ok');
    }
    async function saveAsTemplate() {
      k.modal('Save as a template', '<div class="modal__body stack"><label class="field"><span>Template name</span><input class="input" id="st-name" placeholder="e.g. Weekly IVIG, standard teaching"></label><label class="check"><input type="checkbox" id="st-share" checked> Share with every nurse</label><p class="small muted">Everything in the note is saved, patient information included. Signatures are not saved, and the visit date will be the day the template is used.</p></div><div class="modal__foot"><button class="btn btn--ghost" data-close>Cancel</button><button class="btn" id="st-go">Save template</button></div>', {
        mount: function (w, cl) {
          w.querySelector('#st-go').onclick = async function () {
            var nm = w.querySelector('#st-name').value.trim(); if (!nm) { k.toast('Give the template a name.', 'bad'); return; }
            var data = tplData();
            try { await o.onSaveTemplate({ name: nm, shared: w.querySelector('#st-share').checked, data: data }, true); cl(); } catch (e) { k.fail(e); }
          };
        }
      });
    }
    function redraw() {
      var keepStep = step;
      scoreItems = [];
      $$('.vn-step').forEach(function (s, i) { if (!steps[i].review) s.querySelector('.vn-grid').innerHTML = items(steps[i].items); });
      k.bindTimeFields(root);
      $$('[data-sig]').forEach(function (h) { pads[h.dataset.sig] = k.sigPad(h, presetSigs[h.dataset.sig], sigOpts(h.dataset.sig)); });
      $$('.vn-rows').forEach(function (fs) { var b = fs.querySelector('[data-addrow]'); b.hidden = !fs.querySelector('.vn-row[hidden]'); });
      refreshShow(); go(keepStep); setupBody(); setupWound();
    }
    refreshShow(); go(0); dirty = false;
    if (draft && draft.V && Object.keys(draft.V).length > 2) k.toast('We opened the note you had not sent yet. Use ⋯ → Clear the form to start over.', 'ok');
    return { root: root, values: function () { return V; }, applyData: applyData, close: cleanup };
  };
})();
