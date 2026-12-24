/* CHCS Portal — shared core: module list, API client, helpers. */
(function () {
  'use strict';

  /* Every permission an admin can grant. [key, label, group, description] */
  window.CHCS_MODULES = [
    ['clock', 'Time clock', 'Time & pay', 'Clock in / clock out (office staff only)'],
    ['timesheet', 'Timesheet', 'Time & pay', 'Field staff: fill in and sign the daily duty sheet for each visit'],
    ['timesheet_assign', 'Assign timesheets', 'Time & pay', 'Prepare duty sheets (patient, date and times) for field staff to sign with the patient'],
    ['approvals', 'Approve time', 'Time & pay', 'Approve or reject submitted hours'],
    ['payroll', 'Payroll export', 'Time & pay', 'Download approved hours and leave as an Excel file'],
    ['time_edit', 'Edit worked time', 'Time & pay', 'Correct office clock punches and add manual time entries'],
    ['leave', 'Vacation & sick leave', 'Time & pay', 'Request vacation, sick and other leave'],
    ['leave_manage', 'Manage leave', 'Time & pay', 'Approve leave requests and set yearly allowances'],
    ['calls', 'Call dashboard', 'Communication', 'Log incoming calls and assign follow-ups'],
    ['chat', 'Chat', 'Communication', 'Message coworkers (field staff can message the office only)'],
    ['news_manage', 'Manage news & posts', 'Communication', 'Publish posts to the portal and the website'],
    ['intake', 'Intake & cases', 'Patients', 'Create referrals and manage patient cases'],
    ['assessment', 'Visit Note', 'Patients', 'RN / LPN visit notes: Optum visit note, infusion, nurse visit, wound care, respiratory (its own menu)'],
    ['notes_review', 'Review submitted notes', 'Patients', 'See every submitted visit note, co-sign it or send it back for correction'],
    ['notes_assign', 'Assign note templates', 'Patients', 'Upload PDF forms, and assign notes and templates (with the patient) to nurses'],
    ['forms', 'Forms', 'Patients', 'Weekly duty sheet, employment application packet and other agency forms'],
    ['calendar', 'My calendar', 'Scheduling', 'Office: own shifts, leave, tasks and call-backs. Field: in-service due dates'],
    ['calendar_manage', 'Manage schedules', 'Scheduling', 'Create and edit office shifts for everyone'],
    ['tasks', 'Tasks & deadlines', 'Scheduling', 'Office task calendar: own administrative tasks with due dates'],
    ['tasks_manage', 'Assign tasks', 'Scheduling', 'Assign tasks to anyone and see all tasks (repeating monthly / yearly)'],
    ['inservices', 'In-services', 'Training', 'Complete assigned in-service trainings'],
    ['orientation', 'Orientation', 'Training', 'Allowed to complete new-hire orientation'],
    ['training_manage', 'Manage training', 'Training', 'Create and assign in-services, orientation, completion reports'],
    ['applications', 'Review applications', 'Admin', 'Approve or reject job applicants'],
    ['credentials', 'Staff credentials', 'Admin', 'Track licenses, certificates and health documents with expiry reminders'],
    ['users', 'Users & access', 'Admin', 'Approve accounts, set designations and permissions'],
    ['delete_records', 'Delete records', 'Admin', 'Delete chats, cases, clock punches, calls, leave, tasks and duty sheets; clear a person\'s data or delete a user'],
    ['settings', 'Email, API & website', 'Admin', 'Connect Resend, automatic emails, and the website\'s social media links'],
    ['audit', 'Audit log', 'Admin', 'See who did what']
  ];

  /* Daily duty sheet (field staff timesheet): the same duties as the agency's HHA / PCA duty sheet. */
  window.CHCS_DUTIES = [
    ['Personal care', ['Bath: shower 101 / sponge 102 / assist, total 103', 'Oral hygiene: routine / denture care 106', 'Hair care: comb 107 / shampoo 108', 'Grooming: shave 109 / nails 110', 'Toileting: commode / bedpan / urinal / toilet / diaper 115', 'Skin care 112', 'Dressing 111']],
    ['Nutrition', ['Diet 201', 'Prepare: breakfast 202 / lunch 203 / dinner 204 / snack 205', 'Assist with feeding 206', 'Record food / fluid intake 208/209']],
    ['Activity', ['Bedbound: positioning / turning every 2 hrs 311', 'Transfer bed to chair 300', 'Ambulation: independent / assist 301', 'Weight bearing: full / partial / none', 'PROM exercises 306', 'Apply assistive orthopedic devices', 'Assistive devices: Hoyer lift / walker / cane / wheelchair / crutches 302']],
    ['Patient support', ['Accompany to medical appointments 508', 'Light housekeeping 502', 'Bathroom / kitchen', 'Patient laundry 501', 'Change bed linen 500', 'Shopping 506', 'Social 509']],
    ['Treatment / special needs', ['Assist treatment as directed on plan of care', 'Take temperature oral / axillary, B/P 405', 'Record output (urine / BM) 407', 'Weigh patient 406', 'Assist with ostomy care 410', 'Empty Foley bag / perineal care 409', 'Observe dressing & report changes to RN 412', 'Remind / assist with meds / treatment 411']],
    ['Maintain safety', ['Maintain environmental safety 511', 'Maintain fall prevention', 'Universal / standard precautions', 'Report changes in patient status / accident / injury']]
  ];

  /* Trainings inside the CHCS In-Service Training Center (forms/inservice-training.html). */
  window.CHCS_CENTER = [
    ['homecare', 'Home Care Overview', 60], ['osha', 'OSHA Standards: Infection and Safety', 60],
    ['disaster', 'Disaster and Emergency Preparedness', 45], ['oxygen', 'Oxygen Safety', 30],
    ['rnlpn', 'RN/LPN Training / Competency Checklist', 60], ['violence', 'Workplace Violence Prevention & Safety', 45],
    ['measles', 'Measles & Hantavirus Infection Control', 45], ['lithium', 'Lithium Battery Safety & Fire Prevention', 30],
    ['lgbtqia', 'LGBTQIA+ Cultural Competency Training', 45], ['maid', 'Medical Aid in Dying Clinical Protocols', 45],
    ['cyclo', 'Cyclosporiasis: Prevention, Identification, and Reporting', 30], ['harassment', 'Sexual Harassment Prevention Training', 60]
  ];
  window.CHCS_LEAVE_TYPES = [['vacation', 'Vacation'], ['sick', 'Sick leave'], ['personal', 'Personal day'], ['bereavement', 'Bereavement'], ['jury', 'Jury duty'], ['unpaid', 'Unpaid leave'], ['other', 'Other']];
  window.CHCS_CALLER_TYPES = [['patient', 'Patient'], ['family', 'Family member'], ['referral', 'Referral source'], ['physician', 'Physician / hospital'], ['employee', 'Employee'], ['applicant', 'Job applicant'], ['insurance', 'Insurance / MLTC'], ['vendor', 'Vendor'], ['other', 'Other']];
  window.CHCS_TASK_REPEAT = [['none', 'Does not repeat'], ['weekly', 'Every week'], ['monthly', 'Every month'], ['quarterly', 'Every 3 months'], ['yearly', 'Every year']];
  window.CHCS_TASK_CATEGORIES = ['Administrative', 'Compliance / licensing', 'HR / personnel files', 'Billing / payroll', 'Patient records', 'Training', 'Audit / survey', 'Facilities', 'Other'];
  window.CHCS_CALL_REASONS = ['New referral / services', 'Scheduling', 'Billing / insurance', 'Complaint', 'Clinical question', 'Employment / HR', 'Payroll', 'Message for staff', 'Other'];


  var cfg = window.CHCS_CONFIG || { mode: 'demo' };
  cfg.mode = cfg.mode || 'demo';

  async function call(method, path, body) {
    if (cfg.mode === 'demo') {
      await new Promise(function (r) { setTimeout(r, 120); });
      return window.CHCSDemoServer.handle(method, path, body);
    }
    var url = cfg.root.replace(/\/$/, '') + '/' + path.replace(/^\//, '');
    // Never let a browser, proxy or CDN (e.g. Sucuri, Cloudflare) answer from a cache: chat and counts must be live.
    if (method === 'GET') url += (url.indexOf('?') === -1 ? '?' : '&') + '_=' + Date.now().toString(36);
    var res = await fetch(url, {
      method: method,
      credentials: 'same-origin',
      cache: 'no-store',
      // Sign-in style endpoints must not carry an old session's nonce (WordPress rejects stale nonces).
      headers: Object.assign({ 'Content-Type': 'application/json' }, cfg.nonce && !/^auth\/(login|signup|verify|forgot|reset|resend)/.test(path) ? { 'X-WP-Nonce': cfg.nonce } : {}),
      body: body && method !== 'GET' ? JSON.stringify(body) : undefined
    });
    var newNonce = res.headers.get('X-CHCS-Nonce');
    if (newNonce) cfg.nonce = newNonce;
    if (path.indexOf('auth/logout') === 0) cfg.nonce = '';
    var data = null, text = '';
    try { text = await res.text(); data = text ? JSON.parse(text) : null; } catch (e) { data = null; }
    if (!res.ok) {
      var msg = data && data.message;
      if (!msg) {
        // Not the portal answering: a firewall, the host or the server stopped the request first. Say so, with its reason.
        var plain = text.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
        var why = (/(Block reason|Reason)\s*:?\s*([^.]{3,120})/i.exec(plain) || [])[2] || '';
        var waf = res.headers.get('x-sucuri-id') || /sucuri/i.test(text) ? 'the website firewall (Sucuri)' : /wordfence/i.test(text) ? 'the Wordfence security plugin' : /mod_security|modsecurity|not acceptable/i.test(text) ? 'the web host\'s security filter' : 'the web server';
        msg = res.status === 413 ? 'The file is too large for ' + waf + ' (413).' : (res.status === 403 || res.status === 406) ? 'This was blocked by ' + waf + ' before it reached the portal (' + res.status + ')' + (why ? ': ' + why : '') + '.' : 'Request failed (' + res.status + ')' + (plain ? ': ' + plain.slice(0, 140) : '');
      }
      var e2 = new Error(msg);
      e2.status = res.status; e2.code = data && data.code; throw e2;
    }
    return data;
  }

  /* ---------- one submission at a time ----------
     A tap on Submit / Save / Send (or any form submit) blocks the screen at once, a "Submitting…" popup shows while the
     request runs, and the same request is never sent twice while the first is still on its way. Covers every module. */
  var QUIET = /^(chat\/|notifications\/read|auth\/logout)/;   // instant-feel actions: still never sent twice, but no popup
  var SUBMIT_WORDS = /^\s*(download|pdf|open|view|export|regenerate|submit|save|send|create|add|post|publish|approve|deny|reject|decline|return|send back|mark|assign|sign|upload|clock|confirm|delete|remove|update|apply|request|complete|finish|reset|import|invite|accept|start|end|close case|reopen|record|log|transfer|change password|set password)\b/i;
  var lock = null, lockTimer = null, pending = 0, lastTap = 0, inflight = {};
  function lockEl() {
    if (!lock) {
      lock = document.createElement('div'); lock.className = 'sendlock'; lock.setAttribute('aria-live', 'assertive');
      lock.innerHTML = '<div class="busy__card"><div class="spinner"></div><b>Submitting…</b><span class="small muted">Please wait, don\'t tap again.</span></div>';
      ['click', 'pointerdown', 'touchstart', 'keydown'].forEach(function (ev) { lock.addEventListener(ev, function (e) { e.preventDefault(); e.stopPropagation(); }, { passive: false }); });
    }
    if (!lock.parentNode) document.body.appendChild(lock);
    return lock;
  }
  function shield() {   // invisible right after the tap; released if no request follows (e.g. a "required field" message)
    var l = lockEl(); clearTimeout(lockTimer);
    lockTimer = setTimeout(function () { if (!pending) release(); }, 700);
    return l;
  }
  /* What the popup says: the action itself, not always "Submitting…" */
  function actionLabel(method, path) {
    var p = String(path || '');
    if (method === 'GET') return 'Loading…';
    if (/^auth\/login/.test(p)) return 'Signing in…';
    if (/\/sign(\/|$|\?)|\/ack(\/|$)/.test(p)) return 'Signing…';
    if (/regenerate/.test(p)) return 'Regenerating…';
    if (/\/review(\/|$)/.test(p)) return 'Reviewing…';
    if (/^uploads/.test(p)) return 'Uploading…';
    if (/import/.test(p)) return 'Importing…';
    if (/resend|reset-link|\/test$/.test(p)) return 'Sending…';
    if (method === 'DELETE') return 'Deleting…';
    if (method === 'POST' && /assign/.test(p)) return 'Assigning…';
    if (/decision|decide/.test(p)) return 'Processing…';
    if (method === 'PATCH' || method === 'PUT') return 'Saving…';
    if (/templates|settings|drafts|designations|\/times$|^posts|^shifts|^tasks|^calls|^cases|^credentials|^users/.test(p)) return 'Saving…';
    if (/^notes|^dutysheets|^leave|complete|^application|^timesheets\/guest|^time\//.test(p)) return 'Submitting…';
    return 'Processing…';
  }
  function showPopup(method, path) {
    var l = lockEl(); clearTimeout(lockTimer);
    l.querySelector('b').textContent = actionLabel(method, path);
    l.querySelector('span').textContent = method === 'GET' ? 'One moment…' : 'Please wait, don\'t tap again.';
    // the page's own popup ("Building the PDF…") already says what is happening: just keep blocking taps
    l.classList.toggle('is-open', !document.querySelector('.busy'));
  }
  function release() { clearTimeout(lockTimer); if (lock && lock.parentNode) lock.parentNode.removeChild(lock); if (lock) lock.classList.remove('is-open'); }
  if (typeof document !== 'undefined') {
    document.addEventListener('click', function (e) {
      var b = e.target && e.target.closest && e.target.closest('button, input[type=submit], [role=button]');
      if (!b || b.disabled) return;
      lastTap = Date.now();
      var label = (b.getAttribute('aria-label') || b.value || b.textContent || '').trim();
      if (b.type === 'submit' && b.form) return;   // the form's submit event (next) does it
      if (b.hasAttribute('data-ok') || SUBMIT_WORDS.test(label)) shield();
    }, true);
    document.addEventListener('submit', function (e) {
      if (lock && lock.parentNode) { e.preventDefault(); e.stopImmediatePropagation(); return; }   // second tap / Enter: ignored
      lastTap = Date.now(); shield();
    }, true);
  }
  if (typeof MutationObserver !== 'undefined' && typeof document !== 'undefined') {
    // a tap that only opened a dialog (Add user, Delete → "Are you sure?") or changed the page: let the person carry on
    var mo = new MutationObserver(function (muts) {
      if (!lock || !lock.parentNode || pending) return;
      for (var i = 0; i < muts.length; i++) for (var j = 0; j < muts[i].addedNodes.length; j++) { var n = muts[i].addedNodes[j]; if (n.nodeType === 1 && n !== lock && n.matches && n.matches('.modal, .sheet, [role=dialog], [role=alertdialog]')) { release(); return; } }
    });
    var watchBody = function () { mo.observe(document.body, { childList: true }); };
    if (document.body) watchBody(); else document.addEventListener('DOMContentLoaded', watchBody);
    window.addEventListener('hashchange', function () { if (!pending) release(); });
  }
  function guarded(method, path, body, opts) {
    opts = opts || {};
    if (method === 'GET') {   // something the person tapped is loading: say so if it takes a moment
      if (opts.quiet || Date.now() - lastTap > 1500 || !lock || !lock.parentNode) return call(method, path, body);
      pending++; var lt = setTimeout(function () { showPopup('GET', path); }, 350);
      return call(method, path, body).finally(function () { clearTimeout(lt); if (--pending <= 0) { pending = 0; release(); } });
    }
    var key = method + ' ' + path + ' ' + (body ? JSON.stringify(body) : '');
    if (inflight[key]) return inflight[key];   // the very same request is already on its way: don't send it again
    var user = !opts.quiet && !QUIET.test(path) && Date.now() - lastTap < 5000;   // quiet: background autosave, never a popup
    if (user) { pending++; showPopup(method, path); }
    var pr = call(method, path, body).finally(function () {
      delete inflight[key];
      if (user && --pending <= 0) { pending = 0; release(); }
    });
    inflight[key] = pr;
    return pr;
  }

  window.API = {
    config: cfg,
    get: function (p, o) { return guarded('GET', p, undefined, o); },
    post: function (p, b, o) { return guarded('POST', p, b || {}, o); },
    put: function (p, b, o) { return guarded('PUT', p, b || {}, o); },
    patch: function (p, b, o) { return guarded('PATCH', p, b || {}, o); },
    del: function (p, b, o) { return guarded('DELETE', p, b, o); },
    actionLabel: actionLabel,
    /* An image data URI in web-safe base64, for small images sent inside JSON (signatures). */
    safeImage: function (uri) { return String(uri || '').replace(/^(data:image\/[a-z]+;base64,)(.*)$/, function (m, h, d) { return h + d.replace(/\+/g, '-').replace(/\//g, '_'); }); },
    /* Send a big base64 file in ~300 KB pieces (firewalls refuse bodies over ~1 MB). Returns the upload key. */
    upload: async function (b64) {
      // Web-safe base64 ("-" and "_" instead of "+" and "/"): firewalls such as Sucuri block runs like "////////" as path attacks.
      b64 = String(b64 || '').replace(/^data:[^,]*,/, '').replace(/\+/g, '-').replace(/\//g, '_');
      var key = Array.from(crypto.getRandomValues(new Uint8Array(16))).map(function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
      var SIZE = 300000, total = Math.max(1, Math.ceil(b64.length / SIZE)); // SIZE is a multiple of 4, so every piece is valid base64
      for (var i = 0; i < total; i++) await guarded('POST', 'uploads', { key: key, index: i, total: total, data: b64.slice(i * SIZE, (i + 1) * SIZE) });
      return key;
    }
  };

  /* ---------- helpers ---------- */
  var H = window.H = {};
  H.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  H.nl2br = function (s) { return H.esc(s).replace(/\n/g, '<br>'); };
  H.ymd = function (d) { d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  H.addDays = function (s, n) { var d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return H.ymd(d); };
  H.weekStart = function (s) { var d = new Date((s || H.ymd()) + 'T12:00:00'); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return H.ymd(d); };
  H.fmtDate = function (s, opts) { if (!s) return '—'; var d = new Date(s.length === 10 ? s + 'T12:00:00' : s); return d.toLocaleDateString(undefined, opts || { month: 'short', day: 'numeric', year: 'numeric' }); };
  H.fmtTime = function (s) { if (!s) return '—'; return new Date(s).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }); };
  H.fmtHM = function (hm) { if (!hm) return ''; var p = hm.split(':'), h = +p[0]; return (h % 12 || 12) + ':' + p[1] + (h < 12 ? ' AM' : ' PM'); };
  H.hours = function (min) { return (Math.round((min || 0) / 60 * 100) / 100).toFixed(2); };
  H.ago = function (s) {
    var m = Math.round((Date.now() - new Date(s)) / 60000);
    if (m < 1) return 'just now'; if (m < 60) return m + 'm ago';
    var h = Math.round(m / 60); if (h < 24) return h + 'h ago';
    return H.fmtDate(s, { month: 'short', day: 'numeric' });
  };
  H.initials = function (n) { return String(n || '?').split(/\s+/).map(function (w) { return w[0]; }).slice(0, 2).join('').toUpperCase(); };
  H.avatar = function (n, size) {
    var hue = 0; String(n || '').split('').forEach(function (c) { hue = (hue * 31 + c.charCodeAt(0)) % 360; });
    return '<span class="avatar' + (size ? ' avatar--' + size : '') + '" style="--h:' + hue + '">' + H.esc(H.initials(n)) + '</span>';
  };
  H.badge = function (status) {
    var map = { open: 'info', draft: 'muted', pending: 'warn', submitted: 'warn', approved: 'ok', active: 'ok', reviewed: 'ok', rejected: 'bad', suspended: 'bad', declined: 'bad', unverified: 'muted', new: 'info', verifying: 'warn', assessment: 'info', on_hold: 'muted', discharged: 'muted', published: 'ok', high: 'bad', normal: 'muted' };
    return '<span class="badge badge--' + (map[status] || 'muted') + '">' + H.esc(String(status || '').replace(/_/g, ' ')) + '</span>';
  };
  H.formData = function (form) {
    var o = {};
    new FormData(form).forEach(function (v, k) {
      if (k.slice(-2) === '[]') { k = k.slice(0, -2); (o[k] = o[k] || []).push(v); } else o[k] = v;
    });
    return o;
  };
})();
