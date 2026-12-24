/* CHCS Portal — application (views, router, shell). Vanilla JS, no build step. */
(function () {
  'use strict';
  var esc = H.esc, MODULES = window.CHCS_MODULES, CFG = API.config;
  var ASSET = CFG.assetBase || '';
  var state = { user: null, designations: [], counts: {}, pollers: [] };

  /* ================================================================ icons */
  var IP = {
    drop: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
    inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.5 5h13l3.5 7v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-6z"/>',
    pill: '<path d="M10.5 20.5a5 5 0 0 1-7-7l10-10a5 5 0 0 1 7 7z"/><path d="M8.5 8.5l7 7"/>',
    pen: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r="1"/><circle cx="3.5" cy="12" r="1"/><circle cx="3.5" cy="18" r="1"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M17 8l-5-5-5 5M12 3v12"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    lungs: '<path d="M12 4v8M12 12c-1.5-1.5-3-2-4-1.5C5 12 4 17 4.5 19.5 5 21 7 21 8.5 20c1.5-1 2.5-3 3.5-5M12 12c1.5-1.5 3-2 4-1.5 3 1.5 4 6.5 3.5 9-.5 1.5-2.5 1.5-4 .5-1.5-1-2.5-3-3.5-5"/>',
    band: '<path d="M7.5 20.5l-4-4a2.8 2.8 0 0 1 0-4l9-9a2.8 2.8 0 0 1 4 0l4 4a2.8 2.8 0 0 1 0 4l-9 9a2.8 2.8 0 0 1-4 0z"/><path d="M10 10h.01M14 14h.01M12 12h.01M10 14h.01M14 10h.01"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    home: '<path d="M3 11l9-8 9 8v9a2 2 0 0 1-2 2h-4v-6H9v6H5a2 2 0 0 1-2-2z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    sheet: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
    check: '<path d="M20 6L9 17l-5-5"/>',
    checkc: '<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>',
    cash: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/>',
    folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    note: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',
    form: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8M8 11h3M8 15h3M13 11l1.5 1.5L17 10M13 15l1.5 1.5L17 14"/>',
    cal: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    news: '<path d="M4 4h13v16H6a2 2 0 0 1-2-2zM17 8h3v10a2 2 0 0 1-2 2"/><path d="M8 8h5M8 12h5M8 16h3"/>',
    grad: '<path d="M22 10L12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
    brief: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
    users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
    tag: '<path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8z"/><circle cx="7" cy="7" r="1.5"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 6l-10 7L2 6"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    log: '<path d="M4 6h16M4 12h16M4 18h10"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    x: '<path d="M18 6L6 18M6 6l12 12"/>',
    out: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
    send: '<path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/>',
    dl: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
    phone: '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/>',
    left: '<path d="M15 18l-6-6 6-6"/>',
    right: '<path d="M9 18l6-6-6-6"/>',
    more: '<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>',
    heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8z"/>',
    lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/>',
    bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>',
    call: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    nurse: '<path d="M12 2l7 3v6c0 5-3 8.5-7 11-4-2.5-7-6-7-11V5l7-3z"/><path d="M12 8v6M9 11h6"/>',
    ext: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3"/>'
  };
  function ico(n) { return '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (IP[n] || IP.home) + '</svg>'; }

  /* ================================================================ UI kit */
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function on(root, ev, sel, fn) { root.addEventListener(ev, function (e) { var t = e.target.closest(sel); if (t && root.contains(t)) fn(e, t); }); }
  function toast(msg, kind) {
    var box = $('#toasts'); var t = document.createElement('div');
    t.className = 'toast' + (kind ? ' toast--' + kind : ''); t.setAttribute('role', 'status'); t.textContent = msg;
    box.appendChild(t); setTimeout(function () { t.remove(); }, Math.min(9000, Math.max(3800, String(msg).length * 55))); // longer messages stay up long enough to read
  }
  function fail(e) { toast(e && e.message ? e.message : 'Something went wrong.', 'bad'); }
  function modal(title, bodyHtml, opts) {
    opts = opts || {};
    var wrap = document.createElement('div'); wrap.className = 'modal';
    wrap.innerHTML = '<div class="modal__card' + (opts.wide ? ' modal__card--wide' : '') + '" role="dialog" aria-modal="true" aria-label="' + esc(title) + '"><div class="modal__head"><h2>' + esc(title) + '</h2><button class="btn btn--ghost btn--icon btn--sm" data-close aria-label="Close">' + ico('x') + '</button></div>' + bodyHtml + '</div>';
    document.body.appendChild(wrap);
    var prev = document.activeElement;
    function close() { wrap.remove(); document.removeEventListener('keydown', key); if (prev && prev.focus) prev.focus(); }
    function key(e) { if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', key);
    wrap.addEventListener('click', function (e) { if (e.target === wrap || e.target.closest('[data-close]')) close(); });
    var f = wrap.querySelector('input:not([type=hidden]),select,textarea,button:not([data-close])'); if (f) setTimeout(function () { f.focus(); }, 30);
    if (opts.mount) opts.mount(wrap, close);
    return close;
  }
  function confirmBox(title, text, okLabel, danger) {
    return new Promise(function (res) {
      var done = false;
      var close = modal(title, '<div class="modal__body"><p>' + esc(text) + '</p></div><div class="modal__foot"><button class="btn btn--ghost" data-close>Cancel</button><button class="btn ' + (danger ? 'btn--red' : '') + '" data-ok>' + esc(okLabel || 'Confirm') + '</button></div>', {
        mount: function (w, c) { w.querySelector('[data-ok]').onclick = function () { done = true; c(); res(true); }; new MutationObserver(function () { if (!document.body.contains(w) && !done) res(false); }).observe(document.body, { childList: true }); }
      });
      return close;
    });
  }
  /* Busy popup: "Building…" then "Submitting…" then "Submitted successfully" */
  var busyEl = null;
  function busy(text) {
    if (!busyEl) { busyEl = document.createElement('div'); busyEl.className = 'busy'; busyEl.setAttribute('role', 'alertdialog'); busyEl.setAttribute('aria-live', 'assertive'); document.body.appendChild(busyEl); }
    busyEl.innerHTML = '<div class="busy__card"><div class="spinner"></div><b>' + esc(text) + '</b></div>';
  }
  function busyDone(text) {
    if (!busyEl) busy('');
    busyEl.innerHTML = '<div class="busy__card"><div class="success-check">✓</div><b>' + esc(text || 'Submitted successfully') + '</b></div>';
    var el = busyEl; busyEl = null; setTimeout(function () { el.remove(); }, 1500);
  }
  function busyClose() { if (busyEl) { busyEl.remove(); busyEl = null; } }
  var DONE_WORDS = { 'Submitting…': 'Submitted successfully', 'Saving…': 'Saved', 'Deleting…': 'Deleted', 'Signing…': 'Signed', 'Reviewing…': 'Reviewed', 'Marking reviewed…': 'Marked reviewed', 'Importing…': 'Imported', 'Assigning…': 'Assigned', 'Sending…': 'Sent', 'Regenerating…': 'Regenerated', 'Uploading…': 'Uploaded', 'Processing…': 'Done', 'Publishing…': 'Published', 'Cancelling…': 'Cancelled' };
  async function submitting(fn, label) {
    busy(label || 'Submitting…');
    try { var r = await fn(); busyDone(DONE_WORDS[label || 'Submitting…'] || 'Done'); return r; } catch (e) { busyClose(); fail(e); throw e; }
  }

  /* ================================================================ permissions */
  function can(p) { return !!(state.user && state.user.permissions.indexOf(p) !== -1); }
  function isApplicant() { return state.user && state.user.type === 'applicant'; }
  function typeLabel(u) { return { admin: 'Administrator', office: 'Office', field: 'Field staff', applicant: 'Applicant' }[u.type] || u.type; }

  /* ================================================================ router */
  var routes = [];
  function route(pattern, def) { def.re = new RegExp('^' + pattern.replace(/:(\w+)/g, '(?<$1>[^/]+)') + '$'); routes.push(def); }
  function go(h) { if (location.hash === h) render(); else location.hash = h; }

  async function render() {
    state.pollers.forEach(clearInterval); state.pollers = [];
    // leaving a note any way (back swipe, tab bar, menu) must not leave the page locked or the hidden form running
    document.body.style.overflow = ''; document.body.classList.remove('note-open');
    $$('iframe[data-vn-hidden]').forEach(function (f) { if (f.parentNode) f.parentNode.removeChild(f); });
    $$('.modal').forEach(function (m) { m.parentNode.removeChild(m); }); // a page change closes any open dialog
    var hash = location.hash.replace(/^#\/?/, '') || 'dashboard';
    var path = hash.split('?')[0], query = {};
    if (hash.indexOf('?') !== -1) new URLSearchParams(hash.split('?')[1]).forEach(function (v, k) { query[k] = v; });
    var r = routes.find(function (x) { return x.re.test(path); });
    if (!r) { go('#/dashboard'); return; }
    var params = path.match(r.re).groups || {};
    document.body.setAttribute('data-route', path.split('/')[0]);

    if (!r.public && !state.user) { try { state.user = (await API.get('me')).user; } catch (e) { state.user = null; } }
    if (!r.public && !state.user) { sessionStorage.setItem('chcs_after_login', location.hash); go('#/login'); return; }
    if (r.public) { var dr = $('.drawer'); if (dr) dr.parentNode.removeChild(dr); document.title = r.title + ' · CHCS Portal'; renderAuth(await r.render(params, query)); fillAuthSocial(); if (r.mount) r.mount($('#app'), params, query); return; }

    if (state.user.status === 'pending' && path !== 'profile') { renderShell(); setContent(pendingView()); $('#pending-out').onclick = function () { $('#logout-link').click(); }; return; }
    if (isApplicant() && ['application', 'news', 'profile'].indexOf(path) === -1) { go('#/application'); return; }
    if (r.perm && !(Array.isArray(r.perm) ? r.perm.some(can) : can(r.perm))) { renderShell(); $('.topbar__title').textContent = 'No access'; setContent('<div class="card"><div class="empty">' + ico('lock') + '<h2>No access</h2><p>You don\'t have access to this section. Ask your administrator if you need it.</p><a class="btn" href="#/dashboard">Back to dashboard</a></div></div>'); return; }

    renderShell(r.nav || path.split('/')[0]);
    // Fresh content element per page so click handlers from earlier pages never pile up.
    var oldC = $('#content'), freshC = oldC.cloneNode(false); oldC.parentNode.replaceChild(freshC, oldC);
    var title = typeof r.title === 'function' ? r.title(params) : r.title;
    $('.topbar__title').textContent = title; document.title = title + ' · CHCS Portal';
    setContent('<div class="loading"><div class="spinner"></div></div>');
    try {
      var html = await r.render(params, query);
      setContent(html);
      if (r.mount) await r.mount($('#content'), params, query);
    } catch (e) {
      if (e.status === 401) { state.user = null; go('#/login'); return; }
      setContent('<div class="card"><div class="empty">' + ico('x') + '<h2>Couldn\'t load this page</h2><p>' + esc(e.message) + '</p><button class="btn" onclick="location.reload()">Try again</button></div></div>');
    }
    window.scrollTo(0, 0);
  }
  function setContent(html) { $('#content').innerHTML = html; }

  /* ================================================================ shell */
  function navItems() {
    var u = state.user, items = [];
    function add(group, key, label, icon, href, show, count) { if (show) items.push({ group: group, key: key, label: label, icon: icon, href: href, count: count }); }
    if (isApplicant()) {
      add('Apply', 'application', 'My application', 'brief', '#/application', true);
      add('Apply', 'news', 'News', 'news', '#/news', true);
      return items;
    }
    if (u.status === 'pending') return items;
    var office = u.type !== 'field';
    add('Home', 'dashboard', 'Dashboard', 'home', '#/dashboard', true);
    add('Home', 'news', 'News & posts', 'news', '#/news', true);
    add('Home', 'chat', 'Chat', 'chat', '#/chat', can('chat'), state.counts.unread);
    add('Home', 'calls', 'Call dashboard', 'call', '#/calls', can('calls'), state.counts.myCalls);
    add('Home', 'directory', 'Staff directory', 'users', '#/directory', state.user.type !== 'applicant');
    add('Time & pay', 'clock', 'Time clock', 'clock', '#/clock', can('clock') && office);
    add('Time & pay', 'worked', 'Worked time', 'log', '#/worked', (can('clock') && office) || can('approvals') || can('payroll') || can('time_edit'));
    add('Time & pay', 'leave', 'Vacation & sick leave', 'sun', '#/leave', (can('leave') && office) || can('leave_manage'), state.counts.pendingLeave);
    add('Timesheet', 'timesheet', 'Timesheet', 'sheet', '#/timesheet', can('timesheet'), state.counts.timesheetsToSign);
    add('Timesheet', 'timesheet-center', 'Timesheet Center', 'upload', '#/timesheet-center', can('timesheet_assign'));
    add('Timesheet', 'dutysheets', 'Timesheet review', 'checkc', '#/dutysheets', state.user.type !== 'field' && (can('intake') || can('payroll') || can('approvals') || can('delete_records') || can('timesheet_assign')));
    add('Time & pay', 'approvals', 'Approvals', 'checkc', '#/approvals', can('approvals'), state.counts.pendingApprovals);
    add('Time & pay', 'payroll', 'Payroll export', 'cash', '#/payroll', can('payroll'));
    add('Patients', 'cases', 'Intake & cases', 'folder', '#/cases', can('intake'), state.counts.newCases);
    add('Patients', 'assessment', 'Visit Note', 'heart', '#/assessment', can('assessment') || can('notes_assign'), state.counts.notesAssigned);
    add('Patients', 'notes', 'Submitted Notes', 'note', '#/notes', can('assessment') || can('notes_review'), can('notes_review') ? state.counts.notesToReview : state.counts.notesReturned);
    add('Patients', 'forms', 'Forms', 'form', '#/forms', can('forms'));
    add('Schedule', 'calendar', can('calendar_manage') ? 'Office calendar' : 'My calendar', 'cal', '#/calendar', can('calendar') || can('calendar_manage'));
    add('Schedule', 'tasks', 'Tasks & deadlines', 'sheet', '#/tasks', can('tasks') && office, state.counts.myTasks);
    add('In-services', 'inservices', 'In-services', 'grad', '#/inservices', can('inservices'), state.counts.inservicesDue);
    add('In-services', 'admin-review', 'In-service review', 'checkc', '#/admin/inservice-review', can('training_manage') || !!state.counts.reviewAccess, state.counts.pendingReviews);
    add('In-services', 'admin-training', 'In-service Center', 'nurse', '#/admin/training', can('training_manage'));
    add('Training', 'orientation', 'Orientation', 'compass', '#/orientation', can('orientation'));
    add('Admin', 'applications', 'Applications', 'brief', '#/applications', can('applications'), state.counts.pendingApplications);
    add('Admin', 'credentials', 'Staff credentials', 'shield', '#/credentials', can('credentials'), state.counts.expiringCredentials);
    add('Admin', 'admin-users', 'Users & access', 'users', '#/admin/users', can('users'), state.counts.pendingUsers);
    add('Admin', 'admin-designations', 'Designations', 'tag', '#/admin/designations', can('users'));
    add('Admin', 'admin-forms', 'Form builder', 'form', '#/admin/forms', state.user.type === 'admin');
    add('Admin', 'admin-email', 'Email & API', 'mail', '#/admin/email', can('settings'));
    add('Admin', 'admin-website', 'Website & social', 'globe', '#/admin/website', can('settings') || can('news_manage'));
    add('Admin', 'admin-audit', 'Audit log', 'log', '#/admin/audit', can('audit'));
    return items;
  }
  function renderShell(active) {
    var u = state.user;
    if (!$('.shell')) {
      $('#app').innerHTML =
        (CFG.mode === 'demo' ? '<div class="demo-banner">Demo mode — data is saved only in this browser. Don\'t enter real patient or employee information. <button id="demo-reset">Reset demo data</button></div>' : '') +
        '<div class="shell"><aside class="side" id="side" aria-label="Main navigation"></aside><div class="main"><header class="topbar"><button class="btn btn--ghost btn--icon menu-btn" id="menu-btn" aria-label="Open menu" aria-controls="side" aria-expanded="false">' + ico('menu') + '</button><div class="topbar__title grow"></div><button class="btn btn--ghost btn--icon bell" id="bell" aria-label="Notifications">' + ico('bell') + '<span class="bell__count hidden" id="bell-count"></span></button><a class="btn btn--ghost btn--icon" href="#/profile" aria-label="My profile">' + H.avatar(u.name, 'sm') + '</a></header><main id="content" class="content" tabindex="-1"></main></div></div><nav class="tabbar" id="tabbar" aria-label="Quick navigation"></nav>' +
        (CFG.mode === 'demo' ? '<button class="btn inbox-fab" id="inbox-fab" aria-label="Demo inbox">' + ico('mail') + '<span>Demo inbox</span></button>' : '');
      $('#menu-btn').onclick = function () { toggleSide(true); };
      window.addEventListener('scroll', function () { var t = $('.topbar'); if (t) t.classList.toggle('is-scrolled', window.scrollY > 4); }, { passive: true });
      if ($('#demo-reset')) $('#demo-reset').onclick = async function () { if (await confirmBox('Reset demo data?', 'All demo changes in this browser will be erased and the sample data restored.', 'Reset')) { await API.post('demo/reset'); state.user = null; go('#/login'); location.reload(); } };
      if ($('#inbox-fab')) $('#inbox-fab').onclick = demoInbox;
      $('#bell').onclick = openNotifications;
      refreshCounts();
      state.countTimer = setInterval(refreshCounts, 30000);
      startPulse();
    }
    var items = navItems(), groups = {};
    items.forEach(function (i) { (groups[i.group] = groups[i.group] || []).push(i); });
    var side = '<a class="side__brand" href="#/dashboard"><img src="' + ASSET + 'assets/logo.png" alt=""><span><b>CHCS Portal</b><small>Complete Home Care</small></span></a>';
    Object.keys(groups).forEach(function (g) {
      side += '<div class="nav-group"><div class="nav-group__title">' + esc(g) + '</div><nav class="nav">' + groups[g].map(function (i) {
        return '<a href="' + i.href + '" class="' + (i.key === active ? 'is-active' : '') + '"' + (i.key === active ? ' aria-current="page"' : '') + '>' + ico(i.icon) + '<span>' + esc(i.label) + '</span>' + (i.count ? '<span class="count">' + i.count + '</span>' : '') + '</a>';
      }).join('') + '</nav></div>';
    });
    side += '<div class="nav-group"><nav class="nav"><a href="#/profile" class="' + (active === 'profile' ? 'is-active' : '') + '">' + ico('user') + '<span>My profile</span></a><a href="#" id="install-link" class="' + (window.__installPrompt ? '' : 'hidden') + '">' + ico('phone') + '<span>Install app</span></a>' + (CFG.mode === 'demo' ? '<a href="#" id="inbox-link">' + ico('mail') + '<span>Demo inbox</span></a>' : '') + '<a href="#" id="logout-link">' + ico('out') + '<span>Sign out</span></a></nav></div>';
    side += '<div class="side__user">' + H.avatar(u.name) + '<div class="grow"><b>' + esc(u.name) + '</b><small>' + esc(u.designation || typeLabel(u)) + '</small></div></div>';
    side += '<div class="side__social" id="side-social">' + socialIcons(state.social || {}, 'soc soc--side') + '</div>';
    $('#side').innerHTML = side;
    $('#side').onclick = function (e) { if (e.target.closest('a')) toggleSide(false); };
    $('#logout-link').onclick = async function (e) { e.preventDefault(); await API.post('auth/logout'); state.user = null; clearInterval(state.countTimer); clearInterval(state.pulseTimer); state.pulse = null; $('#app').innerHTML = ''; go('#/login'); };
    $('#install-link').onclick = function (e) { e.preventDefault(); installApp(); };
    if ($('#inbox-link')) $('#inbox-link').onclick = function (e) { e.preventDefault(); demoInbox(); };
    // bottom tab bar (phone)
    var keys = ['dashboard', 'clock', 'calls', 'timesheet', 'chat', 'inservices', 'calendar', 'cases', 'application', 'news'];
    var tabs = keys.map(function (k) { return items.find(function (i) { return i.key === k; }); }).filter(Boolean).slice(0, 4);
    $('#tabbar').innerHTML = tabs.map(function (i) { return '<a href="' + i.href + '" class="' + (i.key === active ? 'is-active' : '') + '">' + ico(i.icon) + '<span>' + esc(i.label.replace('Time clock', 'Clock').replace('Intake & cases', 'Cases').replace('My calendar', 'Calendar').replace('Office calendar', 'Calendar').replace('Tasks & deadlines', 'Tasks').replace('News & posts', 'News').replace('Call dashboard', 'Calls')) + '</span>' + (i.count ? '<span class="count">' + i.count + '</span>' : '') + '</a>'; }).join('') + '<button type="button" id="tab-more">' + ico('more') + '<span>More</span></button>';
    $('#tab-more').onclick = function () { toggleSide(true); };
    if (!state.social) loadSocial().then(function (s) { var el = $('#side-social'); if (el) el.innerHTML = socialIcons(s, 'soc soc--side'); });
  }
  function toggleSide(open) {
    var s = $('#side'); if (!s) return;
    s.classList.toggle('is-open', open); $('#menu-btn').setAttribute('aria-expanded', open ? 'true' : 'false');
    var scrim = $('.scrim');
    if (open && !scrim) { scrim = document.createElement('div'); scrim.className = 'scrim'; scrim.onclick = function () { toggleSide(false); }; document.body.appendChild(scrim); }
    if (!open && scrim) scrim.remove();
  }
  async function refreshCounts() {
    if (!state.user || state.user.status !== 'active' || isApplicant()) return;
    try {
      var d = await API.get('dashboard');
      var changed = JSON.stringify(state.counts) !== JSON.stringify(d);
      state.counts = d; state.dash = d;
      if (changed && $('.shell')) { var active = ($('.nav a.is-active') || {}).getAttribute && $('.nav a.is-active').getAttribute('href'); renderShell(active ? navItems().filter(function (i) { return i.href === active; }).map(function (i) { return i.key; })[0] : ''); }
    } catch (e) { /* offline */ }
  }

  /* ================================================================ notifications */
  // One light request every 12s: new notifications, new chat messages, unread counts.
  // Also marks chat messages as "delivered" (✓✓) for the sender.
  function startPulse() {
    clearInterval(state.pulseTimer);
    state.pulse = { since: null, msgSince: null };
    pulse(); state.pulseTimer = setInterval(pulse, 12000);
  }
  async function pulse() {
    if (!state.user || state.user.status !== 'active' || isApplicant()) return;
    var first = state.pulse.since === null;
    try {
      var d = await API.get('pulse?since=' + (state.pulse.since || 0) + '&msgSince=' + (state.pulse.msgSince || 0));
      setBell(d.unreadNotifications);
      if (state.counts.unread !== d.unreadChat) { state.counts.unread = d.unreadChat; var a = $('.nav a[href="#/chat"] .count'); if (a || d.unreadChat) refreshCounts(); }
      if (!first) {
        d.notifications.forEach(function (n) { systemNotify(n.title, n.body, n.link, 'n' + n.id); });
        var inChat = location.hash.indexOf('#/chat/') === 0 && !document.hidden;
        d.messages.forEach(function (m) { if (!(inChat && location.hash === '#/chat/' + m.convId)) systemNotify(m.userName + (m.title && m.title !== m.userName ? ' · ' + m.title : ''), m.body, '#/chat/' + m.convId, 'm' + m.id); });
        if (d.notifications.length) d.notifications.slice(0, 2).forEach(function (n) { if (!document.hidden) toast(n.title); });
      }
      state.pulse.since = d.lastNotifId; state.pulse.msgSince = d.lastMsgId;
    } catch (e) { /* offline */ }
  }
  function setBell(n) { var c = $('#bell-count'); if (!c) return; c.textContent = n > 99 ? '99+' : n; c.classList.toggle('hidden', !n); }
  function notifyPermission() { return 'Notification' in window ? Notification.permission : 'unsupported'; }
  async function enableNotifications() {
    if (!('Notification' in window)) { toast('This browser does not support notifications. On iPhone, install the app to your Home Screen first.'); return; }
    var r = await Notification.requestPermission();
    toast(r === 'granted' ? 'Notifications are on.' : 'Notifications are blocked. Allow them in your browser settings.', r === 'granted' ? 'ok' : 'bad');
    if (r === 'granted') systemNotify('Notifications are on', 'You will be alerted about new messages, calls and assignments.', '#/dashboard', 'test');
  }
  function systemNotify(title, body, link, tag) {
    if (notifyPermission() !== 'granted') return;
    var opts = { body: body || '', tag: 'chcs-' + tag, icon: ASSET + 'assets/icon-192.png', badge: ASSET + 'assets/favicon.png', data: { link: link || '#/dashboard' } };
    if (navigator.serviceWorker && navigator.serviceWorker.controller) navigator.serviceWorker.ready.then(function (reg) { reg.showNotification(title, opts); }).catch(function () {});
    else try { var n = new Notification(title, opts); n.onclick = function () { window.focus(); location.hash = link || '#/dashboard'; n.close(); }; } catch (e) { /* ignore */ }
  }
  if (navigator.serviceWorker) navigator.serviceWorker.addEventListener('message', function (e) { if (e.data && e.data.type === 'chcs-open') location.hash = e.data.link; });
  async function openNotifications() {
    var list = await API.get('notifications');
    var perm = notifyPermission();
    modal('Notifications', '<div class="modal__body">' + (perm !== 'granted' ? '<div class="alert alert--info" style="margin-bottom:14px">' + ico('bell') + '<span>Get alerts on this device for messages, calls and assignments. <button class="link" id="notif-enable">Turn on notifications</button></span></div>' : '') +
      (list.length ? '<ul class="list notif-list">' + list.map(function (n) { return '<li class="' + (n.read ? '' : 'is-unread') + '"><a class="item-link" href="' + esc(n.link || '#/dashboard') + '" data-notif="' + n.id + '"><div class="course__icon">' + ico({ call: 'call', leave: 'sun', inservice: 'grad', time: 'clock', shift: 'cal', account: 'users', application: 'brief' }[n.kind] || 'bell') + '</div><div class="grow"><b>' + esc(n.title) + '</b>' + (n.body ? '<div class="small muted">' + esc(n.body) + '</div>' : '') + '<div class="small muted">' + esc(H.ago(n.createdAt)) + '</div></div>' + (n.read ? '' : '<span class="dot" aria-label="Unread"></span>') + '</a></li>'; }).join('') + '</ul>' : '<div class="empty">' + ico('bell') + '<div>You\'re all caught up.</div></div>') + '</div><div class="modal__foot"><button class="btn btn--ghost" id="notif-all">Mark all as read</button><button class="btn" data-close>Close</button></div>', {
      mount: function (w, close) {
        var en = $('#notif-enable', w); if (en) en.onclick = function () { enableNotifications(); close(); };
        $('#notif-all', w).onclick = async function () { await API.post('notifications/read', { all: true }); setBell(0); close(); };
        on(w, 'click', '[data-notif]', function (e, a) { API.post('notifications/read', { ids: [+a.dataset.notif] }); close(); });
      }
    });
  }

  /* ================================================================ auth views */
  function renderAuth(inner) {
    $('#app').innerHTML = '<div class="auth"><section class="auth__brand"><a class="auth__logo" href="#/login"><img src="' + ASSET + 'assets/logo.png" alt=""><span><b>Complete Home Care Services</b><small>Staff &amp; Employee Portal</small></span></a>' +
      '<div class="auth__pitch"><h2>Everything your care team needs, <em>in one place.</em></h2><ul class="auth__list"><li>' + ico('clock') + 'Clock in, timesheets &amp; schedules</li><li>' + ico('chat') + 'Secure chat with the office</li><li>' + ico('grad') + 'In-services &amp; orientation</li><li>' + ico('folder') + 'Intake &amp; case management</li></ul></div>' +
      '<div class="auth__foot"><div class="auth__social" id="auth-social"></div>117-03 203rd Street, St. Albans, NY 11412 · (718) 528-5493</div></section><main class="auth__main"><div class="auth__card">' + inner + '</div></main></div>';
  }
  function fillAuthSocial() { loadSocial().then(function (s) { var el = $('#auth-social'); if (el) el.innerHTML = socialIcons(s, 'soc soc--light'); }); }
  function authTabs(active) { return '<div class="auth__tabs" role="tablist"><a href="#/login" class="' + (active === 'login' ? 'is-active' : '') + '">Sign in</a><a href="#/signup" class="' + (active === 'signup' ? 'is-active' : '') + '">Create account</a></div>'; }

  route('login', { public: true, title: 'Sign in', render: function () {
    return authTabs('login') + '<h1>Welcome back</h1><p class="muted">Sign in to the CHCS staff portal.</p><div id="auth-msg"></div>' +
      '<form id="login-form" class="stack" novalidate><label class="field"><span>Email</span><input class="input" name="email" type="email" autocomplete="email" required></label><label class="field"><span>Password</span><input class="input" name="password" type="password" autocomplete="current-password" required></label><div class="row row--between"><span></span><a href="#/forgot" class="small">Forgot password?</a></div><button class="btn btn--lg btn--block" type="submit">Sign in</button></form>' +
      (CFG.mode === 'demo' ? '<div class="demo-box"><b class="small">Demo accounts</b> <span class="small muted">(password <code>demo1234</code>)</span><div class="chips" style="margin-top:10px">' +
        [['admin@chcs.demo', 'Admin'], ['manager@chcs.demo', 'Office manager'], ['intake@chcs.demo', 'Intake coordinator'], ['nurse@chcs.demo', 'Nursing supervisor'], ['hha@chcs.demo', 'HHA (field)'], ['rn@chcs.demo', 'RN (field)'], ['applicant@chcs.demo', 'Job applicant'], ['pending@chcs.demo', 'Awaiting approval']].map(function (a) { return '<button type="button" class="chip" data-demo="' + a[0] + '">' + a[1] + '</button>'; }).join('') + '</div></div>' : '');
  }, mount: function (root) {
    var f = $('#login-form');
    f.onsubmit = async function (e) {
      e.preventDefault(); var d = H.formData(f), btn = f.querySelector('button[type=submit]'); btn.disabled = true;
      try {
        var r = await API.post('auth/login', d); state.user = r.user; if (r.nonce) CFG.nonce = r.nonce;
        var next = sessionStorage.getItem('chcs_after_login'); sessionStorage.removeItem('chcs_after_login');
        $('#app').innerHTML = ''; go(next && next.indexOf('login') === -1 ? next : (state.user.type === 'applicant' ? '#/application' : '#/dashboard'));
      } catch (err) {
        btn.disabled = false;
        $('#auth-msg').innerHTML = '<div class="alert alert--bad" style="margin-bottom:14px">' + esc(err.message) + (err.code === 'unverified' || /verify/i.test(err.message) ? ' <button class="link" id="resend">Resend link</button>' : '') + '</div>';
        if ($('#resend')) $('#resend').onclick = async function () { await API.post('auth/resend-verification', { email: d.email }); toast('Verification email sent.', 'ok'); };
      }
    };
    on(root, 'click', '[data-demo]', function (e, b) { f.email.value = b.dataset.demo; f.password.value = 'demo1234'; f.requestSubmit(); });
  } });

  route('signup', { public: true, title: 'Create account', render: async function () {
    var des = []; try { des = await API.get('designations'); } catch (e) { /* public list may be blocked */ }
    if (!des.length) des = [{ name: 'PCA', type: 'field' }, { name: 'HHA', type: 'field' }, { name: 'LPN', type: 'field' }, { name: 'RN', type: 'field' }];
    var opt = function (t) { return des.filter(function (d) { return d.type === t; }).map(function (d) { return '<option>' + esc(d.name) + '</option>'; }).join(''); };
    return authTabs('signup') + '<h1>Create your account</h1><p class="muted">You\'ll need to verify your email before you can continue.</p><div id="auth-msg"></div>' +
      '<form id="signup-form" class="stack" novalidate><div class="acct-types" role="radiogroup" aria-label="Account type">' +
      '<label class="acct-type"><input type="radio" name="accountType" value="applicant" checked><span><b>Apply for a job</b><span class="small muted">New PCA, HHA, LPN or RN applicant</span></span></label>' +
      '<label class="acct-type"><input type="radio" name="accountType" value="field"><span><b>Current field employee</b><span class="small muted">PCA, HHA, LPN or RN already working with CHCS</span></span></label>' +
      '<label class="acct-type"><input type="radio" name="accountType" value="office"><span><b>Office staff</b><span class="small muted">Requires administrator approval</span></span></label></div>' +
      '<label class="field hidden" id="des-field"><span>Your role</span><select class="input" name="designation" id="des-select"></select></label>' +
      '<div class="grid-2"><label class="field"><span>Full name</span><input class="input" name="name" autocomplete="name" required></label><label class="field"><span>Mobile phone</span><input class="input" name="phone" type="tel" autocomplete="tel"></label></div>' +
      '<label class="field"><span>Email</span><input class="input" name="email" type="email" autocomplete="email" required></label>' +
      '<label class="field"><span>Password <span class="muted">(8+ characters)</span></span><input class="input" name="password" type="password" autocomplete="new-password" minlength="8" required></label>' +
      '<button class="btn btn--lg btn--block" type="submit">Create account</button></form>' +
      '<template id="opt-field">' + opt('field') + '</template><template id="opt-office">' + opt('office') + '</template>';
  }, mount: function () {
    var f = $('#signup-form');
    function sync() { var t = f.accountType.value; $('#des-field').classList.toggle('hidden', t === 'applicant'); if (t !== 'applicant') $('#des-select').innerHTML = $('#opt-' + t).innerHTML; }
    f.addEventListener('change', function (e) { if (e.target.name === 'accountType') sync(); }); sync();
    f.onsubmit = async function (e) {
      e.preventDefault(); var d = H.formData(f), btn = f.querySelector('button[type=submit]'); btn.disabled = true;
      try { await API.post('auth/signup', d); renderAuth('<div class="stack"><div class="course__icon">' + ico('mail') + '</div><h1>Check your email</h1><p>We sent a verification link to <b>' + esc(d.email) + '</b>. Open it to activate your account.</p>' + (CFG.mode === 'demo' ? '<div class="alert alert--info">Demo mode: open the <b>Demo inbox</b> to find the link.</div><button class="btn" id="open-inbox">' + ico('mail') + ' Open demo inbox</button>' : '') + '<a href="#/login" class="btn btn--ghost">Back to sign in</a></div>'); if ($('#open-inbox')) $('#open-inbox').onclick = demoInbox; }
      catch (err) { btn.disabled = false; $('#auth-msg').innerHTML = '<div class="alert alert--bad" style="margin-bottom:14px">' + esc(err.message) + '</div>'; }
    };
  } });

  route('verify/:token', { public: true, title: 'Verify email', render: async function (p) {
    try {
      var r = await API.post('auth/verify', { token: p.token });
      return '<div class="stack"><div class="success-check">✓</div><h1 style="text-align:center">Email verified</h1><p style="text-align:center">' + (r.status === 'pending' ? 'Thanks! An administrator will review your account. We\'ll email you when it\'s approved.' : 'You can now sign in and complete your job application.') + '</p><a class="btn btn--lg btn--block" href="#/login">Sign in</a></div>';
    } catch (e) { return '<div class="stack"><h1>Link not valid</h1><div class="alert alert--bad">' + esc(e.message) + '</div><a class="btn" href="#/login">Back to sign in</a></div>'; }
  } });

  route('forgot', { public: true, title: 'Reset password', render: function () {
    return '<h1>Reset your password</h1><p class="muted">Enter your email and we\'ll send you a reset link.</p><form id="forgot-form" class="stack"><label class="field"><span>Email</span><input class="input" name="email" type="email" required></label><button class="btn btn--lg btn--block">Send reset link</button><a href="#/login" class="small">Back to sign in</a></form>';
  }, mount: function () { var f = $('#forgot-form'); f.onsubmit = async function (e) { e.preventDefault(); await API.post('auth/forgot', H.formData(f)); f.innerHTML = '<div class="alert alert--ok">If an account exists for that email, a reset link is on its way.' + (CFG.mode === 'demo' ? ' (Demo: check the Demo inbox.)' : '') + '</div><a href="#/login" class="btn btn--ghost">Back to sign in</a>' + (CFG.mode === 'demo' ? '<button type="button" class="btn" id="oi">Open demo inbox</button>' : ''); if ($('#oi')) $('#oi').onclick = demoInbox; }; } });

  route('reset/:token', { public: true, title: 'Choose a new password', render: function () {
    return '<h1>Choose a new password</h1><form id="reset-form" class="stack"><label class="field"><span>New password (8+ characters)</span><input class="input" name="password" type="password" minlength="8" autocomplete="new-password" required></label><button class="btn btn--lg btn--block">Save password</button><div id="auth-msg"></div></form>';
  }, mount: function (root, p) { var f = $('#reset-form'); f.onsubmit = async function (e) { e.preventDefault(); try { await API.post('auth/reset', { token: p.token, password: f.password.value }); toast('Password saved. Please sign in.', 'ok'); go('#/login'); } catch (err) { $('#auth-msg').innerHTML = '<div class="alert alert--bad">' + esc(err.message) + '</div>'; } }; } });

  function pendingView() {
    return '<div class="card" style="max-width:640px;margin:20px auto"><div class="card__body stack" style="text-align:center;padding:40px 28px"><div class="course__icon" style="margin:0 auto">' + ico('shield') + '</div><h1>Waiting for approval</h1><p class="muted">Your email is verified. An administrator needs to approve your account and set your access before you can use the portal. You\'ll get an email as soon as it\'s approved.</p><p class="small muted">Questions? Call the office at <a href="tel:7185285493">(718) 528-5493</a>.</p><div class="row" style="justify-content:center"><button class="btn btn--ghost" onclick="location.reload()">Check again</button><button class="btn btn--ghost" id="pending-out">Sign out</button></div></div></div>';
  }

  /* ================================================================ dashboard */
  route('dashboard', { title: 'Dashboard', render: async function () {
    var d = await API.get('dashboard'); state.counts = d; var u = state.user;
    var hr = new Date().getHours(), greet = hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening';
    var html = '<div class="hero-card"><div class="row row--between"><div><div class="small" style="opacity:.8">' + esc(new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })) + '</div><h1>' + greet + ', ' + esc(u.name.split(' ')[0]) + '</h1><div style="opacity:.85">' + esc(u.designation || typeLabel(u)) + '</div></div><div class="row">' +
      (can('clock') && u.type !== 'field' ? '<a class="btn ' + (d.openEntry ? 'btn--red' : '') + '" href="#/clock">' + ico('clock') + (d.openEntry ? 'Clocked in · ' + H.fmtTime(d.openEntry.start) : 'Clock in') + '</a>' : '') +
      (can('chat') ? '<a class="btn btn--ghost" href="#/chat">' + ico('chat') + 'Messages' + (d.unread ? ' (' + d.unread + ')' : '') + '</a>' : '') + '</div></div></div>';
    var stats = [];
    if (d.inservicesDue != null && u.type === 'field') stats.push(['grad', 'In-services to do', d.inservicesDue, 'See due dates', '#/inservices']);
    if (d.myCalls != null) stats.push(['call', 'Calls for me', d.myCalls, 'Open call-backs', '#/calls?filter=mine']);
    if (d.myTasks != null) stats.push(['sheet', 'Tasks due soon', d.myTasks, 'Next 7 days + overdue', '#/tasks']);
    if (can('clock') && u.type !== 'field') stats.push(['clock', 'Hours this week', H.hours(d.weekMinutes), 'Mon–Sun', '#/clock']);
    if (d.pendingLeave != null) stats.push(['sun', 'Leave to approve', d.pendingLeave, 'Pending requests', '#/leave?tab=manage']);
    if (d.pendingApprovals != null) stats.push(['checkc', 'Time to approve', d.pendingApprovals, 'Pending entries', '#/approvals']);
    if (d.newCases != null) stats.push(['folder', 'New referrals', d.newCases, 'New + verifying', '#/cases']);
    if (d.pendingApplications != null) stats.push(['brief', 'Applications', d.pendingApplications, 'Waiting for review', '#/applications']);
    if (d.notesToReview) stats.push(['note', 'Notes to review', d.notesToReview, 'Submitted notes waiting', '#/notes']);
    if (d.notesAssigned) stats.push(['inbox', 'Visit notes assigned', d.notesAssigned, 'Assigned to you by the office', '#/assessment']);
    if (d.notesReturned) stats.push(['note', 'Notes sent back', d.notesReturned, 'Correct and resubmit', '#/notes?tab=mine']);
    if (d.expiringCredentials) stats.push(['shield', 'Credentials to renew', d.expiringCredentials, 'Expired or due in 30 days', '#/credentials']);
    if (d.pendingUsers != null) stats.push(['users', 'Accounts to approve', d.pendingUsers, 'Verified, waiting', '#/admin/users']);
    if (d.inservicesDue != null && u.type !== 'field') stats.push(['grad', 'In-services to do', d.inservicesDue, 'Assigned to you', '#/inservices']);
    if (can('chat')) stats.push(['chat', 'Unread messages', d.unread, 'All conversations', '#/chat']);
    html += '<div class="stats">' + stats.slice(0, 8).map(function (s) { return '<a class="stat" href="' + s[4] + '"><div class="stat__label">' + ico(s[0]) + esc(s[1]) + '</div><div class="stat__value">' + esc(s[2]) + '</div><div class="stat__hint">' + esc(s[3]) + '</div></a>'; }).join('') + '</div>';
    html += '<div class="cards cards--2"><section class="card"><div class="card__head"><h2>News &amp; announcements</h2><a href="#/news" class="small">All posts</a></div>' + (d.posts.length ? d.posts.map(postHtml).join('') : '<div class="empty">No posts yet.</div>') + '</section>';
    html += '<section class="card"><div class="card__head"><h2>My upcoming shifts</h2>' + (can('calendar') || can('calendar_manage') ? '<a href="#/calendar" class="small">Calendar</a>' : '') + '</div>' + (d.upcomingShifts.length ? '<ul class="list">' + d.upcomingShifts.map(function (s) { return '<li><div class="course__icon">' + ico('cal') + '</div><div class="grow"><b>' + esc(s.title) + '</b><div class="small muted">' + esc(H.fmtDate(s.date, { weekday: 'short', month: 'short', day: 'numeric' })) + ' · ' + H.fmtHM(s.start) + '–' + H.fmtHM(s.end) + (s.location ? ' · ' + esc(s.location) : '') + '</div></div></li>'; }).join('') + '</ul>' : '<div class="empty">' + ico('cal') + '<div>No upcoming shifts.</div></div>') + '</section></div>';
    return html;
  } });

  function postHtml(p) {
    var aud = { public: 'Website + portal', staff: 'All staff', office: 'Office', field: 'Field staff' }[p.audience];
    return '<article class="post"><div class="post__meta">' + (p.pinned ? '<span class="badge badge--brand">Pinned</span>' : '') + '<span class="badge badge--muted">' + esc(aud) + '</span>' + (p.status === 'draft' ? H.badge('draft') : '') + '<span>' + esc(p.authorName || 'CHCS') + ' · ' + esc(H.fmtDate(p.publishedAt || p.createdAt)) + '</span></div><h3>' + esc(p.title) + '</h3><div class="post__body">' + esc(p.body.length > 360 ? p.body.slice(0, 360) + '…' : p.body) + '</div></article>';
  }

  /* ================================================================ news & posts */
  route('news', { title: 'News & posts', render: async function () {
    var posts = await API.get('posts');
    return '<div class="page-head"><div><h1>News &amp; posts</h1><p>Agency announcements. Posts marked “Website” also appear on chcsny.com.</p></div>' + (can('news_manage') ? '<button class="btn" id="new-post">' + ico('plus') + 'New post</button>' : '') + '</div>' +
      '<section class="card">' + (posts.length ? posts.map(function (p) { return '<div>' + postHtml(p) + (can('news_manage') ? '<div class="row" style="padding:0 20px 16px"><button class="btn btn--ghost btn--sm" data-edit="' + p.id + '">Edit</button><button class="btn btn--ghost btn--sm" data-del="' + p.id + '">Delete</button></div>' : '') + '</div>'; }).join('') : '<div class="empty">' + ico('news') + '<div>No posts yet.</div></div>') + '</section>';
  }, mount: async function (root) {
    var posts = can('news_manage') ? await API.get('posts') : [];
    function editor(p) {
      p = p || { audience: 'staff', status: 'published' };
      modal(p.id ? 'Edit post' : 'New post', '<form class="modal__body stack" id="post-form"><label class="field"><span>Title</span><input class="input" name="title" required value="' + esc(p.title || '') + '"></label><label class="field"><span>Message</span><textarea class="input" name="body" rows="8">' + esc(p.body || '') + '</textarea></label><div class="grid-2"><label class="field"><span>Who sees it</span><select class="input" name="audience">' + [['public', 'Website + all staff'], ['staff', 'All staff (portal only)'], ['office', 'Office staff only'], ['field', 'Field staff only']].map(function (o) { return '<option value="' + o[0] + '"' + (p.audience === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label><label class="field"><span>Status</span><select class="input" name="status"><option value="published">Published</option><option value="draft"' + (p.status === 'draft' ? ' selected' : '') + '>Draft</option></select></label></div><label class="field"><span>Image URL <span class="muted">(optional)</span></span><input class="input" name="imageUrl" value="' + esc(p.imageUrl || '') + '"></label><label class="check"><input type="checkbox" name="pinned"' + (p.pinned ? ' checked' : '') + '> Pin to the top of the dashboard</label></form><div class="modal__foot"><button class="btn btn--ghost" data-close>Cancel</button><button class="btn" id="post-save">' + (p.id ? 'Save' : 'Publish') + '</button></div>', {
        mount: function (w, close) { $('#post-save', w).onclick = async function () { var d = H.formData($('#post-form', w)); d.pinned = !!d.pinned; try { await submitting(function () { return p.id ? API.patch('posts/' + p.id, d) : API.post('posts', d); }, p.id ? 'Saving…' : 'Publishing…'); close(); render(); } catch (e) { /* shown */ } }; }
      });
    }
    var nb = $('#new-post', root); if (nb) nb.onclick = function () { editor(); };
    on(root, 'click', '[data-edit]', function (e, b) { editor(posts.find(function (p) { return p.id === +b.dataset.edit; })); });
    on(root, 'click', '[data-del]', async function (e, b) { if (await confirmBox('Delete post?', 'This removes the post from the portal' + ' and the website.', 'Delete', true)) { await API.del('posts/' + b.dataset.del); toast('Post deleted.'); render(); } });
  } });

  /* ================================================================ time clock */
  route('clock', { title: 'Time clock', perm: 'clock', render: async function () {
    if (state.user.type === 'field') return '<div class="card"><div class="empty">' + ico('clock') + '<h2>Clock in with HHAeXchange</h2><p>Field staff clock in and out of visits in the HHAeXchange app.</p></div></div>';
    var res = await Promise.all([API.get('time/entries?from=' + H.addDays(H.ymd(), -13)), API.get('settings/time'), API.get('me').catch(function () { return {}; })]), list = res[0];
    var sched = (res[2] && res[2].user && res[2].user.schedule) || res[1];
    var open = list.find(function (t) { return t.status === 'open'; });
    var week = list.filter(function (t) { return t.date >= H.weekStart() && t.end; }).reduce(function (a, t) { return a + t.minutes; }, 0);
    return '<div class="cards cards--2"><section class="card"><div class="clock"><div class="muted">' + esc(new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })) + '</div><div class="clock__time" id="clock-now"></div>' +
      '<div class="clock__ring" id="ring"><div><span class="small muted">' + (open ? 'On the clock' : 'This week') + '</span><b id="elapsed">' + (open ? '' : H.hours(week) + 'h') + '</b><span class="small muted">' + (open ? 'since ' + H.fmtTime(open.start) : 'of 40h') + '</span></div></div>' +
      '<button class="btn clock-btn ' + (open ? 'btn--red' : 'btn--ok') + '" id="clock-btn" data-open="' + (open ? 1 : 0) + '">' + ico('clock') + (open ? 'Clock out' : 'Clock in') + '</button><p class="small muted" style="margin-top:12px">Your location is recorded only if you allow it.</p></div></section>' +
      '<section class="card"><div class="card__head"><h2>Recent punches</h2><span class="small muted">Last 2 weeks</span></div><p class="small muted" style="padding:0 20px">Your schedule: <b>' + esc(schedText(sched)) + '</b>. Time inside it is approved automatically.</p>' + timeTable(list.filter(function (t) { return t.source === 'clock' || t.source === 'manual'; }), false) + '</section></div>';
  }, mount: function (root) {
    function tick() { var n = $('#clock-now'); if (!n) return; n.textContent = new Date().toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit', second: '2-digit' }); }
    tick(); state.pollers.push(setInterval(tick, 1000));
    var btn = $('#clock-btn');
    API.get('time/entries?status=open').then(function (l) {
      var o = l[0]; if (!o) return;
      function el() { var m = (Date.now() - new Date(o.start)) / 60000, e = $('#elapsed'); if (!e) return; e.textContent = Math.floor(m / 60) + 'h ' + String(Math.floor(m % 60)).padStart(2, '0') + 'm'; $('#ring').style.setProperty('--p', Math.min(100, m / 480 * 100) + '%'); }
      el(); state.pollers.push(setInterval(el, 15000));
    });
    btn.onclick = async function () {
      var out = btn.dataset.open === '1'; btn.disabled = true;
      var geo = null;
      if (!out && navigator.geolocation) geo = await new Promise(function (res) { navigator.geolocation.getCurrentPosition(function (p) { res({ lat: +p.coords.latitude.toFixed(5), lng: +p.coords.longitude.toFixed(5), acc: Math.round(p.coords.accuracy) }); }, function () { res(null); }, { timeout: 5000, maximumAge: 60000 }); });
      try { var t = await API.post(out ? 'time/clock-out' : 'time/clock-in', { geo: geo }); toast(!out ? 'Clocked in. Have a great day!' : t.status === 'approved' ? 'Clocked out. Your hours are approved.' : 'Clocked out. Outside your schedule, so it was sent for approval: ' + (t.flag || 'outside schedule') + '.', 'ok'); refreshCounts(); render(); } catch (e) { btn.disabled = false; fail(e); }
    };
  } });

  function timeTable(list, withUser, selectable) {
    if (!list.length) return '<div class="empty">' + ico('clock') + '<div>' + (selectable ? 'Nothing to approve. Time inside the work schedule is approved automatically.' : 'No entries.') + '</div></div>';
    return '<div class="table-wrap"><table class="table table--cards"><thead><tr>' + (selectable ? '<th><input type="checkbox" id="sel-all" aria-label="Select all"></th>' : '') + (withUser ? '<th>Employee</th>' : '') + '<th>Date</th><th>In</th><th>Out</th><th class="right">Hours</th>' + (selectable ? '<th>Outside schedule</th>' : '') + '<th>Status</th></tr></thead><tbody>' +
      list.map(function (t) {
        return '<tr>' + (selectable ? '<td><input type="checkbox" class="sel" value="' + t.id + '" aria-label="Select entry"></td>' : '') + (withUser ? '<td data-label="Employee"><b>' + esc(t.userName) + '</b><div class="small muted">' + esc(t.designation) + '</div></td>' : '') +
          '<td data-label="Date">' + esc(H.fmtDate(t.date, { weekday: 'short', month: 'short', day: 'numeric' })) + '</td><td data-label="In">' + H.fmtTime(t.start) + '</td><td data-label="Out">' + (t.end ? H.fmtTime(t.end) : '—') + '</td><td data-label="Hours" class="right"><b>' + (t.end ? H.hours(t.minutes) : '—') + '</b></td>' +
          (selectable ? '<td data-label="Outside schedule"><span class="flag">' + ico('clock') + esc(t.flag || 'Outside schedule') + '</span></td>' : '') +
          '<td data-label="Status">' + H.badge(t.status) + (t.autoApproved ? '<div class="small muted">automatic</div>' : '') + (!selectable && t.status === 'pending' && t.flag ? '<div class="small muted">' + esc(t.flag) + '</div>' : '') + (t.decisionNote ? '<div class="small" style="color:var(--red)">' + esc(t.decisionNote) + '</div>' : '') + '</td></tr>';
      }).join('') + '</tbody></table></div>';
  }

  /* work schedule helpers (office time approval) */
  var DOW = [[1, 'Mon'], [2, 'Tue'], [3, 'Wed'], [4, 'Thu'], [5, 'Fri'], [6, 'Sat'], [0, 'Sun']];
  function schedText(r) { if (!r) return '—'; var d = DOW.filter(function (x) { return r.days.indexOf(x[0]) !== -1; }).map(function (x) { return x[1]; }); var txt = d.join(', '); if (d.join() === 'Mon,Tue,Wed,Thu,Fri') txt = 'Mon–Fri'; else if (d.length === 7) txt = 'Every day'; return txt + ' · ' + H.fmtHM(r.start) + ' – ' + H.fmtHM(r.end); }
  function schedFields(r, prefix) {
    r = r || { days: [1, 2, 3, 4, 5], start: '09:00', end: '17:00' };
    return '<div class="field"><span class="label">Work days</span><div class="dow">' + DOW.map(function (x) { return '<label><input type="checkbox" name="' + prefix + 'day" value="' + x[0] + '"' + (r.days.indexOf(x[0]) !== -1 ? ' checked' : '') + '><span>' + x[1] + '</span></label>'; }).join('') + '</div></div><div class="grid-2"><label class="field"><span>Starts</span><input class="input" type="time" name="' + prefix + 'start" value="' + esc(r.start) + '"></label><label class="field"><span>Ends</span><input class="input" type="time" name="' + prefix + 'end" value="' + esc(r.end) + '"></label></div>';
  }
  function readSched(w, prefix) { return { days: $$('input[name=' + prefix + 'day]:checked', w).map(function (i) { return +i.value; }), start: $('input[name=' + prefix + 'start]', w).value, end: $('input[name=' + prefix + 'end]', w).value }; }

  /* ================================================================ timesheet (field) */
  /* Typed time boxes (instead of the phone's time wheel): "9", "930", "9:30", "9:30p", "21:30". AM/PM switch beside it.
     The real value (24-hour HH:MM) lives in a hidden input with the field's name, so forms read it as before. */
  function parseTyped(text, ap) {
    var t = String(text || '').trim().toLowerCase().replace(/\s+/g, ''); if (!t) return '';
    var m = /^(\d{1,2})(?::?(\d{2}))?([ap])?\.?m?\.?$/.exec(t); if (!m) return null;
    var h = +m[1], mi = +(m[2] || 0), a = m[3] || null; if (mi > 59 || h > 23) return null;
    if (!a && h <= 12 && ap) a = ap === 'PM' ? 'p' : 'a';
    if (a) { if (h > 12 || h === 0) return null; if (a === 'p' && h < 12) h += 12; if (a === 'a' && h === 12) h = 0; }
    return String(h).padStart(2, '0') + ':' + String(mi).padStart(2, '0');
  }
  function timeField(name, label, value, big) {
    var h = value ? +value.slice(0, 2) : null, ap = h == null ? '' : (h >= 12 ? 'PM' : 'AM'), shown = value ? ((h % 12) || 12) + ':' + value.slice(3) : '';
    return '<div class="field"><label class="label" for="tf-' + name + '">' + esc(label) + '</label><div class="tfield"><input class="input' + (big ? ' input--lg' : '') + '" id="tf-' + name + '" data-time-for="' + name + '" inputmode="numeric" autocomplete="off" placeholder="e.g. 9:30" value="' + esc(shown) + '" aria-describedby="tf-' + name + '-hint">' +
      '<div class="tfield__ap" role="group" aria-label="AM or PM"><button type="button" data-ap="AM" class="' + (ap === 'AM' ? 'is-on' : '') + '">AM</button><button type="button" data-ap="PM" class="' + (ap === 'PM' ? 'is-on' : '') + '">PM</button></div></div>' +
      '<small class="muted tfield__hint" id="tf-' + name + '-hint">Type the time, e.g. 9 or 930 or 9:30</small><input type="hidden" name="' + name + '" value="' + esc(value || '') + '"></div>';
  }
  function bindTimeFields(root) {
    $$('[data-time-for]', root).forEach(function (inp) {
      var wrap = inp.closest('.field'), hidden = $('input[type=hidden][name="' + inp.dataset.timeFor + '"]', wrap), hint = $('.tfield__hint', wrap), apBtns = $$('[data-ap]', wrap);
      function ap() { var b = apBtns.find(function (x) { return x.classList.contains('is-on'); }); return b ? b.dataset.ap : ''; }
      function setAp(v) { apBtns.forEach(function (x) { x.classList.toggle('is-on', x.dataset.ap === v); }); }
      function update(final) {
        var raw = inp.value.trim(), typedAp = /[ap]/i.exec(raw);
        if (typedAp) setAp(typedAp[0].toLowerCase() === 'p' ? 'PM' : 'AM');
        var v0 = parseTyped(raw.replace(/[apm.\s]/gi, ''), '');
        if (v0) {
          var h0 = +v0.slice(0, 2);
          if (h0 > 12 || h0 === 0) setAp(h0 >= 12 ? 'PM' : 'AM');        // 24-hour time typed: it decides
          else if (!ap()) setAp(h0 === 12 || h0 <= 6 ? 'PM' : 'AM');       // a guess; tap AM / PM to change it
        }
        var v = parseTyped(raw, ap());
        hidden.value = v || ''; inp.classList.toggle('is-bad', !!raw && !v);
        hint.textContent = raw && !v ? 'That time doesn\'t look right. Try 9:30 or 930.' : (v ? H.fmtHM(v) : 'Type the time, e.g. 9 or 930 or 9:30');
        if (final && v) { var h2 = +v.slice(0, 2); inp.value = ((h2 % 12) || 12) + ':' + v.slice(3); }
        hidden.dispatchEvent(new Event('input', { bubbles: true }));
      }
      inp.addEventListener('input', function () { update(false); });
      inp.addEventListener('blur', function () { update(true); });
      apBtns.forEach(function (b) { b.onclick = function () { setAp(b.dataset.ap); update(true); }; });
      if (hidden.value) update(true);
    });
  }

  /* ================================================================ timesheet (field): one-day duty sheet, mobile first */
  function durMin(a, b) { if (!/^\d{2}:\d{2}$/.test(a || '') || !/^\d{2}:\d{2}$/.test(b || '')) return null; var x = +a.slice(0, 2) * 60 + +a.slice(3), y = +b.slice(0, 2) * 60 + +b.slice(3); if (y <= x) y += 1440; return y - x; }
  function durText(m) { return m == null ? '—' : Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0') + ' min'; }
  function canReviewDuty() { return can('intake') || can('payroll') || can('approvals') || can('delete_records') || can('timesheet_assign'); }

  /* Finger / mouse signature pad. Returns { el, value(), clear(), empty() } */
  function sigPad(host, preset, opts) {
    opts = opts || {};
    var typedUi = opts.typed ? '<div class="sig__typebar"><input class="input sig__type" type="text" autocomplete="name" placeholder="Type your full name to sign" aria-label="Type your full name to sign"><button type="button" class="linklike sig__mode">Draw instead</button></div>' : '';
    host.innerHTML = typedUi + '<div class="sig' + (opts.typed ? ' sig--typed' : '') + '"><canvas width="600" height="180" aria-label="Sign here"></canvas><span class="sig__hint">' + (opts.typed ? 'Your typed name appears here as your signature' : 'Sign here with your finger') + '</span><button type="button" class="btn btn--ghost btn--sm sig__clear">Clear</button></div>';
    var cv = $('canvas', host), ctx = cv.getContext('2d'), drawing = false, has = false, last = null, typing = !!opts.typed, ti = $('.sig__type', host);
    function drawTyped() {
      var name = ti.value.trim(); ctx.clearRect(0, 0, cv.width, cv.height);
      if (!name) { has = false; host.querySelector('.sig').classList.remove('is-signed'); return; }
      var size = 132; ctx.save(); ctx.fillStyle = '#141a4d'; ctx.textBaseline = 'middle';
      do { ctx.font = '600 ' + size + 'px "Dancing Script", "Segoe Script", "Brush Script MT", "Snell Roundhand", cursive'; size -= 4; } while (ctx.measureText(name).width > cv.width - 24 && size > 28);
      ctx.fillText(name, 12, cv.height / 2 + 8); ctx.restore();
      has = true; host.querySelector('.sig').classList.add('is-signed');
    }
    if (ti) {
      ti.addEventListener('input', function () { drawTyped(); if (document.fonts && document.fonts.load) document.fonts.load('600 60px "Dancing Script"').then(function () { if (typing) drawTyped(); }).catch(function () {}); });
      $('.sig__mode', host).onclick = function () {
        typing = !typing; this.textContent = typing ? 'Draw instead' : 'Type instead'; ti.hidden = !typing;
        host.querySelector('.sig').classList.toggle('sig--typed', typing);
        host.querySelector('.sig__hint').textContent = typing ? 'Your typed name appears here as your signature' : 'Sign here with your finger';
        ctx.clearRect(0, 0, cv.width, cv.height); has = false; host.querySelector('.sig').classList.remove('is-signed'); if (typing) drawTyped();
      };
    }
    ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#141a4d';
    function pt(e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * cv.width / r.width, y: (e.clientY - r.top) * cv.height / r.height }; }
    cv.addEventListener('pointerdown', function (e) { if (typing) return; drawing = true; last = pt(e); cv.setPointerCapture(e.pointerId); e.preventDefault(); });
    cv.addEventListener('pointermove', function (e) { if (!drawing) return; var p = pt(e); ctx.beginPath(); ctx.moveTo(last.x, last.y); ctx.lineTo(p.x, p.y); ctx.stroke(); last = p; if (!has) { has = true; host.querySelector('.sig').classList.add('is-signed'); } e.preventDefault(); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) { cv.addEventListener(ev, function () { drawing = false; }); });
    $('.sig__clear', host).onclick = function () { ctx.clearRect(0, 0, cv.width, cv.height); has = false; host.querySelector('.sig').classList.remove('is-signed'); if (ti) ti.value = ''; };
    if (preset) { var im = new Image(); im.onload = function () { ctx.drawImage(im, 0, 0, cv.width, cv.height); }; im.src = preset; has = true; host.querySelector('.sig').classList.add('is-signed'); }
    return { empty: function () { return !has; }, value: function () { return has ? cv.toDataURL('image/png') : ''; } };
  }

  async function dutyPdf(id, asBytes) {
    var d = await API.get('dutysheets/' + id);
    await loadScript(ASSET + 'vendor/jspdf.umd.min.js');
    var pdf = new window.jspdf.jsPDF({ unit: 'pt', format: 'letter', compress: true }), W = 612, M = 40, y = 44, navy = [20, 26, 77], grey = [107, 113, 148];
    pdf.setTextColor.apply(pdf, grey); pdf.setFontSize(9); pdf.text('Complete Home Care Services, Inc. · 117-03 203rd St, St. Albans, NY 11412 · (718) 528-5493', M, y);
    y += 22; pdf.setTextColor.apply(pdf, navy); pdf.setFont('helvetica', 'bold'); pdf.setFontSize(17); pdf.text('Home Health Aide Daily Duty Sheet', M, y);
    y += 14; pdf.setDrawColor(90, 98, 181); pdf.setLineWidth(1.2); pdf.line(M, y, W - M, y);
    var info = [['Aide', d.userName + (d.designation ? ' (' + d.designation + ')' : '')], ['Patient', d.patientName + (d.patientNumber ? '   #' + d.patientNumber : '')], ['Visit date', H.fmtDate(d.visitDate, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })], ['Time in', H.fmtHM(d.start)], ['Time out', H.fmtHM(d.end) + (d.end <= d.start ? ' (next day)' : '')], ['Total hours', durText(d.minutes) + '  (' + (d.minutes / 60).toFixed(2) + ' hours)']];
    y += 20; pdf.setFontSize(10);
    info.forEach(function (r, i) { var col = i % 2, x = M + col * 270, yy = y + Math.floor(i / 2) * 18; pdf.setFont('helvetica', 'normal'); pdf.setTextColor.apply(pdf, grey); pdf.text(r[0], x, yy); pdf.setFont('helvetica', 'bold'); pdf.setTextColor(20, 20, 30); pdf.text(String(r[1]), x + 70, yy); });
    y += 3 * 18 + 8;
    pdf.setFont('helvetica', 'bold'); pdf.setTextColor.apply(pdf, navy); pdf.setFontSize(11); pdf.text('Duties performed', M, y); y += 8;
    var done = d.duties || [], colW = (W - 2 * M - 16) / 2, cols = [M, M + colW + 16], ys = [y + 12, y + 12];
    (window.CHCS_DUTIES || []).forEach(function (sec, si) {
      var c = si < 3 ? 0 : 1, yy = ys[c];
      pdf.setFont('helvetica', 'bold'); pdf.setFontSize(8.5); pdf.setTextColor.apply(pdf, navy); pdf.text(sec[0].toUpperCase(), cols[c], yy); yy += 12;
      pdf.setFont('helvetica', 'normal'); pdf.setTextColor(30, 30, 40);
      sec[1].forEach(function (item) {
        var on = done.indexOf(item) !== -1, lines = pdf.splitTextToSize(item, colW - 16);
        pdf.setDrawColor(120, 120, 140); pdf.setLineWidth(0.7); pdf.rect(cols[c], yy - 7.5, 8, 8);
        if (on) { pdf.setDrawColor(31, 122, 76); pdf.setLineWidth(1.4); pdf.line(cols[c] + 1.5, yy - 3.5, cols[c] + 3.5, yy - 1); pdf.line(cols[c] + 3.5, yy - 1, cols[c] + 7, yy - 6.5); }
        pdf.text(lines, cols[c] + 13, yy); yy += 10.5 * lines.length + 1.5;
      });
      ys[c] = yy + 6;
    });
    y = Math.max(ys[0], ys[1]) + 2;
    if (d.other) { pdf.setFont('helvetica', 'bold'); pdf.setFontSize(9); pdf.text('Other:', M, y); pdf.setFont('helvetica', 'normal'); pdf.text(pdf.splitTextToSize(d.other, W - 2 * M - 40), M + 36, y); y += 18; }
    y += 6; var sw = (W - 2 * M - 30) / 2;
    [['Client signature', d.clientSignature, d.clientName || d.patientName], ['Aide signature', d.aideSignature, d.userName]].forEach(function (s, i) {
      var x = M + i * (sw + 30);
      try { if (s[1]) pdf.addImage(s[1], s[1].indexOf('image/jpeg') > 0 ? 'JPEG' : 'PNG', x, y, Math.min(sw, 200), 60, undefined, 'FAST'); } catch (e) { /* unreadable image */ }
      pdf.setDrawColor(60, 60, 80); pdf.setLineWidth(0.8); pdf.line(x, y + 64, x + sw, y + 64);
      pdf.setFontSize(8.5); pdf.setTextColor.apply(pdf, grey); pdf.text(s[0] + ': ' + s[2], x, y + 76);
    });
    y += 96; pdf.setFontSize(8); pdf.setTextColor.apply(pdf, grey);
    pdf.text('Submitted in the CHCS Portal on ' + new Date(d.createdAt).toLocaleString() + '. Sheet #' + d.id + '.', M, y);
    pdf.text('In a patient emergency call 911, then notify Complete Home Care at (718) 528-5493.', M, y + 12);
    var safe = function (s) { return String(s || '').replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, ''); };
    var dname = 'Duty_Sheet_' + d.visitDate + '_' + safe(d.patientName) + '_' + safe(d.userName) + '.pdf';
    if (asBytes) return { name: dname, bytes: new Uint8Array(pdf.output('arraybuffer')) };
    pdf.save(dname);
  }
  document.addEventListener('click', async function (e) {
    var b = e.target.closest && e.target.closest('[data-dutypdf]'); if (!b) return;
    b.disabled = true; try { await dutyPdf(b.dataset.dutypdf); } catch (err) { fail(err); } b.disabled = false;
  });

  function dutyRows(list, office) {
    if (!list.length) return '<div class="empty">' + ico('sheet') + '<div>No duty sheets here yet.</div></div>';
    return '<div class="table-wrap"><table class="table table--cards"><thead><tr><th>Visit date</th>' + (office ? '<th>Aide</th>' : '') + '<th>Patient</th><th>Time</th><th class="right">Hours</th><th class="right">Duties</th><th></th></tr></thead><tbody>' + list.map(function (d) {
      return '<tr><td data-label="Visit date" class="nowrap"><b>' + esc(H.fmtDate(d.visitDate, { weekday: 'short', month: 'short', day: 'numeric' })) + '</b></td>' + (office ? '<td data-label="Aide"><b>' + esc(d.userName) + '</b><div class="small muted">' + esc(d.designation) + '</div></td>' : '') +
        '<td data-label="Patient">' + esc(d.patientName) + (d.patientNumber ? '<div class="small muted">#' + esc(d.patientNumber) + '</div>' : '') + '</td><td data-label="Time" class="nowrap">' + esc(H.fmtHM(d.start)) + ' – ' + esc(H.fmtHM(d.end)) + '</td><td data-label="Hours" class="right"><b>' + (d.minutes / 60).toFixed(2) + '</b></td><td data-label="Duties" class="right">' + (d.duties || []).length + '</td>' +
        '<td class="nowrap"><button class="btn btn--ghost btn--sm" data-dutypdf="' + d.id + '">' + ico('dl') + 'PDF</button>' + (can('delete_records') ? ' <button class="btn btn--ghost btn--sm btn--danger" data-dutydel="' + d.id + '" aria-label="Delete duty sheet">' + ico('trash') + '</button>' : '') + '</td></tr>';
    }).join('') + '</tbody></table></div>';
  }
  document.addEventListener('click', async function (e) {
    var b = e.target.closest && e.target.closest('[data-dutydel]'); if (!b) return;
    if (!(await confirmBox('Delete this duty sheet?', 'It is removed for good. Duty sheets are care records; New York requires agencies to keep them for at least 6 years.', 'Delete', true))) return;
    try { await API.del('dutysheets/' + b.dataset.dutydel); toast('Duty sheet deleted.', 'ok'); render(); } catch (err) { fail(err); }
  });

  function asgWhen(a) { return H.fmtDate(a.visitDate, { weekday: 'short', month: 'short', day: 'numeric' }) + ' · ' + (a.start ? H.fmtHM(a.start) + ' – ' + H.fmtHM(a.end) : 'times to enter'); }
  function dutiesHtml(pre) {
    return (window.CHCS_DUTIES || []).map(function (sec, si) {
      return '<details class="duty-sec"' + (si === 0 || sec[1].some(function (it) { return pre.indexOf(it) !== -1; }) ? ' open' : '') + '><summary><b>' + esc(sec[0]) + '</b><span class="duty-count" data-count="' + si + '">0 / ' + sec[1].length + '</span></summary><div class="duty-list">' + sec[1].map(function (item) { return '<label class="duty"><input type="checkbox" name="duty" value="' + esc(item) + '"' + (pre.indexOf(item) !== -1 ? ' checked' : '') + '><span>' + esc(item) + '</span></label>'; }).join('') + '</div></details>';
    }).join('');
  }
  route('timesheet', { title: 'Timesheet', perm: 'timesheet', render: async function (p, q) {
    var assigned = []; try { assigned = await API.get('dutysheets/assigned'); } catch (e) { /* none */ }
    var asg = q.assignment ? assigned.find(function (a) { return a.id === +q.assignment; }) : null;
    var tab = asg ? 'assigned' : (q.tab || (assigned.length ? 'assigned' : 'new'));
    var tabs = '<div class="tabs"><a href="#/timesheet?tab=assigned" class="' + (tab === 'assigned' ? 'is-active' : '') + '">' + ico('checkc') + ' Assigned to me' + (assigned.length ? ' <span class="badge badge--brand">' + assigned.length + '</span>' : '') + '</a><a href="#/timesheet?tab=new" class="' + (tab === 'new' ? 'is-active' : '') + '">' + ico('plus') + ' New duty sheet</a><a href="#/timesheet?tab=mine" class="' + (tab === 'mine' ? 'is-active' : '') + '">' + ico('sheet') + ' My duty sheets</a></div>';
    if (tab === 'assigned' && !asg) {
      return '<div class="page-head"><div><h1>Timesheet</h1><p>Duty sheets the office prepared for your visits. At the visit, tick what you did, sign, and have the patient sign.</p></div></div>' + tabs +
        '<section class="card">' + (assigned.length ? '<ul class="list">' + assigned.map(function (a) {
          return '<li><div class="course__icon">' + ico('sheet') + '</div><div class="grow"><b>' + esc(a.patientName) + '</b>' + (a.patientNumber ? ' <span class="small muted">#' + esc(a.patientNumber) + '</span>' : '') + '<div class="small">' + esc(asgWhen(a)) + (a.start ? ' · <b>' + (a.minutes / 60).toFixed(2) + ' h</b>' : '') + '</div>' + (a.notes ? '<div class="small muted">' + esc(a.notes) + '</div>' : '') + '<div class="small muted">From ' + esc(a.assignedByName) + '</div></div><a class="btn btn--sm" href="#/timesheet?assignment=' + a.id + '">' + ico('note') + 'Fill & sign</a></li>';
        }).join('') + '</ul>' : '<div class="empty">' + ico('check') + '<div>Nothing assigned to you right now.</div><a class="btn btn--ghost btn--sm" href="#/timesheet?tab=new">Start a duty sheet yourself</a></div>') + '</section>';
    }
    if (tab === 'mine') {
      var ws = q.week || H.weekStart(), we = H.addDays(ws, 6), list = await API.get('dutysheets?from=' + ws + '&to=' + we), tot = list.reduce(function (a, d) { return a + d.minutes; }, 0);
      return '<div class="page-head"><div><h1>Timesheet</h1><p>Your duty sheets for the week. Tap PDF to download one.</p></div><div class="row"><a class="btn btn--ghost btn--icon" href="#/timesheet?tab=mine&week=' + H.addDays(ws, -7) + '" aria-label="Previous week">' + ico('left') + '</a><b class="nowrap">' + esc(H.fmtDate(ws, { month: 'short', day: 'numeric' })) + ' – ' + esc(H.fmtDate(we, { month: 'short', day: 'numeric' })) + '</b><a class="btn btn--ghost btn--icon" href="#/timesheet?tab=mine&week=' + H.addDays(ws, 7) + '" aria-label="Next week">' + ico('right') + '</a></div></div>' + tabs +
        '<div class="stats"><div class="stat"><div class="stat__label">' + ico('sheet') + 'Visits</div><div class="stat__value">' + list.length + '</div></div><div class="stat"><div class="stat__label">' + ico('clock') + 'Hours this week</div><div class="stat__value">' + (tot / 60).toFixed(2) + '</div></div></div>' +
        '<section class="card">' + dutyRows(list, false) + '</section>';
    }
    var cases = []; try { cases = await API.get('cases'); } catch (e) { /* no assigned patients */ }
    var dl = cases.map(function (c) { return '<option value="' + esc(c.patientName) + '">'; }).join('');
    var pre = asg ? (asg.duties || []) : [];
    var duties = (window.CHCS_DUTIES || []).map(function (sec, si) {
      return '<details class="duty-sec"' + (si === 0 || sec[1].some(function (it) { return pre.indexOf(it) !== -1; }) ? ' open' : '') + '><summary><b>' + esc(sec[0]) + '</b><span class="duty-count" data-count="' + si + '">0 / ' + sec[1].length + '</span></summary><div class="duty-list">' + sec[1].map(function (item) { return '<label class="duty"><input type="checkbox" name="duty" value="' + esc(item) + '"' + (pre.indexOf(item) !== -1 ? ' checked' : '') + '><span>' + esc(item) + '</span></label>'; }).join('') + '</div></details>';
    }).join('');
    return '<div class="page-head"><div><h1>Timesheet</h1><p>' + (asg ? '<a href="#/timesheet?tab=assigned">← Assigned to me</a> · Tick what you did, sign, and have the patient sign.' : 'One duty sheet per visit. Enter the date and times, tick what you did, and sign with your client. The total is worked out for you.') + '</p></div></div>' + tabs +
      '<form id="duty-form" class="duty-form" novalidate>' +
      (asg ? '<section class="card"><div class="card__head"><h2>Visit</h2><span class="badge badge--brand">Prepared by ' + esc(asg.assignedByName) + '</span></div><div class="card__body stack">' +
        '<div class="asg-sum"><div><span class="small muted">Patient</span><b>' + esc(asg.patientName) + (asg.patientNumber ? ' <span class="muted">#' + esc(asg.patientNumber) + '</span>' : '') + '</b></div><div><span class="small muted">Visit date</span><b>' + esc(H.fmtDate(asg.visitDate, { weekday: 'long', month: 'long', day: 'numeric' })) + '</b></div>' + (asg.start ? '<div><span class="small muted">Time</span><b>' + esc(H.fmtHM(asg.start)) + ' – ' + esc(H.fmtHM(asg.end)) + '</b></div>' : '') + '</div>' +
        (asg.start ? '' : '<div class="alert alert--info small">No schedule was set for this visit. Enter the times you worked.</div><div class="grid-2 duty-times">' + timeField('start', 'Start time', '', true) + timeField('end', 'End time', '', true) + '</div>') +
        (asg.notes ? '<div class="alert alert--info small">' + esc(asg.notes) + '</div>' : '') +
        '<input type="hidden" name="patientName" value="' + esc(asg.patientName) + '"><input type="hidden" name="patientNumber" value="' + esc(asg.patientNumber || '') + '"><input type="hidden" name="visitDate" value="' + esc(asg.visitDate) + '">' + (asg.start ? '<input type="hidden" name="start" value="' + esc(asg.start) + '"><input type="hidden" name="end" value="' + esc(asg.end) + '">' : '') + '<input type="hidden" name="assignmentId" value="' + asg.id + '">' +
        '<div class="duty-total" id="duty-total"><div><span class="small muted">Total time</span><b id="dt-text">—</b></div><div class="right"><span class="small muted">Hours</span><b id="dt-hours">0.00</b></div></div><p class="small muted" id="dt-note" hidden>Ends after midnight, so it counts into the next day.</p>' +
        '<p class="small muted">The patient, date and times were filled in by the office. If something is wrong, message the office before you sign.</p></div></section>' :
      '<section class="card"><div class="card__head"><h2>Visit</h2></div><div class="card__body stack">' +
      '<div class="grid-2"><label class="field"><span>Patient name</span><input class="input" name="patientName" list="duty-patients" autocomplete="off" required value="' + (cases.length === 1 ? esc(cases[0].patientName) : '') + '"><datalist id="duty-patients">' + dl + '</datalist></label><label class="field"><span>Patient # <span class="muted">(optional)</span></span><input class="input" name="patientNumber" inputmode="numeric"></label></div>' +
      '<label class="field"><span>Visit date</span><input class="input input--lg" type="date" name="visitDate" value="' + H.ymd() + '" max="' + H.ymd() + '" required></label>' +
      '<div class="grid-2 duty-times">' + timeField('start', 'Start time', '', true) + timeField('end', 'End time', '', true) + '</div>' +
      '<div class="duty-total" id="duty-total"><div><span class="small muted">Total time</span><b id="dt-text">—</b></div><div class="right"><span class="small muted">Hours</span><b id="dt-hours">0.00</b></div></div><p class="small muted" id="dt-note" hidden>Ends after midnight, so it counts into the next day.</p>' +
      '</div></section>') +
      '<section class="card"><div class="card__head"><h2>Duties performed</h2><span class="small muted" id="duty-all">0 ticked</span></div><div class="card__body">' + duties + '<label class="field" style="margin-top:12px"><span>Other <span class="muted">(optional)</span></span><input class="input" name="other" maxlength="200"></label></div></section>' +
      '<section class="card"><div class="card__head"><h2>Signatures</h2></div><div class="card__body stack"><label class="field"><span>Client name</span><input class="input" name="clientName" placeholder="Leave blank if the patient signs"></label><div class="field"><span class="label">Client signature</span><div id="sig-client"></div></div><div class="field"><span class="label">Your signature (' + esc(state.user.name) + ')</span><div id="sig-aide"></div></div></div></section>' +
      '<div class="duty-bar"><div><span class="small muted">Total</span><b id="dt-bar">0.00 h</b></div><button class="btn btn--lg" id="duty-submit">' + ico('send') + 'Submit duty sheet</button></div>' +
      '</form><script type="application/json" id="duty-cases">' + JSON.stringify(cases.map(function (c) { return { id: c.id, name: c.patientName }; })).replace(/</g, '\\u003c') + '</script>';
  }, mount: function (root, p, q) {
    var f = $('#duty-form'); if (!f) return;
    var cases = JSON.parse($('#duty-cases').textContent), client = sigPad($('#sig-client')), aide = sigPad($('#sig-aide'));
    function calc() {
      var m = durMin(f.start.value, f.end.value);
      $('#dt-text').textContent = durText(m); $('#dt-hours').textContent = m == null ? '0.00' : (m / 60).toFixed(2); $('#dt-bar').textContent = (m == null ? '0.00' : (m / 60).toFixed(2)) + ' h';
      $('#dt-note').hidden = !(m != null && f.end.value <= f.start.value);
      $('#duty-total').classList.toggle('is-long', m != null && m > 720);
      return m;
    }
    function counts() {
      $$('.duty-sec', f).forEach(function (sec, i) { var n = $$('input:checked', sec).length, t = $$('input', sec).length, el = $('[data-count="' + i + '"]', sec); el.textContent = n + ' / ' + t; el.classList.toggle('is-on', n > 0); });
      $('#duty-all').textContent = $$('input[name=duty]:checked', f).length + ' ticked';
    }
    bindTimeFields(f); f.start.addEventListener('input', calc); f.end.addEventListener('input', calc); f.addEventListener('change', counts); calc(); counts();
    f.onsubmit = async function (e) {
      e.preventDefault();
      var m = calc(), err = !f.patientName.value.trim() ? 'Enter the patient\'s name.' : !f.visitDate.value ? 'Enter the visit date.' : m == null ? 'Enter the start and end time.' : client.empty() ? 'The client needs to sign.' : aide.empty() ? 'Please sign the duty sheet.' : '';
      if (err) { toast(err); return; }
      if (m > 960 && !(await confirmBox('Long visit', 'This visit is ' + durText(m) + '. Is that right?', 'Yes, submit'))) return;
      var c = cases.find(function (x) { return x.name.toLowerCase() === f.patientName.value.trim().toLowerCase(); });
      var body = { assignmentId: f.assignmentId ? +f.assignmentId.value : 0, patientName: f.patientName.value.trim(), patientNumber: f.patientNumber.value.trim(), caseId: c ? c.id : 0, visitDate: f.visitDate.value, start: f.start.value, end: f.end.value, duties: $$('input[name=duty]:checked', f).map(function (i) { return i.value; }), other: f.other.value.trim(), clientName: f.clientName.value.trim(), clientSignature: API.safeImage(client.value()), aideSignature: API.safeImage(aide.value()) };
      try {
        var d = await submitting(function () { return API.post('dutysheets', body); }); refreshCounts();
        $('#content').innerHTML = '<section class="card" style="max-width:560px;margin:10px auto"><div class="card__body stack" style="text-align:center;padding:34px 22px"><div class="success-check">✓</div><h1>Duty sheet submitted</h1><p class="muted">' + esc(d.patientName) + ' · ' + esc(H.fmtDate(d.visitDate)) + ' · ' + esc(H.fmtHM(d.start)) + ' – ' + esc(H.fmtHM(d.end)) + '<br><b>' + (d.minutes / 60).toFixed(2) + ' hours</b></p><div class="row" style="justify-content:center"><button class="btn btn--ghost" data-dutypdf="' + d.id + '">' + ico('dl') + 'Download PDF</button><a class="btn" href="#/timesheet?new=' + Date.now() + '">' + ico('plus') + 'New duty sheet</a></div><a class="small" href="#/timesheet?tab=mine">See my duty sheets</a></div></section>';
      } catch (er) { /* shown */ }
    };
  } });

  /* Office: every aide's duty sheets, by week */
  function assignModal(a, staff, cases) {
    a = a || {}; var pre = a.duties || [];
    modal(a.id ? 'Edit assigned timesheet' : 'Assign a timesheet', '<form class="modal__body stack" id="as-form">' +
      (a.id ? (a.isGuest ? '' : '<p><b>' + esc(a.userName) + '</b> <span class="small muted">' + esc(a.designation || '') + '</span></p>') : '<div class="seg" role="group" aria-label="Who fills it in" style="margin-bottom:4px"><button type="button" class="is-on" data-to="portal">' + ico('user') + 'Someone in the portal</button><button type="button" data-to="email">' + ico('mail') + 'Send by email</button></div>' +
        '<div id="as-email" hidden><div class="grid-2"><label class="field"><span>Caregiver name <span class="muted small">(optional)</span></span><input class="input" name="guestName" placeholder="If empty, they type it"></label><label class="field"><span>Caregiver code <span class="muted small">(optional)</span></span><input class="input" name="caregiverCode"></label></div><label class="field"><span>Email</span><input class="input" type="email" name="guestEmail" placeholder="caregiver@example.com"><small class="muted">They get a link to fill in and sign the timesheet at the visit, no account needed.</small></label></div>' +
        '<label class="field" id="as-portal"><span>Employee</span><select class="input" name="userId"><option value="">Choose…</option>' + staff.map(function (u) { return '<option value="' + u.id + '">' + esc(u.name) + (u.designation ? ' · ' + esc(u.designation) : '') + (u.caregiverCode ? ' · ' + esc(u.caregiverCode) : '') + '</option>'; }).join('') + '</select></label>') +
      (a.id && a.isGuest ? '<label class="field"><span>Email for the link <span class="muted small">(not in the portal' + (a.caregiverCode ? ' · code ' + esc(a.caregiverCode) : '') + ')</span></span><input class="input" type="email" name="guestEmail" value="' + esc(a.guestEmail || '') + '"><small class="muted">Change it to send a new link to the new address.</small></label>' : '') +
      '<div class="grid-2"><label class="field"><span>Patient name</span><input class="input" name="patientName" list="as-patients" autocomplete="off" value="' + esc(a.patientName || '') + '" required><datalist id="as-patients">' + cases.map(function (c) { return '<option value="' + esc(c.patientName) + '">'; }).join('') + '</datalist></label><label class="field"><span>Patient # <span class="muted">(optional)</span></span><input class="input" name="patientNumber" value="' + esc(a.patientNumber || '') + '"></label></div>' +
      '<label class="field"><span>Visit date</span><input class="input" type="date" name="visitDate" value="' + esc(a.visitDate || H.ymd()) + '" required></label>' +
      '<label class="check"><input type="checkbox" id="as-nosched"' + (a.id && !a.start ? ' checked' : '') + '> No schedule yet <span class="muted small">— the caregiver enters the times on the timesheet</span></label>' +
      '<div class="grid-2" id="as-times">' + timeField('start', 'Start time', a.id ? a.start || '09:00' : '09:00') + timeField('end', 'End time', a.id ? a.end || '13:00' : '13:00') + '</div>' +
      '<div class="duty-total"><div><span class="small muted">Total</span><b id="as-total">—</b></div></div>' +
      (a.id ? '' : '<label class="field"><span>Repeat</span><select class="input" name="repeat"><option value="0">Just this day</option><option value="d6">Every day for the next 6 days</option><option value="w3">Same day weekly, next 3 weeks</option><option value="w7">Same day weekly, next 7 weeks</option><option value="wd">Mon–Fri this week (from this day)</option></select></label>') +
      '<details class="duty-sec"><summary><b>Duties to pre-tick</b><span class="duty-count" id="as-dc">' + pre.length + '</span></summary><div class="duty-list">' + [].concat.apply([], (window.CHCS_DUTIES || []).map(function (sec) { return sec[1]; })).map(function (it) { return '<label class="duty"><input type="checkbox" name="pduty" value="' + esc(it) + '"' + (pre.indexOf(it) !== -1 ? ' checked' : '') + '><span>' + esc(it) + '</span></label>'; }).join('') + '</div></details>' +
      '<label class="field"><span>Note to the employee <span class="muted">(optional)</span></span><input class="input" name="notes" maxlength="300" value="' + esc(a.notes || '') + '" placeholder="e.g. Help with the morning walk"></label>' +
      '<p class="small muted">The employee gets a notification and an email. At the visit they tick the duties, sign, and collect the patient\'s signature; the patient, date and times can\'t be changed by them.</p></form>' +
      '<div class="modal__foot">' + (a.id ? '<button class="btn btn--ghost btn--danger" id="as-cancel">' + ico('trash') + 'Cancel it</button><span class="grow"></span>' : '') + '<button class="btn btn--ghost" data-close>Close</button><button class="btn" id="as-save">' + (a.id ? 'Save changes' : 'Assign') + '</button></div>', {
      wide: true, mount: function (w, close) {
        var f = $('#as-form', w);
        function tot() { var m = durMin(f.start.value, f.end.value); $('#as-total', w).textContent = m == null ? '—' : durText(m) + '  (' + (m / 60).toFixed(2) + ' h)'; }
        bindTimeFields(f); f.start.addEventListener('input', tot); f.end.addEventListener('input', tot); tot();
        var to = 'portal'; $$('[data-to]', w).forEach(function (bt) { bt.onclick = function () { to = bt.dataset.to; $$('[data-to]', w).forEach(function (x) { x.classList.toggle('is-on', x === bt); }); $('#as-email', w).hidden = to !== 'email'; $('#as-portal', w).hidden = to !== 'portal'; }; });
        var ns = $('#as-nosched', w); function syncNs() { $('#as-times', w).hidden = ns.checked; $('#as-total', w).parentNode.parentNode.hidden = ns.checked; } ns.onchange = syncNs; syncNs();
        f.addEventListener('change', function () { $('#as-dc', w).textContent = $$('input[name=pduty]:checked', f).length; });
        var cb = $('#as-cancel', w); if (cb) cb.onclick = async function () { close(); if (!(await confirmBox('Cancel this timesheet?', '' + (a.isGuest ? 'The link emailed to ' + a.userName + ' stops working.' : 'It is removed from ' + a.userName + '\'s Timesheet and they are notified.'), 'Cancel it', true))) return; try { await API.del('dutysheets/assigned/' + a.id); toast('Cancelled.', 'ok'); render(); } catch (e) { fail(e); } };
        $('#as-save', w).onclick = async function () {
          var d = H.formData(f); delete d.pduty; d.duties = $$('input[name=pduty]:checked', f).map(function (i) { return i.value; });
          var cs = cases.find(function (c) { return c.patientName.toLowerCase() === String(d.patientName || '').trim().toLowerCase(); }); d.caseId = cs ? cs.id : 0;
          if (!a.id && to === 'email') { d.userId = ''; if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.guestEmail || '')) { toast('Enter the caregiver\'s email.'); return; } }
          else if (!a.id) { delete d.guestEmail; delete d.guestName; delete d.caregiverCode; if (!d.userId) { toast('Choose the employee, or send it by email.'); return; } }
          if (ns.checked) { d.start = ''; d.end = ''; } else if (!d.start || !d.end) { toast('Enter the start and end time, or tick "No schedule yet".'); return; }
          if (a.id) { try { await API.patch('dutysheets/assigned/' + a.id, d); close(); toast('Saved. The employee was notified.', 'ok'); render(); } catch (e) { fail(e); } return; }
          var dates = [d.visitDate], rep = d.repeat || '0', base = new Date(d.visitDate + 'T12:00:00');
          if (rep === 'd6') for (var k = 1; k <= 6; k++) dates.push(H.addDays(d.visitDate, k));
          if (rep === 'w3' || rep === 'w7') for (var k2 = 1; k2 <= +rep.slice(1); k2++) dates.push(H.addDays(d.visitDate, 7 * k2));
          if (rep === 'wd') for (var k3 = 1; k3 <= 6; k3++) { var dd = H.addDays(d.visitDate, k3), wk = new Date(dd + 'T12:00:00').getDay(); if (wk >= 1 && wk <= 5 && wk > base.getDay()) dates.push(dd); }
          delete d.repeat;
          try { await submitting(async function () { for (var i = 0; i < dates.length; i++) await API.post('dutysheets/assigned', Object.assign({}, d, { visitDate: dates[i] })); }, to === 'email' ? 'Sending…' : 'Assigning…'); close(); toast(dates.length + ' timesheet' + (dates.length > 1 ? 's' : '') + (to === 'email' ? ' emailed as a link to ' + d.guestEmail + '.' : ' assigned.'), 'ok'); render(); } catch (e) { /* shown */ }
        };
      }
    });
  }

  route('dutysheets', { title: 'Timesheet review', nav: 'dutysheets', perm: ['intake', 'payroll', 'approvals', 'delete_records', 'timesheet_assign'], render: async function (p, q) {
    if (q.tab === 'assigned') { location.replace('#/timesheet-center'); return ''; }
    var ws = q.week || H.weekStart(), we = H.addDays(ws, 6), tab = 'submitted';
    var head = '<div class="page-head"><div><h1>Timesheet review</h1><p>' + (tab === 'assigned' ? 'Timesheets the office prepared for field staff to sign at the visit.' : 'Every timesheet submitted: by staff in the portal and by caregivers through an emailed link. Download any one as a PDF.') + '</p></div><div class="row"><a class="btn btn--ghost btn--icon" href="#/dutysheets?tab=' + tab + '&week=' + H.addDays(ws, -7) + '" aria-label="Previous week">' + ico('left') + '</a><b class="nowrap">' + esc(H.fmtDate(ws, { month: 'short', day: 'numeric' })) + ' – ' + esc(H.fmtDate(we, { month: 'short', day: 'numeric' })) + '</b><a class="btn btn--ghost btn--icon" href="#/dutysheets?tab=' + tab + '&week=' + H.addDays(ws, 7) + '" aria-label="Next week">' + ico('right') + '</a>' + (can('timesheet_assign') ? '<button class="btn" id="as-new">' + ico('plus') + 'Assign timesheet</button>' : '') + '</div></div>' +
      (can('timesheet_assign') ? '<p class="small muted" style="margin-top:-6px">Assign and import timesheets in the <a href="#/timesheet-center">Timesheet Center</a>.</p>' : '');
    if (tab === 'assigned') {
      var as = await API.get('dutysheets/assigned?scope=all&from=' + ws + '&to=' + we); state.asgList = as;
      var waiting = as.filter(function (a) { return a.status === 'assigned'; }).length;
      return head + '<div class="stats"><div class="stat"><div class="stat__label">' + ico('sheet') + 'Assigned</div><div class="stat__value">' + as.length + '</div></div><div class="stat"><div class="stat__label">' + ico('clock') + 'Waiting to be signed</div><div class="stat__value">' + waiting + '</div></div><div class="stat"><div class="stat__label">' + ico('checkc') + 'Signed</div><div class="stat__value">' + (as.length - waiting) + '</div></div></div>' +
        '<section class="card">' + (as.length ? '<div class="table-wrap"><table class="table table--cards"><thead><tr><th>Visit</th><th>Employee</th><th>Patient</th><th>Time</th><th class="right">Hours</th><th>Status</th><th></th></tr></thead><tbody>' + as.map(function (a) {
          var late = a.status === 'assigned' && a.visitDate < H.ymd();
          return '<tr><td data-label="Visit" class="nowrap"><b>' + esc(H.fmtDate(a.visitDate, { weekday: 'short', month: 'short', day: 'numeric' })) + '</b></td><td data-label="Employee"><b>' + esc(a.userName) + '</b><div class="small muted">' + esc(a.designation) + '</div></td><td data-label="Patient">' + esc(a.patientName) + (a.patientNumber ? '<div class="small muted">#' + esc(a.patientNumber) + '</div>' : '') + '</td><td data-label="Time" class="nowrap">' + esc(H.fmtHM(a.start)) + ' – ' + esc(H.fmtHM(a.end)) + '</td><td data-label="Hours" class="right">' + (a.minutes / 60).toFixed(2) + '</td>' +
            '<td data-label="Status">' + (a.status === 'signed' ? '<span class="badge badge--ok">Signed</span>' : '<span class="badge ' + (late ? 'badge--bad' : 'badge--warn') + '">' + (late ? 'Not signed yet' : 'Waiting to sign') + '</span>') + '<div class="small muted">by ' + esc(a.assignedByName) + '</div></td>' +
            '<td class="nowrap">' + (a.status === 'signed' ? '<button class="btn btn--ghost btn--sm" data-dutypdf="' + a.dutySheetId + '">' + ico('dl') + 'PDF</button>' : '<button class="btn btn--ghost btn--sm" data-asg="' + a.id + '">' + ico('note') + 'Edit</button>') + '</td></tr>';
        }).join('') + '</tbody></table></div>' : '<div class="empty">' + ico('sheet') + '<div>No timesheets assigned this week.</div></div>') + '</section>';
    }
    var all = await API.get('dutysheets?scope=all&from=' + ws + '&to=' + we);
    var aides = {}; all.forEach(function (d) { aides[d.userId] = d.userName; });
    var list = q.aide ? all.filter(function (d) { return d.userId === +q.aide; }) : all, tot = list.reduce(function (a, d) { return a + d.minutes; }, 0);
    return head +
      '<div class="stats"><div class="stat"><div class="stat__label">' + ico('sheet') + 'Duty sheets</div><div class="stat__value">' + list.length + '</div></div><div class="stat"><div class="stat__label">' + ico('clock') + 'Visit hours</div><div class="stat__value">' + (tot / 60).toFixed(2) + '</div></div><div class="stat"><div class="stat__label">' + ico('users') + 'Aides</div><div class="stat__value">' + Object.keys(aides).length + '</div></div></div>' +
      '<section class="card"><div class="card__head"><h2>This week</h2><select class="input" id="ds-aide" style="max-width:240px;min-height:36px"><option value="">All aides</option>' + Object.keys(aides).map(function (id) { return '<option value="' + id + '"' + (+q.aide === +id ? ' selected' : '') + '>' + esc(aides[id]) + '</option>'; }).join('') + '</select></div>' + dutyRows(list, true) + '</section>';
  }, mount: function (root, p, q) {
    bulkDownload(root, { btn: '[data-dutypdf]', id: function (b) { return b.dataset.dutypdf; }, what: 'timesheets', zip: 'Timesheets', files: async function (id) { return [await dutyPdf(id, true)]; } });
    var s = $('#ds-aide'); if (s) s.onchange = function () { location.hash = '#/dutysheets?week=' + (q.week || H.weekStart()) + (s.value ? '&aide=' + s.value : ''); };
    var extra = null;
    async function lists() { if (!extra) { var r1 = await Promise.all([API.get('staff'), can('intake') ? API.get('cases') : Promise.resolve([])]); extra = { staff: r1[0].filter(function (u) { return u.type === 'field'; }), cases: r1[1] }; } return extra; }
    var nb = $('#as-new', root); if (nb) nb.onclick = async function () { try { var l = await lists(); assignModal(null, l.staff, l.cases); } catch (e) { fail(e); } };
    on(root, 'click', '[data-asg]', async function (e, b) { var a = (state.asgList || []).find(function (x) { return x.id === +b.dataset.asg; }); if (a) { var l = await lists(); assignModal(a, l.staff, l.cases); } });
  } });


  /* ================================================================ Timesheet Center: assign, import from Excel, track */
  function codeKey(c) { return String(c || '').replace(/\s+/g, '').toUpperCase(); }
  function tsTime(s) {   // "0900", "9", "930", "9:30", "9am", "3:30 PM" -> "HH:MM"
    var m = /^(\d{1,2})(?::?(\d{2}))?\s*(am|pm|a|p)?$/i.exec(String(s || '').trim().replace(/\./g, '')); if (!m) return null;
    var h = +m[1], mi = +(m[2] || 0); if (m[3]) { if (h === 12) h = 0; if (/^p/i.test(m[3])) h += 12; }
    return h > 23 || mi > 59 ? null : String(h).padStart(2, '0') + ':' + String(mi).padStart(2, '0');
  }
  function tsSchedule(v) {
    if (v == null || String(v).trim() === '') return { start: '', end: '' };
    var parts = String(v).trim().split(/\s*(?:-|–|—|\bto\b)\s*/i); if (parts.length !== 2) return null;
    var a = tsTime(parts[0]), b = tsTime(parts[1]); return a && b ? { start: a, end: b } : null;
  }
  function tsDate(v) {
    if (v == null || v === '') return '';
    if (typeof v === 'number') { var d = XLSX.SSF.parse_date_code(v); return d ? d.y + '-' + String(d.m).padStart(2, '0') + '-' + String(d.d).padStart(2, '0') : ''; }
    var s = String(v).trim(), m;
    if ((m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s))) return m[1] + '-' + m[2].padStart(2, '0') + '-' + m[3].padStart(2, '0');
    if ((m = /^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2}|\d{4})$/.exec(s))) return (m[3].length === 2 ? '20' + m[3] : m[3]) + '-' + m[1].padStart(2, '0') + '-' + m[2].padStart(2, '0');
    return '';
  }
  function tsDayTime(v) { if (typeof v === 'number' && v < 1) { var mins = Math.round(v * 1440); return String(Math.floor(mins / 60) % 24).padStart(2, '0') + ':' + String(mins % 60).padStart(2, '0'); } return v; }
  function asgRows(as) {
    return as.length ? '<div class="table-wrap"><table class="table table--cards"><thead><tr><th>Visit</th><th>Caregiver</th><th>Patient</th><th>Time</th><th>Status</th><th></th></tr></thead><tbody>' + as.map(function (a) {
      var late = a.status === 'assigned' && a.visitDate < H.ymd();
      return '<tr><td data-label="Visit" class="nowrap"><b>' + esc(H.fmtDate(a.visitDate, { weekday: 'short', month: 'short', day: 'numeric' })) + '</b></td>' +
        '<td data-label="Caregiver"><b>' + esc(a.isGuest && a.guestName ? a.guestName : a.userName) + '</b><div class="small muted">' + (a.isGuest ? (a.guestName ? esc(a.guestEmail) + ' · ' : '') + 'not in the portal' : esc(a.designation)) + (a.caregiverCode ? ' · ' + esc(a.caregiverCode) : '') + '</div></td>' +
        '<td data-label="Patient">' + esc(a.patientName) + '</td>' +
        '<td data-label="Time" class="nowrap">' + (a.start ? esc(H.fmtHM(a.start)) + ' – ' + esc(H.fmtHM(a.end)) + '<div class="small muted">' + (a.minutes / 60).toFixed(2) + ' h</div>' : '<span class="small muted">No schedule — caregiver enters it</span>') + '</td>' +
        '<td data-label="Status">' + (a.status === 'signed' ? '<span class="badge badge--ok">Signed</span>' : '<span class="badge ' + (late ? 'badge--bad' : 'badge--warn') + '">' + (late ? 'Not signed yet' : 'Waiting to sign') + '</span>') + (a.isGuest && a.status !== 'signed' ? ' <span class="badge">Link emailed</span>' : '') + '<div class="small muted">by ' + esc(a.assignedByName) + (a.source === 'import' ? ' · imported' : '') + '</div></td>' +
        '<td class="nowrap">' + (a.status === 'signed' ? '<button class="btn btn--ghost btn--sm" data-dutypdf="' + a.dutySheetId + '">' + ico('dl') + 'PDF</button>' + (can('delete_records') ? ' <button class="btn btn--ghost btn--sm btn--danger" data-asgcancel="' + a.id + '" aria-label="Delete">' + ico('trash') + '</button>' : '') : '<button class="btn btn--ghost btn--sm" data-asg="' + a.id + '">' + ico('pen') + 'Edit</button>' + (a.isGuest ? ' <button class="btn btn--ghost btn--sm" data-resend="' + a.id + '">' + ico('mail') + '<span class="hide-sm">Resend link</span></button>' : '') + ' <button class="btn btn--ghost btn--sm btn--danger" data-asgcancel="' + a.id + '" aria-label="Cancel">' + ico('x') + '</button>') + '</td></tr>';
    }).join('') + '</tbody></table></div>' : '<div class="empty">' + ico('sheet') + '<div>No timesheets assigned for this week.</div></div>';
  }
  route('timesheet-center', { title: 'Timesheet Center', nav: 'timesheet-center', perm: 'timesheet_assign', render: async function (p, q) {
    var tab = q.tab === 'import' ? 'import' : 'list';
    var head = '<div class="page-head"><div><h1>Timesheet Center</h1><p>Assign timesheets one at a time or import them from Excel. Caregivers in the portal find them in their Timesheet; anyone else gets an email link. Signed timesheets go to <a href="#/dutysheets">Timesheet review</a>.</p></div><button class="btn" id="as-new">' + ico('plus') + 'Assign a timesheet</button></div>' +
      '<div class="tabs"><a href="#/timesheet-center" class="' + (tab === 'list' ? 'is-active' : '') + '">Assignments</a><a href="#/timesheet-center?tab=import" class="' + (tab === 'import' ? 'is-active' : '') + '">' + ico('upload') + ' Import from Excel</a></div>';
    if (tab === 'import') {
      return head + '<section class="card"><div class="card__head"><h2>Import timesheets</h2><button class="btn btn--ghost btn--sm" id="ts-tpl">' + ico('dl') + 'Download template</button></div><div class="card__body stack">' +
        '<p class="small">One row per visit with these columns: <b>Patient name</b>, <b>Caregiver name</b> (optional; if empty the caregiver types it), <b>Caregiver code</b>, <b>Visit date</b>, <b>Schedule</b> (for example <code>0900-1500</code>; leave it empty and the caregiver enters the times) and <b>Email</b>.</p>' +
        '<ul class="small muted" style="margin:0;padding-left:18px"><li>A caregiver code that belongs to someone in the portal puts the timesheet in their account (Timesheet → Assigned to me).</li><li>Anyone else gets an email with a link to fill in the timesheet, no account needed. Their email is required.</li><li>The same visit is never assigned twice.</li></ul>' +
        '<label class="field"><span>Excel or CSV file</span><input class="input" type="file" id="ts-file" accept=".xlsx,.xls,.csv"></label><div id="ts-preview"></div></div></section>';
    }
    var ws = q.week || H.weekStart(), we = H.addDays(ws, 6), f = q.f || 'all';
    var as = await API.get('dutysheets/assigned?scope=all&from=' + ws + '&to=' + we); state.asgList = as;
    var shown = as.filter(function (a) { return f === 'all' || (f === 'waiting' ? a.status === 'assigned' : a.status === 'signed'); });
    var nav = '<div class="row" style="gap:6px"><a class="btn btn--ghost btn--icon" href="#/timesheet-center?week=' + H.addDays(ws, -7) + '&f=' + f + '" aria-label="Previous week">' + ico('left') + '</a><b class="nowrap">' + esc(H.fmtDate(ws, { month: 'short', day: 'numeric' })) + ' – ' + esc(H.fmtDate(we, { month: 'short', day: 'numeric' })) + '</b><a class="btn btn--ghost btn--icon" href="#/timesheet-center?week=' + H.addDays(ws, 7) + '&f=' + f + '" aria-label="Next week">' + ico('right') + '</a></div>';
    return head + '<div class="stats"><div class="stat"><div class="stat__label">' + ico('sheet') + 'Assigned</div><div class="stat__value">' + as.length + '</div></div><div class="stat"><div class="stat__label">' + ico('clock') + 'Waiting to be signed</div><div class="stat__value">' + as.filter(function (a) { return a.status === 'assigned'; }).length + '</div></div><div class="stat"><div class="stat__label">' + ico('mail') + 'Sent by email link</div><div class="stat__value">' + as.filter(function (a) { return a.isGuest; }).length + '</div></div></div>' +
      '<section class="card"><div class="card__head"><div class="tabs" style="margin:0;border:0">' + [['all', 'All'], ['waiting', 'Waiting'], ['signed', 'Signed']].map(function (t) { return '<a href="#/timesheet-center?week=' + ws + '&f=' + t[0] + '" class="' + (f === t[0] ? 'is-active' : '') + '">' + t[1] + '</a>'; }).join('') + '</div>' + nav + '</div>' + asgRows(shown) + '</section>';
  }, mount: function (root, p, q) {
    var extra = null;
    async function lists() { if (!extra) { var r1 = await Promise.all([API.get('staff'), can('intake') ? API.get('cases') : Promise.resolve([])]); extra = { all: r1[0], staff: r1[0].filter(function (u) { return u.type === 'field'; }), cases: r1[1] }; } return extra; }
    $('#as-new', root).onclick = async function () { try { var l = await lists(); assignModal(null, l.staff, l.cases); } catch (e) { fail(e); } };
    on(root, 'click', '[data-asg]', async function (e, b) { var a = (state.asgList || []).find(function (x) { return x.id === +b.dataset.asg; }); if (a) { var l = await lists(); assignModal(a, l.staff, l.cases); } });
    on(root, 'click', '[data-asgcancel]', async function (e, b) {
      var a = (state.asgList || []).find(function (x) { return x.id === +b.dataset.asgcancel; }); if (!a) return;
      var signedOne = a.status === 'signed';
      if (!(await confirmBox(signedOne ? 'Delete this signed timesheet?' : 'Cancel this timesheet?', signedOne ? 'The signed timesheet and its PDF are removed for good, here and in Timesheet review.' : (a.isGuest ? 'The link emailed to ' + a.userName + ' stops working.' : 'It is removed from ' + a.userName + '\'s Timesheet and they are notified.'), signedOne ? 'Delete' : 'Cancel it', true))) return;
      try { await API.del('dutysheets/assigned/' + a.id); toast(signedOne ? 'Timesheet deleted.' : 'Timesheet cancelled.', 'ok'); refreshCounts(); render(); } catch (err) { fail(err); }
    });
    on(root, 'click', '[data-resend]', async function (e, b) { try { await API.post('dutysheets/assigned/' + b.dataset.resend + '/resend'); toast('A new link was emailed. The old link no longer works.', 'ok'); } catch (err) { fail(err); } });
    var tpl = $('#ts-tpl', root); if (tpl) tpl.onclick = async function () {
      await loadScript(ASSET + 'vendor/xlsx.full.min.js');
      var wb = XLSX.utils.book_new(), sh = XLSX.utils.aoa_to_sheet([['Patient name', 'Caregiver name', 'Caregiver code', 'Visit date', 'Schedule', 'Email'], ['Rosa Martinez', 'Grace Johnson', 'CG1001', H.ymd(), '0900-1500', ''], ['Liam Johnson', '', 'CG2050', H.addDays(H.ymd(), 1), '', 'caregiver@example.com']]);
      sh['!cols'] = [{ wch: 22 }, { wch: 20 }, { wch: 16 }, { wch: 12 }, { wch: 14 }, { wch: 28 }]; XLSX.utils.book_append_sheet(wb, sh, 'Timesheets'); XLSX.writeFile(wb, 'Timesheet_import_template.xlsx');
    };
    var fileIn = $('#ts-file', root); if (!fileIn) return;
    fileIn.onchange = async function () {
      var file = fileIn.files[0], box = $('#ts-preview', root); if (!file) return;
      box.innerHTML = '<div class="loading"><div class="spinner"></div><span>Reading ' + esc(file.name) + '…</span></div>';
      try {
        await loadScript(ASSET + 'vendor/xlsx.full.min.js');
        var l = await lists(), byCode = {}; l.all.forEach(function (u) { if (u.caregiverCode) byCode[codeKey(u.caregiverCode)] = u; });
        var wb = XLSX.read(await file.arrayBuffer(), { type: 'array' }), sh = wb.Sheets[wb.SheetNames[0]], aoa = XLSX.utils.sheet_to_json(sh, { header: 1, raw: true, defval: '' });
        var hi = aoa.findIndex(function (r) { return r.some(function (c) { return /patient/i.test(String(c)); }); }); if (hi < 0) throw new Error('No header row found. The first row needs the column names (Patient name, Caregiver code, Visit date, Schedule, Email).');
        var hdr = aoa[hi].map(function (c) { return String(c).toLowerCase(); }), col = function (re) { return hdr.findIndex(function (h) { return re.test(h); }); };
        var C = { p: col(/patient/), n: col(/caregiver.*name|aide.*name|employee.*name|^name$/), c: col(/code/), d: col(/date/), s: col(/sched|^time|hours/), st: col(/start|time in/), en: col(/end|finish|time out/), e: col(/mail/) };
        var rows = aoa.slice(hi + 1).filter(function (r) { return r.some(function (c) { return String(c).trim() !== ''; }); }).map(function (r, i) {
          var o = { n: hi + i + 2, patientName: String(r[C.p] == null ? '' : r[C.p]).trim(), caregiverName: C.n >= 0 ? String(r[C.n]).trim() : '', caregiverCode: C.c >= 0 ? String(r[C.c]).trim() : '', visitDate: tsDate(C.d >= 0 ? r[C.d] : ''), email: C.e >= 0 ? String(r[C.e]).trim() : '' }, sc;
          if (C.s >= 0 && String(r[C.s]).trim() !== '') sc = tsSchedule(r[C.s]);
          else if (C.st >= 0 && C.en >= 0 && String(r[C.st]).trim() !== '') { var a1 = tsTime(tsDayTime(r[C.st])), b1 = tsTime(tsDayTime(r[C.en])); sc = a1 && b1 ? { start: a1, end: b1 } : null; }
          else sc = { start: '', end: '' };
          o.start = sc ? sc.start : ''; o.end = sc ? sc.end : '';
          var who = byCode[codeKey(o.caregiverCode)];
          o.err = !o.patientName ? 'Patient name missing' : !o.visitDate ? 'Visit date missing or not a date' : !sc ? 'Schedule not understood (use e.g. 0900-1500)' : !who && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(o.email) ? (o.caregiverCode ? 'Code not in the portal and no email' : 'No caregiver code and no email') : '';
          o.to = who ? who.name : o.email; o.guest = !who;
          return o;
        });
        var ok = rows.filter(function (r) { return !r.err; });
        box.innerHTML = '<div class="row" style="justify-content:space-between;margin:6px 0 10px"><div><b>' + rows.length + ' row' + (rows.length === 1 ? '' : 's') + '</b> <span class="small muted">· ' + ok.filter(function (r) { return !r.guest; }).length + ' to portal accounts · ' + ok.filter(function (r) { return r.guest; }).length + ' by email link · ' + (rows.length - ok.length) + ' with problems</span></div><button class="btn" id="ts-go"' + (ok.length ? '' : ' disabled') + '>' + ico('send') + 'Import ' + ok.length + ' timesheet' + (ok.length === 1 ? '' : 's') + '</button></div>' +
          '<div class="table-wrap"><table class="table table--cards"><thead><tr><th>Row</th><th>Patient</th><th>Caregiver</th><th>Visit date</th><th>Schedule</th><th>Goes to</th></tr></thead><tbody>' + rows.map(function (r) {
            return '<tr' + (r.err ? ' class="is-bad"' : '') + '><td data-label="Row">' + r.n + '</td><td data-label="Patient">' + esc(r.patientName || '—') + '</td><td data-label="Caregiver">' + (r.caregiverName ? esc(r.caregiverName) : '<span class="small muted">Name not given</span>') + '<div class="small muted">' + esc(r.caregiverCode || 'no code') + '</div></td><td data-label="Visit date" class="nowrap">' + (r.visitDate ? esc(H.fmtDate(r.visitDate)) : '—') + '</td><td data-label="Schedule" class="nowrap">' + (r.start ? esc(H.fmtHM(r.start)) + ' – ' + esc(H.fmtHM(r.end)) : '<span class="small muted">Caregiver enters it</span>') + '</td>' +
              '<td data-label="Goes to">' + (r.err ? '<span class="badge badge--bad">' + esc(r.err) + '</span>' : r.guest ? ico('mail') + ' Email link to <b>' + esc(r.email) + '</b>' + (r.caregiverName ? '' : '<div class="small muted">They type their name on the timesheet</div>') : ico('user') + ' <b>' + esc(r.to) + '</b> <span class="small muted">(portal)</span>') + '</td></tr>';
          }).join('') + '</tbody></table></div>';
        var go = $('#ts-go', box); if (go) go.onclick = async function () {
          var body = ok.map(function (r) { return { patientName: r.patientName, caregiverName: r.caregiverName, caregiverCode: r.caregiverCode, visitDate: r.visitDate, start: r.start, end: r.end, email: r.email }; });
          try {
            var res = await submitting(function () { return API.post('timesheets/import', { rows: body }); }, 'Importing…');
            var c = { assigned: 0, emailed: 0, skipped: 0, error: 0 }; res.forEach(function (x) { c[x.status] = (c[x.status] || 0) + 1; });
            var errs = res.filter(function (x) { return x.status !== 'assigned' && x.status !== 'emailed'; });
            box.innerHTML = '<div class="alert alert--ok">' + ico('check') + ' Imported: <b>' + c.assigned + '</b> put in portal accounts, <b>' + c.emailed + '</b> emailed as links' + (c.skipped ? ', ' + c.skipped + ' already assigned (skipped)' : '') + (c.error ? ', <b>' + c.error + '</b> not imported' : '') + '.</div>' +
              (errs.length ? '<ul class="small">' + errs.map(function (x) { return '<li>Row ' + ok[x.row].n + ' (' + esc(ok[x.row].patientName) + '): ' + esc(x.message) + '</li>'; }).join('') + '</ul>' : '') +
              '<a class="btn btn--ghost" href="#/timesheet-center">See the assignments</a>';
            fileIn.value = '';
          } catch (e) { /* shown */ }
        };
      } catch (e) { box.innerHTML = '<div class="alert alert--bad">' + esc(e.message || 'The file could not be read.') + '</div>'; }
    };
  } });

  /* ================================================================ timesheet by emailed link (no account) */
  route('ts/:token', { public: true, title: 'Timesheet', render: async function (p) {
    try { state.guestTs = await API.get('timesheets/guest/' + p.token); state.guestTsErr = ''; } catch (e) { state.guestTs = null; state.guestTsErr = e.message; }
    return '<div></div>';
  }, mount: function (root, p) {
    var a = state.guestTs, top = '<header class="gts__head"><img src="' + ASSET + 'assets/logo.png" alt=""><div><b>Complete Home Care Services</b><span>Timesheet</span></div></header>';
    if (!a) { $('#app').innerHTML = '<div class="gts">' + top + '<section class="card"><div class="empty">' + ico('sheet') + '<div>' + esc(state.guestTsErr || 'This link is not valid.') + '</div><p class="small muted">Questions? Call the office at (718) 528-5493.</p></div></section></div>'; return; }
    var fixed = !!a.start;
    $('#app').innerHTML = '<div class="gts">' + top + '<form id="g-form" class="duty-form" novalidate>' +
      '<section class="card"><div class="card__head"><h2>Visit</h2>' + (a.caregiverCode ? '<span class="badge badge--brand">Caregiver code ' + esc(a.caregiverCode) + '</span>' : '') + '</div><div class="card__body stack">' +
      '<div class="asg-sum"><div><span class="small muted">Patient</span><b>' + esc(a.patientName) + '</b></div><div><span class="small muted">Visit date</span><b>' + esc(H.fmtDate(a.visitDate, { weekday: 'long', month: 'long', day: 'numeric' })) + '</b></div>' + (fixed ? '<div><span class="small muted">Time</span><b>' + esc(H.fmtHM(a.start)) + ' – ' + esc(H.fmtHM(a.end)) + '</b></div>' : '') + '</div>' +
      (a.notes ? '<div class="alert alert--info small">' + esc(a.notes) + '</div>' : '') +
      (fixed ? '<input type="hidden" name="start" value="' + esc(a.start) + '"><input type="hidden" name="end" value="' + esc(a.end) + '">' : '<div class="alert alert--info small">No schedule was set for this visit. Enter the times you worked.</div><div class="grid-2 duty-times">' + timeField('start', 'Start time', '', true) + timeField('end', 'End time', '', true) + '</div>') +
      '<div class="duty-total" id="duty-total"><div><span class="small muted">Total time</span><b id="dt-text">—</b></div><div class="right"><span class="small muted">Hours</span><b id="dt-hours">0.00</b></div></div>' +
      '<label class="field"><span>Your full name</span><input class="input input--lg" name="caregiverName" autocomplete="name" required value="' + esc(a.caregiverName || '') + '"' + (a.caregiverName ? '' : ' placeholder="Type your full name"') + '>' + (a.caregiverName ? '<small class="muted">Filled in by the office. Correct it if it is wrong.</small>' : '') + '</label></div></section>' +
      '<section class="card"><div class="card__head"><h2>Duties performed</h2><span class="small muted" id="duty-all">0 ticked</span></div><div class="card__body">' + dutiesHtml(a.duties || []) + '<label class="field" style="margin-top:12px"><span>Other <span class="muted">(optional)</span></span><input class="input" name="other" maxlength="200"></label></div></section>' +
      '<section class="card"><div class="card__head"><h2>Signatures</h2></div><div class="card__body stack"><label class="field"><span>Client name</span><input class="input" name="clientName" placeholder="Leave blank if the patient signs"></label><div class="field"><span class="label">Client signature</span><div id="sig-client"></div></div><div class="field"><span class="label">Your signature</span><div id="sig-aide"></div></div></div></section>' +
      '<div class="duty-bar"><div><span class="small muted">Total</span><b id="dt-bar">0.00 h</b></div><button class="btn btn--lg">' + ico('send') + 'Submit timesheet</button></div></form></div>';
    var f = $('#g-form'), client = sigPad($('#sig-client')), aide = sigPad($('#sig-aide'));
    function calc() { var m = durMin(f.start.value, f.end.value); $('#dt-text').textContent = durText(m); $('#dt-hours').textContent = m == null ? '0.00' : (m / 60).toFixed(2); $('#dt-bar').textContent = (m == null ? '0.00' : (m / 60).toFixed(2)) + ' h'; return m; }
    function counts() { $$('.duty-sec', f).forEach(function (sec, i) { var n = $$('input:checked', sec).length, t = $$('input', sec).length, el = $('[data-count="' + i + '"]', sec); el.textContent = n + ' / ' + t; el.classList.toggle('is-on', n > 0); }); $('#duty-all').textContent = $$('input[name=duty]:checked', f).length + ' ticked'; }
    if (!fixed) { bindTimeFields(f); f.start.addEventListener('input', calc); f.end.addEventListener('input', calc); }
    f.addEventListener('change', counts); calc(); counts();
    f.onsubmit = async function (e) {
      e.preventDefault();
      var m = calc(), err = !f.caregiverName.value.trim() ? 'Enter your full name.' : m == null ? 'Enter the start and end time.' : client.empty() ? 'The client needs to sign.' : aide.empty() ? 'Please sign the timesheet.' : '';
      if (err) { toast(err); return; }
      try {
        await submitting(function () { return API.post('timesheets/guest/' + p.token, { caregiverName: f.caregiverName.value.trim(), start: f.start.value, end: f.end.value, duties: $$('input[name=duty]:checked', f).map(function (i) { return i.value; }), other: f.other.value, clientName: f.clientName.value, aideSignature: API.safeImage(aide.value()), clientSignature: API.safeImage(client.value()) }); });
        $('#app').innerHTML = '<div class="gts">' + top + '<section class="card"><div class="card__body stack" style="text-align:center;padding:34px 22px"><div class="success-check">✓</div><h1>Timesheet submitted</h1><p class="muted">' + esc(a.patientName) + ' · ' + esc(H.fmtDate(a.visitDate)) + ' · ' + (m / 60).toFixed(2) + ' h</p><p class="small muted">Thank you. The office has it now. You can close this page.</p></div></section></div>';
      } catch (er) { /* shown */ }
    };
  } });
  var REC_NAMES = { cases: ['Delete this case?', 'The case and all its notes are removed for good. New York requires agencies to keep patient records for at least 6 years, so only delete cases entered by mistake.'], calls: ['Delete this call?', 'The call and its follow-up notes are removed for good.'], leave: ['Delete this leave request?', 'It is removed for good, including from the calendar and payroll export.'], time: ['Delete this clock punch?', 'The hours are removed for good, including from Worked time and the payroll export.'] };
  function recDelBtn(type, id, label, after) { return can('delete_records') ? '<button type="button" class="btn btn--ghost btn--sm btn--danger" data-recdel="' + type + '" data-id="' + id + '"' + (after ? ' data-after="' + after + '"' : '') + '>' + ico('trash') + (label || '') + '</button>' : ''; }
  document.addEventListener('click', async function (e) {
    var b = e.target.closest && e.target.closest('[data-recdel]'); if (!b) return;
    var t = REC_NAMES[b.dataset.recdel]; if (!t) return;
    if (!(await confirmBox(t[0], t[1], 'Delete', true))) return;
    try { await API.del('records/' + b.dataset.recdel + '/' + b.dataset.id); toast('Deleted.', 'ok'); refreshCounts(); if (b.dataset.after) location.hash = b.dataset.after; else render(); } catch (err) { fail(err); }
  });

  /* ================================================================ approvals */
  route('approvals', { title: 'Approvals', perm: 'approvals', render: async function () {
    var res = await Promise.all([API.get('time/entries?scope=all&status=pending'), API.get('settings/time')]), list = res[0], rules = res[1];
    state.timeRules = rules;
    return '<div class="page-head"><div><h1>Approvals</h1><p>Only time <b>outside the work schedule</b> comes here. Time inside the schedule is approved automatically. Leave requests are under <a href="#/leave?tab=manage">Vacation &amp; sick leave</a>.</p></div></div>' +
      '<section class="card rules"><div class="card__body row" style="justify-content:space-between"><div class="row" style="gap:12px;flex-wrap:nowrap"><div class="course__icon">' + ico('clock') + '</div><div><b>Office work schedule</b><div class="small muted">' + esc(schedText(rules)) + ' · ' + rules.grace + ' min grace before and after</div><div class="small muted">A shift on the calendar, or a personal schedule set in Users &amp; access, is used instead when there is one.</div></div></div><button class="btn btn--ghost btn--sm" id="edit-rules">' + ico('note') + 'Change</button></div></section>' +
      '<section class="card"><div class="card__head"><h2>' + list.length + ' need' + (list.length === 1 ? 's' : '') + ' approval</h2>' + (list.length ? '<div class="row"><input class="input" id="dec-note" placeholder="Message to employee (optional)" style="min-height:34px;max-width:240px"><button class="btn btn--ghost btn--sm" data-decide="reject">Reject selected</button><button class="btn btn--ok btn--sm" data-decide="approve">' + ico('check') + 'Approve selected</button></div>' : '') + '</div>' + timeTable(list, true, true) + '</section>';
  }, mount: function (root) {
    var all = $('#sel-all'); if (all) all.onchange = function () { $$('.sel', root).forEach(function (c) { c.checked = all.checked; }); };
    on(root, 'click', '[data-decide]', async function (e, b) {
      var ids = $$('.sel:checked', root).map(function (c) { return +c.value; });
      if (!ids.length) { toast('Select at least one entry.'); return; }
      try { await API.post('time/decide', { ids: ids, action: b.dataset.decide, note: $('#dec-note').value }); toast(ids.length + ' entr' + (ids.length > 1 ? 'ies ' : 'y ') + (b.dataset.decide === 'approve' ? 'approved' : 'rejected') + '.', 'ok'); refreshCounts(); render(); } catch (err) { fail(err); }
    });
    $('#edit-rules', root).onclick = function () {
      var r = state.timeRules;
      modal('Office work schedule', '<form class="modal__body stack" id="rules-form"><p class="small muted">Clock-ins and clock-outs inside these hours (plus the grace minutes) are approved automatically. Anything earlier, later or on a day off waits for approval here.</p>' + schedFields(r, 'r') + '<label class="field"><span>Grace minutes</span><input class="input" type="number" min="0" max="120" name="grace" value="' + r.grace + '"><small class="muted">e.g. 15 means 8:45 AM – 5:15 PM still counts as on schedule.</small></label></form><div class="modal__foot"><button class="btn btn--ghost" data-close>Cancel</button><button class="btn" id="rules-save">Save</button></div>', {
        mount: function (w, close) { $('#rules-save', w).onclick = async function () { var d = readSched(w, 'r'); d.grace = +$('input[name=grace]', w).value; try { await API.put('settings/time', d); close(); toast('Work schedule saved.', 'ok'); render(); } catch (e) { fail(e); } }; }
      });
    };
  } });

  /* ================================================================ payroll */
  route('payroll', { title: 'Payroll export', perm: 'payroll', render: function (p, q) {
    var to = q.to || H.addDays(H.weekStart(), -1), from = q.from || H.addDays(to, -13);
    return '<div class="page-head"><div><h1>Payroll export</h1><p>Approved hours (overtime over 40 hours per Mon–Sun week) plus approved vacation and sick leave.</p></div></div>' +
      '<section class="card"><div class="card__body"><form class="row" id="pay-form" style="align-items:flex-end"><label class="field"><span>From</span><input class="input" type="date" name="from" value="' + from + '"></label><label class="field"><span>To</span><input class="input" type="date" name="to" value="' + to + '"></label><label class="check" style="margin-bottom:10px"><input type="checkbox" name="includePending" value="1"' + (q.includePending ? ' checked' : '') + '> Include pending</label><button class="btn">Preview</button><button type="button" class="btn btn--ok" id="xlsx">' + ico('dl') + 'Download Excel</button></form></div><div id="pay-out"></div></section>';
  }, mount: async function (root, p, q) {
    var f = $('#pay-form'), data = null;
    async function load() {
      var d = H.formData(f);
      data = await API.get('payroll?from=' + d.from + '&to=' + d.to + (d.includePending ? '&includePending=1' : ''));
      var tot = data.summary.reduce(function (a, s) { return a + s.totalHours; }, 0);
      $('#pay-out').innerHTML = data.summary.length ? '<div class="table-wrap"><table class="table table--cards"><thead><tr><th>Employee</th><th>Designation</th><th class="right">Regular</th><th class="right">Overtime</th><th class="right">Leave / PTO</th><th class="right">Total worked</th><th class="right">Entries</th></tr></thead><tbody>' + data.summary.map(function (s) { return '<tr><td data-label="Employee"><b>' + esc(s.name) + '</b></td><td data-label="Designation">' + esc(s.designation) + '</td><td data-label="Regular" class="right">' + s.regularHours.toFixed(2) + '</td><td data-label="Overtime" class="right">' + s.overtimeHours.toFixed(2) + '</td><td data-label="Leave / PTO" class="right">' + (s.leaveHours || 0).toFixed(2) + '</td><td data-label="Total worked" class="right"><b>' + s.totalHours.toFixed(2) + '</b></td><td data-label="Entries" class="right">' + s.entries + '</td></tr>'; }).join('') + '<tr><td colspan="5"><b>Total</b></td><td class="right"><b>' + tot.toFixed(2) + '</b></td><td></td></tr></tbody></table></div>' : '<div class="empty">' + ico('cash') + '<div>No approved hours in this period.</div></div>';
    }
    f.onsubmit = function (e) { e.preventDefault(); load().catch(fail); };
    $('#xlsx').onclick = async function () {
      try {
        busy('Building…'); if (!data) await load();
        await loadScript(ASSET + 'vendor/xlsx.full.min.js');
        var d = H.formData(f), wb = XLSX.utils.book_new();
        var sum = [['Employee', 'Employee ID', 'Designation', 'Regular Hours', 'Overtime Hours', 'Leave / PTO Hours', 'Total Worked Hours', 'Entries']].concat(data.summary.map(function (s) { return [s.name, s.userId, s.designation, s.regularHours, s.overtimeHours, s.leaveHours || 0, s.totalHours, s.entries]; }));
        var det = [['Employee', 'Employee ID', 'Designation', 'Date', 'Time In', 'Time Out', 'Hours', 'Patient', 'Source', 'Status', 'Note']].concat(data.detail.map(function (t) { return [t.userName, t.userId, t.designation, t.date, H.fmtTime(t.start), H.fmtTime(t.end), +H.hours(t.minutes), t.patientName || '', t.source, t.status, t.note || '']; }));
        var ws1 = XLSX.utils.aoa_to_sheet(sum), ws2 = XLSX.utils.aoa_to_sheet(det);
        ws1['!cols'] = [{ wch: 24 }, { wch: 12 }, { wch: 20 }, { wch: 14 }, { wch: 14 }, { wch: 12 }, { wch: 9 }]; ws2['!cols'] = [{ wch: 22 }, { wch: 11 }, { wch: 18 }, { wch: 12 }, { wch: 10 }, { wch: 10 }, { wch: 8 }, { wch: 22 }, { wch: 9 }, { wch: 10 }, { wch: 30 }];
        XLSX.utils.book_append_sheet(wb, ws1, 'Summary'); XLSX.utils.book_append_sheet(wb, ws2, 'Detail');
        var lv = [['Employee', 'Employee ID', 'Designation', 'Leave Type', 'From', 'To', 'Workdays in Period', 'Hours']].concat((data.leave || []).map(function (l) { return [l.name, l.userId, l.designation, l.type, l.from, l.to, l.days, l.hours]; }));
        var ws3 = XLSX.utils.aoa_to_sheet(lv); ws3['!cols'] = [{ wch: 22 }, { wch: 11 }, { wch: 18 }, { wch: 12 }, { wch: 11 }, { wch: 11 }, { wch: 10 }, { wch: 8 }]; XLSX.utils.book_append_sheet(wb, ws3, 'Leave');
        XLSX.writeFile(wb, 'CHCS_Payroll_' + d.from + '_to_' + d.to + '.xlsx');
        busyDone('Excel file ready');
      } catch (e) { busyClose(); fail(e); }
    };
    load().catch(fail);
  } });
  var loaded = {};
  function loadScript(src) { if (loaded[src]) return loaded[src]; loaded[src] = new Promise(function (res, rej) { var s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = function () { delete loaded[src]; rej(new Error('Could not load part of the portal. Check your connection and try again.')); }; document.head.appendChild(s); }); return loaded[src]; }

  /* ================================================================ intake & cases */
  var CASE_STATUSES = [['new', 'New referral'], ['verifying', 'Verifying insurance'], ['assessment', 'Assessment scheduled'], ['active', 'Active'], ['on_hold', 'On hold'], ['discharged', 'Discharged'], ['declined', 'Declined']];
  var SERVICES = ['Skilled Nursing', 'Physical Therapy', 'Occupational Therapy', 'Speech Therapy', 'Respiratory Therapy', 'Respite Care', 'Home Health Aide', 'Personal Care Aide'];
  var AREAS = ['Queens', 'Brooklyn', 'Bronx', 'Manhattan', 'Staten Island', 'Nassau County'];
  route('cases', { title: 'Intake & cases', perm: 'intake', render: async function (p, q) {
    var cases = await API.get('cases'), term = (q.q || '').toLowerCase(), st = q.status || 'open';
    var openSt = ['new', 'verifying', 'assessment', 'active', 'on_hold'];
    var counts = {}; cases.forEach(function (c) { counts[c.status] = (counts[c.status] || 0) + 1; });
    var shown = cases.filter(function (c) { return (st === 'all' || (st === 'open' ? openSt.indexOf(c.status) !== -1 : c.status === st)) && (!term || (c.patientName + ' ' + c.phone + ' ' + c.borough + ' ' + c.insurance + ' ' + c.physician).toLowerCase().indexOf(term) !== -1); });
    var tabs = [['open', 'All open', cases.filter(function (c) { return openSt.indexOf(c.status) !== -1; }).length]].concat(CASE_STATUSES.map(function (x) { return [x[0], x[1], counts[x[0]] || 0]; })).concat([['all', 'All', cases.length]]);
    return '<div class="page-head"><div><h1>Intake &amp; cases</h1><p>Every referral and patient case in one list.</p></div><div class="row"><form id="case-search" class="row"><input class="input" name="q" placeholder="Search name, phone, insurance…" value="' + esc(q.q || '') + '" style="min-height:42px;min-width:240px"></form><button class="btn" id="new-case">' + ico('plus') + 'New intake</button></div></div>' +
      '<div class="alert alert--warn" style="margin-bottom:16px">' + ico('shield') + '<span>This section contains protected health information. Only share what\'s needed for care. Access is logged.</span></div>' +
      '<div class="tabs">' + tabs.map(function (t) { return '<a href="#/cases?status=' + t[0] + (q.q ? '&q=' + encodeURIComponent(q.q) : '') + '" class="' + (st === t[0] ? 'is-active' : '') + '">' + esc(t[1]) + ' (' + t[2] + ')</a>'; }).join('') + '</div>' +
      '<section class="card">' + (shown.length ? '<div class="table-wrap"><table class="table table--cards"><thead><tr><th>Patient</th><th>Phone</th><th>Borough</th><th>Services</th><th>Insurance</th><th>Care team</th><th>Status</th><th>Updated</th></tr></thead><tbody>' + shown.map(function (c) { return '<tr class="is-click" data-href="#/cases/' + c.id + '"><td data-label="Patient"><b>' + esc(c.patientName) + '</b>' + (c.priority === 'high' ? ' ' + H.badge('high') : '') + '</td><td data-label="Phone" class="nowrap">' + esc(c.phone || '—') + '</td><td data-label="Borough">' + esc(c.borough || '—') + '</td><td data-label="Services">' + esc((c.services || []).join(', ') || '—') + '</td><td data-label="Insurance">' + esc(c.insurance || '—') + '</td><td data-label="Care team">' + esc(c.assignedNames.join(', ') || '—') + '</td><td data-label="Status">' + H.badge(c.status) + '</td><td data-label="Updated" class="small muted nowrap">' + esc(H.ago(c.updatedAt || c.createdAt)) + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<div class="empty">' + ico('folder') + '<div>No cases here.</div></div>') + '</section>';
  }, mount: function (root, p, q) {
    on(root, 'click', 'tr[data-href]', function (e, tr) { go(tr.dataset.href); });
    $('#case-search').onsubmit = function (e) { e.preventDefault(); go('#/cases?status=' + (q.status || 'open') + '&q=' + encodeURIComponent(e.target.q.value)); };
    $('#new-case').onclick = function () { caseForm(); };
  } });
  function caseForm(c) {
    c = c || { status: 'new', priority: 'normal', services: [] };
    var f = function (n, l, t, extra) { return '<label class="field' + (extra || '') + '"><span>' + l + '</span><input class="input" name="' + n + '" type="' + (t || 'text') + '" value="' + esc(c[n] || '') + '"></label>'; };
    modal(c.id ? 'Edit case' : 'New intake', '<form class="modal__body stack" id="case-form"><h3>Patient</h3><div class="grid-2">' + f('patientName', 'Patient full name *') + f('dob', 'Date of birth', 'date') + f('phone', 'Phone', 'tel') + '<label class="field"><span>Borough / county</span><select class="input" name="borough"><option value=""></option>' + AREAS.map(function (a) { return '<option' + (c.borough === a ? ' selected' : '') + '>' + a + '</option>'; }).join('') + '</select></label>' + f('address', 'Address', 'text', ' full') + '</div>' +
      '<h3>Referral</h3><div class="grid-2"><label class="field"><span>Referral source</span><select class="input" name="referralSource">' + ['Hospital discharge', 'Physician', 'Family', 'Self', 'MLTC / insurer', 'Website', 'Other'].map(function (a) { return '<option' + (c.referralSource === a ? ' selected' : '') + '>' + a + '</option>'; }).join('') + '</select></label>' + f('referrerName', 'Referrer name / contact') + f('insurance', 'Insurance') + f('physician', 'Physician') + '</div>' +
      '<div class="field"><span class="label">Services requested</span><div class="chips">' + SERVICES.map(function (s) { return '<label class="chip"><input type="checkbox" name="services[]" value="' + esc(s) + '"' + ((c.services || []).indexOf(s) !== -1 ? ' checked' : '') + '>' + esc(s) + '</label>'; }).join('') + '</div></div>' +
      '<div class="grid-3"><label class="field"><span>Status</span><select class="input" name="status">' + CASE_STATUSES.map(function (s) { return '<option value="' + s[0] + '"' + (c.status === s[0] ? ' selected' : '') + '>' + s[1] + '</option>'; }).join('') + '</select></label><label class="field"><span>Priority</span><select class="input" name="priority"><option value="normal">Normal</option><option value="high"' + (c.priority === 'high' ? ' selected' : '') + '>High</option></select></label>' + f('socDate', 'Start of care', 'date') + '</div></form><div class="modal__foot"><button class="btn btn--ghost" data-close>Cancel</button><button class="btn" id="case-save">' + (c.id ? 'Save' : 'Create case') + '</button></div>', {
      wide: true, mount: function (w, close) { $('#case-save', w).onclick = async function () { var d = H.formData($('#case-form', w)); d.services = d.services || []; try { var r = c.id ? await API.patch('cases/' + c.id, d) : await API.post('cases', d); close(); toast(c.id ? 'Case updated.' : 'Intake created.', 'ok'); refreshCounts(); go('#/cases/' + r.id); render(); } catch (e) { fail(e); } }; }
    });
  }
  route('cases/:id', { title: 'Case', nav: 'cases', perm: 'intake', render: async function (p) {
    var c = await API.get('cases/' + p.id), staff = can('intake') ? await API.get('staff') : [];
    var info = function (l, v) { return '<div><div class="small muted">' + l + '</div><div><b>' + esc(v || '—') + '</b></div></div>'; };
    var html = '<div class="page-head"><div><a href="#/cases" class="small">← All cases</a><h1>' + esc(c.patientName) + '</h1><div class="row">' + H.badge(c.status) + (c.priority === 'high' ? H.badge('high') : '') + '<span class="muted small">Case #' + c.id + '</span></div></div>' + '<div class="row">' + (can('intake') ? '<button class="btn btn--ghost" id="edit-case">Edit case</button>' : '') + recDelBtn('cases', c.id, 'Delete', '#/cases') + '</div></div>' +
      '<div class="cards cards--2"><section class="card"><div class="card__head"><h2>Details</h2></div><div class="card__body grid-2">' + info('Date of birth', c.dob ? H.fmtDate(c.dob) : '') + info('Phone', c.phone) + info('Address', [c.address, c.borough].filter(Boolean).join(', ')) + info('Physician', c.physician) + info('Insurance', c.insurance) + info('Referral', [c.referralSource, c.referrerName].filter(Boolean).join(' — ')) + info('Services', (c.services || []).join(', ')) + info('Start of care', c.socDate ? H.fmtDate(c.socDate) : '') + '</div></section>';
    if (can('intake')) {
      html += '<section class="card"><div class="card__head"><h2>Care team</h2></div><div class="card__body"><div class="chips" id="assign">' + staff.filter(function (s) { return s.type === 'field' || s.designation === 'Nursing Supervisor'; }).map(function (s) { return '<label class="chip"><input type="checkbox" value="' + s.id + '"' + (c.assigned.indexOf(s.id) !== -1 ? ' checked' : '') + '>' + esc(s.name) + ' <span class="muted">' + esc(s.designation) + '</span></label>'; }).join('') + '</div><button class="btn btn--sm" id="save-assign" style="margin-top:12px">Save care team</button><p class="small muted" style="margin-top:8px">Assigned field staff see this patient under “My patients” while the case is Active.</p></div></section></div>';
      html += '<section class="card" style="margin-top:18px"><div class="card__head"><h2>Case notes</h2></div><div class="card__body"><form id="cnote" class="row"><input class="input grow" name="body" placeholder="Add a note (call log, insurance update, next steps)…"><button class="btn">Add</button></form></div><ul class="list">' + c.notes.slice().reverse().map(function (n) { return '<li>' + H.avatar(n.userName, 'sm') + '<div class="grow"><div class="small"><b>' + esc(n.userName) + '</b> <span class="muted">' + esc(H.ago(n.createdAt)) + '</span></div><div' + (n.system ? ' class="muted small"' : '') + '>' + H.nl2br(n.body) + '</div></div></li>'; }).join('') + '</ul></section>';
    } else html += '</div>';
    if (can('notes_review') || can('intake')) html += '<section class="card" style="margin-top:18px"><div class="card__head"><h2>Submitted notes</h2><a class="small" href="#/notes">All notes</a></div><div id="case-notes"><div class="loading">Loading…</div></div></section>';
    return html;
  }, mount: function (root, p) {
    var e = $('#edit-case'); if (e) e.onclick = async function () { caseForm(await API.get('cases/' + p.id)); };
    var a = $('#save-assign'); if (a) a.onclick = async function () { await API.patch('cases/' + p.id, { assigned: $$('#assign input:checked').map(function (i) { return +i.value; }) }); toast('Care team saved.', 'ok'); };
    var pn = $('#case-notes'); if (pn) API.get('notes?caseId=' + p.id).then(function (l) { pn.innerHTML = l.length ? noteRows(l, true) : '<div class="empty small">No submitted notes for this patient yet.</div>'; }).catch(function () { pn.parentNode.removeChild(pn); });
    var n = $('#cnote'); if (n) n.onsubmit = async function (ev) { ev.preventDefault(); if (!n.body.value.trim()) return; await API.post('cases/' + p.id + '/notes', { body: n.body.value }); render(); };
  } });

  /* ================================================================ chat */
  route('chat', { title: 'Chat', perm: 'chat', render: function () { return chatShell(null); }, mount: function (root) { chatMount(root, null); } });
  route('chat/:id', { title: 'Chat', nav: 'chat', perm: 'chat', render: function (p) { return chatShell(+p.id); }, mount: function (root, p) { chatMount(root, +p.id); } });
  function chatShell(id) {
    return '<section class="card chat' + (id ? ' has-active' : '') + '"><div class="chat__list"><div class="card__head"><h2>Messages</h2><button class="btn btn--sm" id="new-chat">' + ico('plus') + 'New</button></div><div id="conv-list"><div class="loading"><div class="spinner"></div></div></div></div>' +
      '<div class="chat__pane">' + (id ? '<div class="chat__head"><a href="#/chat" class="btn btn--ghost btn--icon btn--sm" aria-label="Back to conversations">' + ico('left') + '</a><div id="chat-title" class="grow"><b>…</b></div>' + (can('delete_records') ? '<button type="button" class="btn btn--ghost btn--sm btn--danger" id="del-conv" title="Delete this whole conversation">' + ico('trash') + '<span class="hide-sm">Delete chat</span></button>' : '') + '</div><div class="chat__msgs" id="msgs" aria-live="polite"></div><form class="chat__compose" id="compose"><textarea class="input" name="body" placeholder="Write a message…" rows="1" aria-label="Message"></textarea><button class="btn btn--icon" aria-label="Send">' + ico('send') + '</button></form>' : '<div class="empty" style="margin:auto">' + ico('chat') + '<h2>Select a conversation</h2><p>' + (state.user.type === 'field' ? 'You can message anyone in the office.' : 'Message coworkers and field staff.') + '</p><p class="small muted">✓ sent · ✓✓ delivered · <span class="seen-sample">✓✓</span> seen</p>' + (notifyPermission() === 'default' ? '<button class="btn btn--ghost btn--sm" id="notif-chat">' + ico('bell') + 'Turn on message notifications</button>' : '') + '</div>') + '</div></section>';
  }
  // Message ticks like WhatsApp: ✓ sent · ✓✓ delivered (grey) · ✓✓ seen (blue)
  var TICK1 = '<svg viewBox="0 0 16 11" aria-hidden="true"><path d="M1 6l3.5 3.5L11 2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var TICK2 = '<svg viewBox="0 0 20 11" aria-hidden="true"><path d="M1 6l3.5 3.5L11 2M7.5 8.5l1 1L16 2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function tickHtml(m, rc) {
    if (m.pending) return '<span class="ticks ticks--wait" title="Sending">' + ico('clock') + '</span>';
    if (m.id <= rc.readUpTo) return '<span class="ticks ticks--seen" title="Seen">' + TICK2 + '<span class="sr-only">Seen</span></span>';
    if (m.id <= rc.deliveredUpTo) return '<span class="ticks" title="Delivered">' + TICK2 + '<span class="sr-only">Delivered</span></span>';
    return '<span class="ticks" title="Sent">' + TICK1 + '<span class="sr-only">Sent</span></span>';
  }
  function msgHtml(m, rc, pending) {
    var mine = m.userId === state.user.id;
    if (m.deleted) return '<div class="msg msg--deleted' + (mine ? ' msg--me' : '') + '" data-mid="' + m.id + '">' + (!mine ? '<div class="msg__who">' + esc(m.userName) + '</div>' : '') + '<i>' + ico('trash') + 'This message was deleted</i><small>' + esc(H.fmtTime(m.createdAt)) + '</small></div>';
    var del = !pending && (mine || can('delete_records')) ? '<button type="button" class="msg__del" data-delmsg="' + m.id + '" aria-label="Delete message" title="Delete message">' + ico('trash') + '</button>' : '';
    return '<div class="msg' + (mine ? ' msg--me' : '') + '"' + (pending ? ' data-pending="1"' : ' data-mid="' + m.id + '"') + '>' + del + (!mine ? '<div class="msg__who">' + esc(m.userName) + '</div>' : '') + esc(m.body) + '<small>' + esc(H.fmtTime(m.createdAt)) + (mine ? ' ' + tickHtml(m, rc) : '') + '</small></div>';
  }
  function markDeleted(el) {
    if (!el || el.classList.contains('msg--deleted')) return;
    var who = el.querySelector('.msg__who'), time = el.querySelector('small');
    el.classList.add('msg--deleted'); el.innerHTML = (who ? who.outerHTML : '') + '<i>' + ico('trash') + 'This message was deleted</i>' + (time ? '<small>' + esc(time.textContent) + '</small>' : '');
  }
  document.addEventListener('click', async function (e) {
    var b = e.target.closest && e.target.closest('[data-delmsg]'); if (!b) return;
    if (!(await confirmBox('Delete message?', 'It will show as "This message was deleted" for everyone in the chat.', 'Delete', true))) return;
    try { await API.del('chat/messages/' + b.dataset.delmsg); markDeleted(b.closest('.msg')); } catch (err) { fail(err); }
  });
  function dropPending(box) { $$('.msg[data-pending]', box).forEach(function (el) { el.parentNode.removeChild(el); }); }
  /* Reusable chat panel (used by the Chat tab and the "Ask the nurse" drawer). */
  function chatPanel(box, convId) {
    var lastId = 0, rc = { readUpTo: 0, deliveredUpTo: 0 }, mine = [];
    async function load() {
      var d;
      try { d = await API.get('chat/conversations/' + convId + '/messages?after=' + lastId); }
      catch (e) { if (e.status === 404) { var l0 = $('.chat__msgs', box); if (l0 && !l0.dataset.gone) { l0.dataset.gone = 1; l0.innerHTML = '<div class="empty" style="margin:auto">' + ico('trash') + '<div>This conversation was deleted.</div></div>'; var cf = $('.chat__compose', box); if (cf) cf.hidden = true; } } throw e; }
      var msgs = d.messages || d; rc = { readUpTo: d.readUpTo || 0, deliveredUpTo: d.deliveredUpTo || 0 };
      var list = $('.chat__msgs', box); if (!list) return;
      (d.deletedIds || []).forEach(function (id) { markDeleted(list.querySelector('[data-mid="' + id + '"]')); });
      var atBottom = list.scrollHeight - list.scrollTop - list.clientHeight < 80, firstLoad = !lastId;
      dropPending(list);
      if (msgs.length) {
        list.insertAdjacentHTML('beforeend', msgs.map(function (m) { if (m.userId === state.user.id) mine.push(m); return msgHtml(m, rc); }).join(''));
        lastId = msgs[msgs.length - 1].id;
      }
      mine.forEach(function (m) { var el = list.querySelector('[data-mid="' + m.id + '"] .ticks'); if (el) el.outerHTML = tickHtml(m, rc); });
      if (msgs.length && (atBottom || firstLoad || msgs.some(function (m) { return m.userId === state.user.id; }))) list.scrollTop = list.scrollHeight;
    }
    async function send(body) {
      var list = $('.chat__msgs', box);
      list.insertAdjacentHTML('beforeend', msgHtml({ userId: state.user.id, body: body, createdAt: new Date().toISOString(), pending: true }, rc, true));
      list.scrollTop = list.scrollHeight;
      await API.post('chat/conversations/' + convId + '/messages', { body: body });
      await load();
    }
    var f = $('.chat__compose', box), ta = f.body;
    ta.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); f.requestSubmit(); } });
    f.onsubmit = async function (e) { e.preventDefault(); var body = ta.value.trim(); if (!body) return; ta.value = ''; try { await send(body); } catch (err) { ta.value = body; dropPending(box); fail(err); } };
    var t = setInterval(function () { if (!document.body.contains(box)) { clearInterval(t); return; } load().catch(function () {}); }, 3000);
    state.pollers.push(t);
    return load();
  }
  async function chatMount(root, id) {
    var convs = [];
    async function loadList() {
      convs = await API.get('chat/conversations');
      $('#conv-list').innerHTML = convs.length ? convs.map(function (c) { return '<a class="chat__item' + (c.id === id ? ' is-active' : '') + '" href="#/chat/' + c.id + '">' + H.avatar(c.title) + '<div class="grow"><div class="row row--between" style="gap:6px;flex-wrap:nowrap"><b class="ellipsis">' + esc(c.title) + '</b><small class="muted nowrap">' + (c.lastMessage ? esc(H.ago(c.lastMessage.at)) : '') + '</small></div><small>' + (c.lastMessage && c.lastMessage.userId === state.user.id ? 'You: ' : '') + esc(c.lastMessage ? c.lastMessage.body : c.subtitle) + '</small></div>' + (c.unread ? '<span class="count badge badge--bad">' + c.unread + '</span>' : '') + '</a>'; }).join('') : '<div class="empty">No conversations yet.</div>';
      if (id) { var c = convs.find(function (x) { return x.id === id; }); if (c) $('#chat-title').innerHTML = '<b>' + esc(c.title) + '</b><div class="small muted">' + esc(c.subtitle) + '</div>'; }
    }
    await loadList();
    var dc = $('#del-conv'); if (dc) dc.onclick = async function () {
      if (!(await confirmBox('Delete this conversation?', 'Every message in it is removed for good, for everyone in the chat.', 'Delete chat', true))) return;
      try { await API.del('chat/conversations/' + id); toast('Conversation deleted.', 'ok'); location.hash = '#/chat'; } catch (err) { fail(err); }
    };
    if (id) { await chatPanel($('.chat__pane', root), id); $('#compose textarea').focus(); refreshCounts(); }
    state.pollers.push(setInterval(function () { loadList().catch(function () {}); }, 4000));
    var nb = $('#notif-chat'); if (nb) nb.onclick = function () { enableNotifications(); nb.style.display = 'none'; };
    $('#new-chat').onclick = async function () {
      var people = await API.get('chat/directory'), field = state.user.type === 'field';
      modal('New conversation', '<div class="modal__body stack"><input class="input" id="ppl-q" placeholder="Search people"><div id="ppl" class="stack" style="gap:6px;max-height:340px;overflow:auto">' + people.map(function (u) { return '<label class="check perm" data-name="' + esc(u.name.toLowerCase()) + '"><input type="checkbox" value="' + u.id + '">' + H.avatar(u.name, 'sm') + '<span class="grow"><b>' + esc(u.name) + '</b><small>' + esc(u.designation || typeLabel(u)) + '</small></span></label>'; }).join('') + '</div>' + (field ? '<p class="small muted">Field staff can message the office team.</p>' : '<label class="field"><span>Group name <span class="muted">(only for group chats)</span></span><input class="input" id="grp-name"></label>') + '</div><div class="modal__foot"><button class="btn btn--ghost" data-close>Cancel</button><button class="btn" id="start-chat">Start chat</button></div>', {
        mount: function (w, close) {
          $('#ppl-q', w).oninput = function () { var v = this.value.toLowerCase(); $$('[data-name]', w).forEach(function (l) { l.classList.toggle('hidden', l.dataset.name.indexOf(v) === -1); }); };
          $('#start-chat', w).onclick = async function () { var ids = $$('#ppl input:checked', w).map(function (i) { return +i.value; }); if (!ids.length) { toast('Choose at least one person.'); return; } try { var r = await API.post('chat/conversations', { userIds: ids, name: ids.length > 1 ? (($('#grp-name', w) || {}).value || 'Group chat') : '' }); close(); go('#/chat/' + r.id); } catch (e) { fail(e); } };
        }
      });
    };
  }
  /* "Ask the nurse" drawer: a direct chat with the in-service nurse, usable while taking a test. */
  async function openNurseChat(nurseId, context) {
    try {
      if (!nurseId) { var n = await API.get('nurse'); nurseId = n && n.id; }
      if (!nurseId) { toast('No nurse is set up yet. Ask the office.'); return; }
      var r = await API.post('chat/conversations', { userIds: [nurseId] });
      var ppl = await API.get('chat/directory'), nurse = ppl.find(function (x) { return x.id === nurseId; }) || { name: 'Nurse' };
      var old = $('.drawer'); if (old) old.parentNode.removeChild(old);
      var d = document.createElement('aside'); d.className = 'drawer'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Chat with ' + nurse.name);
      d.innerHTML = '<div class="chat__head">' + H.avatar(nurse.name, 'sm') + '<div class="grow"><b>' + esc(nurse.name) + '</b><div class="small muted">' + esc(nurse.designation || 'Nurse') + (context ? ' · about ' + esc(context) : '') + '</div></div><button class="btn btn--ghost btn--icon btn--sm" data-x aria-label="Close chat">' + ico('x') + '</button></div><div class="chat__msgs" aria-live="polite"></div><form class="chat__compose"><textarea class="input" name="body" rows="1" placeholder="Ask a question…" aria-label="Message"></textarea><button class="btn btn--icon" aria-label="Send">' + ico('send') + '</button></form>';
      document.body.appendChild(d);
      $('[data-x]', d).onclick = function () { d.parentNode.removeChild(d); };
      await chatPanel(d, r.id);
      if (context && !$('.chat__msgs', d).children.length) d.querySelector('textarea').value = 'Hi, I have a question about "' + context + '": ';
      d.querySelector('textarea').focus();
    } catch (e) { fail(e); }
  }

  /* ================================================================ calendar */
  // Month grid shared by the Calendar and Tasks tabs. On phones it scrolls left/right.
  function monthGrid(month, ev, hrefBase, extraQ) {
    var first = month + '-01', start = H.weekStart(first);
    var prev = new Date(first + 'T12:00:00'); prev.setMonth(prev.getMonth() - 1); var next = new Date(first + 'T12:00:00'); next.setMonth(next.getMonth() + 1);
    var nav = '<a class="btn btn--ghost btn--icon btn--sm" href="' + hrefBase + 'month=' + H.ymd(prev).slice(0, 7) + extraQ + '" aria-label="Previous month">' + ico('left') + '</a><b>' + esc(new Date(first + 'T12:00:00').toLocaleDateString(undefined, { month: 'long', year: 'numeric' })) + '</b><a class="btn btn--ghost btn--icon btn--sm" href="' + hrefBase + 'month=' + H.ymd(next).slice(0, 7) + extraQ + '" aria-label="Next month">' + ico('right') + '</a><a class="btn btn--ghost btn--sm" href="' + hrefBase + extraQ.replace(/^&/, '') + '">Today</a>';
    var html = '<div class="cal-scroll" tabindex="0" aria-label="Calendar — scroll sideways on small screens"><div class="cal">' + ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(function (d) { return '<div class="cal__dow">' + d + '</div>'; }).join('');
    for (var i = 0; i < 42; i++) {
      var d = H.addDays(start, i), items = ev[d] || [];
      html += '<div class="cal__day' + (d.slice(0, 7) !== month ? ' is-out' : '') + (d === H.ymd() ? ' is-today' : '') + '" data-day="' + d + '"><span class="cal__num">' + (+d.slice(8)) + '</span>' + items.slice(0, 4).join('') + (items.length > 4 ? '<button class="ev ev--more" data-more="' + d + '">+' + (items.length - 4) + ' more</button>' : '') + '</div>';
    }
    return { nav: nav, grid: html + '</div></div><p class="cal-hint small muted">Swipe the calendar sideways to see the whole week.</p>', start: start, end: H.addDays(start, 41) };
  }
  function dayList(ev, d) { modal(H.fmtDate(d, { weekday: 'long', month: 'long', day: 'numeric' }), '<div class="modal__body stack day-list">' + (ev[d] || []).join('') + '</div>'); }
  function taskEv(t, showName) { return '<a class="ev ev--task' + (t.status === 'done' ? ' ev--done' : '') + (t.overdue ? ' ev--late' : '') + '" href="#/tasks?id=' + t.id + '" title="' + esc(t.title + (t.assignedToName ? ' · ' + t.assignedToName : '')) + '">' + ico(t.status === 'done' ? 'check' : 'sheet') + esc((showName && t.assignedToName ? t.assignedToName.split(' ')[0] + ': ' : '') + t.title) + '</a>'; }

  route('calendar', { title: 'Calendar', perm: ['calendar', 'calendar_manage'], render: async function (p, q) {
    var month = q.month || H.ymd().slice(0, 7), ev = {};
    function add(d, h) { (ev[d] = ev[d] || []).push(h); }
    // ---- field staff: in-service due dates only
    if (state.user.type === 'field') {
      var mine = can('inservices') ? await API.get('inservices') : [];
      mine.filter(function (i) { return i.dueDate; }).forEach(function (i) { var ok = i.myResult && i.myResult.passed; add(i.dueDate, '<a class="ev ' + (ok ? 'ev--leave' : 'ev--due') + (!ok && i.dueDate < H.ymd() ? ' ev--late' : '') + '" href="' + (i.kind === 'center' ? '#/inservices/center/' + i.centerId : '#/inservices') + '">' + ico(ok ? 'check' : 'grad') + (ok ? 'Done: ' : 'Due: ') + esc(i.title) + '</a>'); });
      var g = monthGrid(month, ev, '#/calendar?', '');
      var todo = mine.filter(function (i) { return !(i.myResult && i.myResult.passed) && i.dueDate; });
      window.__calEv = ev;
      return '<div class="page-head"><div><h1>My calendar</h1><p>Your in-service due dates. Tap one to start it.</p></div><a class="btn" href="#/inservices">' + ico('grad') + 'In-services</a></div>' +
        (todo.length ? '<div class="chips" style="margin-bottom:14px">' + todo.map(function (i) { return '<a class="chip" href="' + (i.kind === 'center' ? '#/inservices/center/' + i.centerId : '#/inservices') + '">' + dueBadge(i) + ' ' + esc(i.title) + '</a>'; }).join('') + '</div>' : '') +
        '<section class="card" style="overflow:hidden"><div class="cal-toolbar">' + g.nav + '<span class="grow"></span><span class="cal-legend"><i class="lg lg--due"></i>Due<i class="lg lg--leave"></i>Completed</span></div>' + g.grid + '</section>';
    }
    // ---- office staff: shifts, time off, tasks, call-backs (+ own in-services)
    var manage = can('calendar_manage'), scope = manage && q.mine !== '1' ? 'all' : 'mine';
    var g0 = monthGrid(month, {}, '', ''), start = g0.start, end = g0.end;
    var staff = manage ? (await API.get('staff')).filter(function (s) { return s.type !== 'field'; }) : [];
    var shifts = await API.get('shifts?from=' + start + '&to=' + end + (scope === 'all' ? '&scope=all' : '') + (q.user ? '&userId=' + q.user : ''));
    var officeIds = {}; staff.forEach(function (s) { officeIds[s.id] = 1; }); officeIds[state.user.id] = 1;
    if (scope === 'all') shifts = shifts.filter(function (s) { return officeIds[s.userId]; });
    var leave = [], ins = [], calls = [], tasks = [];
    try { leave = await API.get('leave?scope=calendar&from=' + start + '&to=' + end); } catch (e) { /* no access */ }
    if (can('inservices')) try { ins = await API.get('inservices'); } catch (e) { /* none */ }
    if (can('calls')) try { calls = await API.get('calls?filter=mine'); } catch (e) { /* none */ }
    if (can('tasks')) try { tasks = await API.get('tasks?filter=' + (can('tasks_manage') && scope === 'all' ? 'all' : 'mine') + '&from=' + start + '&to=' + end + (q.user ? '&userId=' + q.user : '')); } catch (e) { /* none */ }
    if (q.user) leave = leave.filter(function (l) { return l.userId === +q.user; });
    if (scope === 'mine') leave = leave.filter(function (l) { return l.userId === state.user.id; });
    shifts.forEach(function (s) { add(s.date, '<button class="ev" data-shift="' + s.id + '" title="' + esc(s.userName + ' · ' + s.title) + '">' + H.fmtHM(s.start).replace(':00', '') + ' ' + esc(scope === 'all' ? s.userName.split(' ')[0] : s.title) + '</button>'); });
    leave.forEach(function (l) { for (var d = l.from < start ? start : l.from; d <= l.to && d <= end; d = H.addDays(d, 1)) add(d, '<button class="ev ev--leave' + (l.status === 'pending' ? ' ev--pending' : '') + '" data-leave="' + l.id + '" title="' + esc(l.userName + ' · ' + l.type + ' (' + l.status + ')') + '">' + ico('sun') + esc((scope === 'all' ? l.userName.split(' ')[0] + ' · ' : '') + l.type) + (l.status === 'pending' ? ' ?' : '') + '</button>'); });
    tasks.forEach(function (t) { add(t.dueDate, taskEv(t, scope === 'all')); });
    ins.filter(function (i) { return i.dueDate && !(i.myResult && i.myResult.passed); }).forEach(function (i) { add(i.dueDate, '<a class="ev ev--due" href="' + (i.kind === 'center' ? '#/inservices/center/' + i.centerId : '#/inservices') + '">' + ico('grad') + 'Due: ' + esc(i.title) + '</a>'); });
    calls.filter(function (c) { return c.callbackBy; }).forEach(function (c) { add(c.callbackBy.slice(0, 10), '<a class="ev ev--call" href="#/calls?id=' + c.id + '">' + ico('call') + 'Call ' + esc(c.callerName.split(' ')[0]) + '</a>'); });
    var g = monthGrid(month, ev, '#/calendar?', q.user ? '&user=' + q.user : '');
    window.__calEv = ev;
    return '<div class="page-head"><div><h1>' + (manage ? 'Office calendar' : 'My calendar') + '</h1><p>Shifts, time off, tasks &amp; deadlines and call-backs.</p></div><div class="row">' + (can('tasks') ? '<a class="btn btn--ghost" href="#/tasks">' + ico('sheet') + 'Tasks</a>' : '') + (can('leave') ? '<a class="btn btn--ghost" href="#/leave">' + ico('sun') + 'Time off</a>' : '') + (manage ? '<button class="btn" id="add-shift">' + ico('plus') + 'Add shift</button>' : '') + '</div></div>' +
      '<section class="card" style="overflow:hidden"><div class="cal-toolbar">' + g.nav + '<span class="grow"></span><span class="cal-legend"><i class="lg lg--shift"></i>Shift<i class="lg lg--leave"></i>Time off<i class="lg lg--task"></i>Task<i class="lg lg--due"></i>In-service<i class="lg lg--call"></i>Call-back</span>' + (manage ? '<select class="input" id="cal-user" style="min-height:36px;max-width:220px" aria-label="Filter by employee"><option value="">Everyone</option>' + staff.map(function (s) { return '<option value="' + s.id + '"' + (+q.user === s.id ? ' selected' : '') + '>' + esc(s.name) + '</option>'; }).join('') + '</select>' : '') + '</div>' + g.grid + '</section>' +
      '<script type="application/json" id="cal-json">' + JSON.stringify({ shifts: shifts, leave: leave }).replace(/</g, '\\u003c') + '</script>';
  }, mount: function (root, p, q) {
    on(root, 'click', '[data-more]', function (e, b) { e.stopPropagation(); dayList(window.__calEv || {}, b.dataset.more); });
    if (!$('#cal-json')) return;
    var data = JSON.parse($('#cal-json').textContent), shifts = data.shifts, manage = can('calendar_manage');
    var u = $('#cal-user'); if (u) u.onchange = function () { go('#/calendar?month=' + (q.month || H.ymd().slice(0, 7)) + (u.value ? '&user=' + u.value : '')); };
    async function shiftForm(s) {
      var staff = (await API.get('staff')).filter(function (x) { return x.type !== 'field'; }); s = s || { date: H.ymd(), start: '09:00', end: '17:00', userId: +q.user || '' };
      modal(s.id ? 'Edit shift' : 'Add shift', '<form class="modal__body stack" id="shift-form"><label class="field"><span>Office employee</span><select class="input" name="userId" required><option value="">Choose…</option>' + staff.map(function (x) { return '<option value="' + x.id + '"' + (x.id === s.userId ? ' selected' : '') + '>' + esc(x.name) + ' — ' + esc(x.designation || typeLabel(x)) + '</option>'; }).join('') + '</select></label><div class="grid-3"><label class="field"><span>Date</span><input class="input" type="date" name="date" value="' + s.date + '" required></label><label class="field"><span>Start</span><input class="input" type="time" name="start" value="' + s.start + '" required></label><label class="field"><span>End</span><input class="input" type="time" name="end" value="' + s.end + '" required></label></div><div class="grid-2"><label class="field"><span>Title</span><input class="input" name="title" value="' + esc(s.title || '') + '" placeholder="Office / Front desk"></label><label class="field"><span>Location</span><input class="input" name="location" value="' + esc(s.location || '') + '"></label></div><label class="field"><span>Notes</span><input class="input" name="notes" value="' + esc(s.notes || '') + '"></label>' + (!s.id ? '<label class="field"><span>Repeat weekly for</span><select class="input" name="repeatWeeks"><option value="0">Does not repeat</option>' + [1, 2, 3, 4, 8, 12].map(function (n) { return '<option value="' + n + '">' + n + ' more week' + (n > 1 ? 's' : '') + '</option>'; }).join('') + '</select></label>' : '') + '</form><div class="modal__foot">' + (s.id ? '<button class="btn btn--ghost" id="shift-del" style="margin-right:auto">Delete</button>' : '') + '<button class="btn btn--ghost" data-close>Cancel</button><button class="btn" id="shift-save">Save</button></div>', {
        mount: function (w, close) {
          $('#shift-save', w).onclick = async function () { try { var d = H.formData($('#shift-form', w)); if (s.id) await API.patch('shifts/' + s.id, d); else await API.post('shifts', d); close(); toast('Schedule saved. The employee was notified.', 'ok'); render(); } catch (e) { fail(e); } };
          var del = $('#shift-del', w); if (del) del.onclick = async function () { await API.del('shifts/' + s.id); close(); render(); };
        }
      });
    }
    var add = $('#add-shift'); if (add) add.onclick = function () { shiftForm(); };
    on(root, 'click', '[data-shift]', function (e, b) {
      e.stopPropagation(); var s = shifts.find(function (x) { return x.id === +b.dataset.shift; }); if (!s) return;
      if (manage) shiftForm(s);
      else modal(s.title, '<div class="modal__body stack"><div><b>' + esc(H.fmtDate(s.date, { weekday: 'long', month: 'long', day: 'numeric' })) + '</b><div>' + H.fmtHM(s.start) + ' – ' + H.fmtHM(s.end) + '</div></div>' + (s.location ? '<div>' + ico('pin') + ' ' + esc(s.location) + '</div>' : '') + (s.notes ? '<div class="doc">' + esc(s.notes) + '</div>' : '') + '</div>');
    });
    on(root, 'click', '[data-leave]', function (e, b) {
      e.stopPropagation(); var l = data.leave.find(function (x) { return x.id === +b.dataset.leave; }); if (!l) return;
      modal('Time off — ' + l.userName, '<div class="modal__body stack"><div class="row">' + H.badge(l.status) + '<b style="text-transform:capitalize">' + esc(l.type) + '</b></div><div>' + esc(H.fmtDate(l.from)) + (l.to !== l.from ? ' → ' + esc(H.fmtDate(l.to)) : '') + ' · ' + l.totalHours + ' hours</div>' + (l.reason ? '<div class="doc">' + esc(l.reason) + '</div>' : '') + '</div>');
    });
    if (manage) on(root, 'click', '[data-day]', function (e, d) { if (e.target.closest('[data-shift],[data-leave],a,[data-more]')) return; shiftForm({ date: d.dataset.day, start: '09:00', end: '17:00', userId: +q.user || '' }); });
  } });

  /* ================================================================ tasks & deadlines (office task calendar) */
  var REPEAT_LABEL = {}; (window.CHCS_TASK_REPEAT || []).forEach(function (r) { REPEAT_LABEL[r[0]] = r[1]; });
  route('tasks', { title: 'Tasks & deadlines', perm: 'tasks', render: async function (p, q) {
    var mgr = can('tasks_manage'), f = q.filter || 'mine', view = q.view || 'list', month = q.month || H.ymd().slice(0, 7);
    var list = await API.get('tasks?filter=' + f + (q.user ? '&userId=' + q.user : ''));
    var staff = mgr ? (await API.get('staff')).filter(function (s) { return s.type !== 'field'; }) : [];
    var open = list.filter(function (t) { return t.status === 'open'; });
    var qs = function (o) { var x = Object.assign({ filter: f, view: view }, q.user ? { user: q.user } : {}, o); return '#/tasks?' + Object.keys(x).filter(function (k) { return x[k]; }).map(function (k) { return k + '=' + encodeURIComponent(x[k]); }).join('&'); };
    var head = '<div class="page-head"><div><h1>Tasks &amp; deadlines</h1><p>Administrative work with due dates. Repeating tasks (monthly, yearly…) create the next one when you mark them done.</p></div><button class="btn" id="new-task">' + ico('plus') + 'New task</button></div>' +
      '<div class="stats"><div class="stat"><div class="stat__label">' + ico('sheet') + 'Open</div><div class="stat__value">' + open.length + '</div></div><div class="stat"><div class="stat__label">' + ico('clock') + 'Overdue</div><div class="stat__value"' + (open.some(function (t) { return t.overdue; }) ? ' style="color:var(--red)"' : '') + '>' + open.filter(function (t) { return t.overdue; }).length + '</div></div><div class="stat"><div class="stat__label">' + ico('cal') + 'Due in 7 days</div><div class="stat__value">' + open.filter(function (t) { return !t.overdue && t.dueDate <= H.addDays(H.ymd(), 7); }).length + '</div></div><div class="stat"><div class="stat__label">' + ico('check') + 'Done</div><div class="stat__value">' + list.filter(function (t) { return t.status === 'done'; }).length + '</div></div></div>' +
      '<div class="row row--between" style="margin-bottom:14px"><div class="tabs" style="margin:0;border:0">' + [['mine', 'My tasks'], ['created', 'Created by me']].concat(mgr ? [['all', 'Everyone']] : []).map(function (t) { return '<a href="' + qs({ filter: t[0] }) + '" class="' + (f === t[0] ? 'is-active' : '') + '">' + t[1] + '</a>'; }).join('') + '</div><div class="row">' + (mgr && f === 'all' ? '<select class="input" id="task-user" style="min-height:36px;max-width:220px"><option value="">Everyone</option>' + staff.map(function (s) { return '<option value="' + s.id + '"' + (+q.user === s.id ? ' selected' : '') + '>' + esc(s.name) + '</option>'; }).join('') + '</select>' : '') + '<div class="seg"><a href="' + qs({ view: 'list' }) + '" class="' + (view === 'list' ? 'is-active' : '') + '">' + ico('log') + 'List</a><a href="' + qs({ view: 'calendar' }) + '" class="' + (view === 'calendar' ? 'is-active' : '') + '">' + ico('cal') + 'Calendar</a></div></div></div>';
    var data = '<script type="application/json" id="tasks-json">' + JSON.stringify({ list: list, staff: staff }).replace(/</g, '\\u003c') + '</script>';
    if (view === 'calendar') {
      var ev = {}; list.forEach(function (t) { (ev[t.dueDate] = ev[t.dueDate] || []).push(taskEv(t, f !== 'mine')); });
      var g = monthGrid(month, ev, qs({ month: '' }).replace(/&?month=/, '') + '&', ''); window.__calEv = ev;
      return head + '<section class="card" style="overflow:hidden"><div class="cal-toolbar">' + g.nav + '</div>' + g.grid + '</section>' + data;
    }
    var row = function (t) { return '<tr class="is-click' + (t.overdue ? ' is-urgent' : '') + '" data-task="' + t.id + '"><td style="width:42px"><button class="tick-btn' + (t.status === 'done' ? ' is-done' : '') + '" data-done="' + t.id + '" aria-label="' + (t.status === 'done' ? 'Mark not done' : 'Mark done') + '">' + ico('check') + '</button></td><td data-label="Task"><b' + (t.status === 'done' ? ' class="muted strike"' : '') + '>' + esc(t.title) + '</b>' + (t.priority === 'high' ? ' <span class="badge badge--bad">High</span>' : '') + '<div class="small muted">' + esc(t.category) + (t.repeat !== 'none' ? ' · ' + ico('cal') + ' ' + esc(REPEAT_LABEL[t.repeat]) : '') + '</div></td><td data-label="Assigned to">' + esc(t.assignedToName) + '</td><td data-label="Due" class="nowrap' + (t.overdue ? ' late' : '') + '">' + esc(H.fmtDate(t.dueDate, { weekday: 'short', month: 'short', day: 'numeric' })) + (t.dueTime ? ' ' + H.fmtHM(t.dueTime) : '') + (t.overdue ? ' <span class="badge badge--bad">Overdue</span>' : '') + '</td><td data-label="Status">' + (t.status === 'done' ? '<span class="badge badge--ok">Done</span>' : '<span class="badge badge--warn">Open</span>') + '</td></tr>'; };
    var openRows = open, doneRows = list.filter(function (t) { return t.status === 'done'; }).slice(0, 30);
    return head + '<section class="card">' + (openRows.length ? '<div class="table-wrap"><table class="table table--cards"><thead><tr><th></th><th>Task</th><th>Assigned to</th><th>Due</th><th>Status</th></tr></thead><tbody>' + openRows.map(row).join('') + '</tbody></table></div>' : '<div class="empty">' + ico('check') + '<div>No open tasks.</div></div>') + '</section>' +
      (doneRows.length ? '<section class="card" style="margin-top:18px"><div class="card__head"><h2>Recently done</h2></div><div class="table-wrap"><table class="table table--cards"><tbody>' + doneRows.map(row).join('') + '</tbody></table></div></section>' : '') + data;
  }, mount: function (root, p, q) {
    var d = JSON.parse($('#tasks-json').textContent), list = d.list, mgr = can('tasks_manage');
    on(root, 'click', '[data-more]', function (e, b) { e.stopPropagation(); dayList(window.__calEv || {}, b.dataset.more); });
    var tu = $('#task-user'); if (tu) tu.onchange = function () { go('#/tasks?filter=all&view=' + (q.view || 'list') + (tu.value ? '&user=' + tu.value : '')); };
    async function form(t) {
      var staff = mgr ? (d.staff.length ? d.staff : (await API.get('staff')).filter(function (s) { return s.type !== 'field'; })) : [];
      t = t || { title: '', description: '', category: 'Administrative', assignedTo: state.user.id, dueDate: H.addDays(H.ymd(), 7), dueTime: '', priority: 'normal', repeat: 'none' };
      modal(t.id ? 'Edit task' : 'New task', '<form class="modal__body stack" id="task-form"><label class="field"><span>Task</span><input class="input" name="title" value="' + esc(t.title) + '" required placeholder="e.g. Renew DOH license"></label><label class="field"><span>Details</span><textarea class="input" name="description" rows="3">' + esc(t.description) + '</textarea></label>' +
        '<div class="grid-3"><label class="field"><span>Due date</span><input class="input" type="date" name="dueDate" value="' + t.dueDate + '" required></label><label class="field"><span>Time <span class="muted">(optional)</span></span><input class="input" type="time" name="dueTime" value="' + esc(t.dueTime || '') + '"></label><label class="field"><span>Repeat</span><select class="input" name="repeat">' + (window.CHCS_TASK_REPEAT || []).map(function (r) { return '<option value="' + r[0] + '"' + (t.repeat === r[0] ? ' selected' : '') + '>' + r[1] + '</option>'; }).join('') + '</select></label></div>' +
        '<div class="grid-3"><label class="field"><span>Assigned to</span>' + (mgr ? '<select class="input" name="assignedTo">' + staff.map(function (s) { return '<option value="' + s.id + '"' + (s.id === t.assignedTo ? ' selected' : '') + '>' + esc(s.name) + '</option>'; }).join('') + '</select>' : '<input class="input" value="' + esc(state.user.name) + '" disabled><input type="hidden" name="assignedTo" value="' + state.user.id + '">') + '</label><label class="field"><span>Category</span><select class="input" name="category">' + (window.CHCS_TASK_CATEGORIES || []).map(function (c) { return '<option' + (t.category === c ? ' selected' : '') + '>' + esc(c) + '</option>'; }).join('') + '</select></label><label class="field"><span>Priority</span><select class="input" name="priority"><option value="normal">Normal</option><option value="high"' + (t.priority === 'high' ? ' selected' : '') + '>High</option></select></label></div>' +
        (t.id ? '<p class="small muted">Created by ' + esc(t.createdByName) + (t.completedAt ? ' · done ' + esc(H.ago(t.completedAt)) + ' by ' + esc(t.completedByName) : '') + '</p>' : '<p class="small muted">The person gets an email and a notification. It shows on their calendar.</p>') + '</form><div class="modal__foot">' + (t.id ? '<button class="btn btn--ghost" id="task-del" style="margin-right:auto">Delete</button>' : '') + '<button class="btn btn--ghost" data-close>Cancel</button>' + (t.id && t.status === 'open' ? '<button class="btn btn--ok" id="task-done">' + ico('check') + 'Mark done</button>' : '') + '<button class="btn" id="task-save">Save</button></div>', {
        wide: true, mount: function (w, close) {
          $('#task-save', w).onclick = async function () { var b = H.formData($('#task-form', w)); try { if (t.id) await API.patch('tasks/' + t.id, b); else await API.post('tasks', b); close(); toast('Task saved.', 'ok'); render(); } catch (e) { fail(e); } };
          var dn = $('#task-done', w); if (dn) dn.onclick = async function () { close(); await markDone(t); };
          var del = $('#task-del', w); if (del) del.onclick = async function () { if (await confirmBox('Delete task?', 'This removes only this occurrence.', 'Delete', true)) { try { await API.del('tasks/' + t.id); close(); render(); } catch (e) { fail(e); } } };
        }
      });
    }
    async function markDone(t) {
      try { var r = await API.patch('tasks/' + t.id, { status: t.status === 'done' ? 'open' : 'done' }); toast(r.next ? 'Done. Next one is due ' + H.fmtDate(r.next.dueDate) + '.' : (r.status === 'done' ? 'Task done.' : 'Task reopened.'), 'ok'); refreshCounts(); render(); } catch (e) { fail(e); }
    }
    $('#new-task').onclick = function () { form(); };
    on(root, 'click', '[data-done]', function (e, b) { e.stopPropagation(); markDone(list.find(function (t) { return t.id === +b.dataset.done; })); });
    on(root, 'click', '[data-task]', function (e, tr) { if (e.target.closest('[data-done]')) return; form(list.find(function (t) { return t.id === +tr.dataset.task; })); });
    on(root, 'click', '.cal__day', function (e, dd) { if (e.target.closest('a,button')) return; form({ title: '', description: '', category: 'Administrative', assignedTo: state.user.id, dueDate: dd.dataset.day, dueTime: '', priority: 'normal', repeat: 'none' }); });
    if (q.id) { var t0 = list.find(function (t) { return t.id === +q.id; }); if (t0) form(t0); }
  } });

  /* ================================================================ worked time (office) */
  function hm(iso) { var d = new Date(iso); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }
  function timeEntryModal(t, staff) {
    var isNew = !t.id;
    modal(isNew ? 'Add a manual time entry' : 'Edit time for ' + t.userName, '<form class="modal__body stack" id="te-form">' +
      (isNew ? '<label class="field"><span>Employee</span><select class="input" name="userId" required><option value="">Choose…</option>' + staff.map(function (u) { return '<option value="' + u.id + '">' + esc(u.name) + (u.designation ? ' · ' + esc(u.designation) : '') + '</option>'; }).join('') + '</select></label>' : '') +
      '<label class="field"><span>Date</span><input class="input" type="date" name="date" value="' + esc(t.date || H.ymd()) + '" required></label>' +
      '<div class="grid-2">' + timeField('startTime', 'Time in', t.start ? hm(t.start) : '09:00') + timeField('endTime', 'Time out', t.end ? hm(t.end) : '17:00') + '</div>' +
      '<div class="duty-total"><div><span class="small muted">Total</span><b id="te-total">—</b></div></div>' +
      '<label class="field"><span>Reason / note</span><input class="input" name="note" maxlength="300" value="' + esc(t.note || '') + '" placeholder="e.g. Forgot to clock out"></label>' +
      (t.original ? '<p class="small muted">Originally ' + esc(H.fmtTime(t.original.start)) + ' – ' + esc(H.fmtTime(t.original.end)) + '.</p>' : '') +
      '<p class="small muted">Saved entries are approved and go to Worked time and the payroll export. The change is written to the audit log.</p></form><div class="modal__foot"><button class="btn btn--ghost" data-close>Cancel</button><button class="btn" id="te-save">' + (isNew ? 'Add entry' : 'Save changes') + '</button></div>', {
      mount: function (w, close) {
        var f = $('#te-form', w);
        function tot() { var m = durMin(f.startTime.value, f.endTime.value); $('#te-total', w).textContent = m == null ? '—' : durText(m) + '  (' + (m / 60).toFixed(2) + ' h)'; }
        bindTimeFields(f); f.startTime.addEventListener('input', tot); f.endTime.addEventListener('input', tot); tot();
        $('#te-save', w).onclick = async function () {
          var d = H.formData(f); if (isNew && !d.userId) { toast('Choose the employee.'); return; }
          try { await (isNew ? API.post('time/manual', d) : API.patch('time/entries/' + t.id + '/edit', d)); close(); toast(isNew ? 'Entry added.' : 'Entry updated.', 'ok'); refreshCounts(); render(); } catch (e) { fail(e); }
        };
      }
    });
  }

  route('worked', { title: 'Worked time', perm: ['clock', 'approvals', 'payroll', 'time_edit'], render: async function (p, q) {
    var all = can('approvals') || can('payroll') || can('time_edit') || can('delete_records'), ws = q.week || H.weekStart(), we = H.addDays(ws, 6), manage = can('time_edit') || can('delete_records');
    var list = (await API.get('time/entries?from=' + ws + '&to=' + we + (all ? '&scope=all' : ''))).filter(function (t) { return (t.source === 'clock' || t.source === 'manual') && t.end; });
    state.workedList = list;
    var days = [0, 1, 2, 3, 4, 5, 6].map(function (i) { return H.addDays(ws, i); }), people = {};
    list.forEach(function (t) { var k = t.userId; people[k] = people[k] || { name: t.userName, designation: t.designation, days: {}, total: 0, pending: 0 }; people[k].days[t.date] = (people[k].days[t.date] || 0) + t.minutes; people[k].total += t.minutes; if (t.status !== 'approved') people[k].pending += t.minutes; });
    var rows = Object.keys(people).map(function (k) { return people[k]; }).sort(function (a, b) { return a.name.localeCompare(b.name); });
    var grand = rows.reduce(function (a, r) { return a + r.total; }, 0);
    return '<div class="page-head"><div><h1>Worked time</h1><p>' + (all ? 'Weekly hours worked by office staff, from the time clock and manual entries.' : 'Your weekly hours from the time clock.') + '</p></div><div class="row"><a class="btn btn--ghost btn--icon" href="#/worked?week=' + H.addDays(ws, -7) + '" aria-label="Previous week">' + ico('left') + '</a><b>' + esc(H.fmtDate(ws, { month: 'short', day: 'numeric' })) + ' – ' + esc(H.fmtDate(we)) + '</b><a class="btn btn--ghost btn--icon" href="#/worked?week=' + H.addDays(ws, 7) + '" aria-label="Next week">' + ico('right') + '</a>' + (can('time_edit') ? '<button class="btn" id="add-time">' + ico('plus') + 'Manual entry</button>' : (can('clock') ? '<a class="btn" href="#/clock">' + ico('clock') + 'Time clock</a>' : '')) + '</div></div>' +
      '<div class="stats"><div class="stat"><div class="stat__label">' + ico('users') + 'People</div><div class="stat__value">' + rows.length + '</div></div><div class="stat"><div class="stat__label">' + ico('clock') + 'Total hours</div><div class="stat__value">' + H.hours(grand) + '</div></div><div class="stat"><div class="stat__label">' + ico('clock') + 'Over 40 h</div><div class="stat__value"' + (rows.some(function (r) { return r.total > 2400; }) ? ' style="color:var(--red)"' : '') + '>' + rows.filter(function (r) { return r.total > 2400; }).length + '</div></div><div class="stat"><div class="stat__label">' + ico('checkc') + 'Needs approval</div><div class="stat__value">' + H.hours(rows.reduce(function (a, r) { return a + r.pending; }, 0)) + '</div></div></div>' +
      '<section class="card">' + (rows.length ? '<div class="table-wrap"><table class="table worked"><thead><tr><th>Employee</th>' + days.map(function (d) { return '<th class="right' + (d === H.ymd() ? ' is-today' : '') + '">' + esc(H.fmtDate(d, { weekday: 'short' })) + '<div class="small muted">' + (+d.slice(8)) + '</div></th>'; }).join('') + '<th class="right">Total</th></tr></thead><tbody>' + rows.map(function (r) { return '<tr><td><b>' + esc(r.name) + '</b><div class="small muted">' + esc(r.designation) + '</div></td>' + days.map(function (d) { return '<td class="right">' + (r.days[d] ? H.hours(r.days[d]) : '<span class="muted">—</span>') + '</td>'; }).join('') + '<td class="right"><b' + (r.total > 2400 ? ' style="color:var(--red)"' : '') + '>' + H.hours(r.total) + '</b>' + (r.pending ? '<div class="small muted">' + H.hours(r.pending) + ' pending</div>' : '') + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<div class="empty">' + ico('clock') + '<div>No time recorded this week.</div></div>') + '</section>' +
      (manage && list.length ? '<section class="card" style="margin-top:18px"><div class="card__head"><h2>Time entries this week</h2><span class="small muted">' + (can('time_edit') ? 'Correct a punch or remove one entered by mistake' : 'Remove a punch entered by mistake') + '</span></div><div class="table-wrap"><table class="table table--cards"><thead><tr><th>Employee</th><th>Date</th><th>In</th><th>Out</th><th class="right">Hours</th><th>Status</th><th></th></tr></thead><tbody>' + list.slice().sort(function (a, b) { return a.start < b.start ? 1 : -1; }).map(function (t) {
        var tag = t.source === 'manual' ? '<span class="badge badge--brand">Manual' + (t.enteredByName ? ' · ' + esc(t.enteredByName.split(' ')[0]) : '') + '</span>' : t.editedBy ? '<span class="badge badge--muted">Edited' + (t.editedByName ? ' · ' + esc(t.editedByName.split(' ')[0]) : '') + '</span>' : '';
        return '<tr><td data-label="Employee"><b>' + esc(t.userName) + '</b>' + (t.note ? '<div class="small muted">' + esc(t.note) + '</div>' : '') + '</td><td data-label="Date">' + esc(H.fmtDate(t.date, { weekday: 'short', month: 'short', day: 'numeric' })) + '</td><td data-label="In">' + H.fmtTime(t.start) + '</td><td data-label="Out">' + H.fmtTime(t.end) + '</td><td data-label="Hours" class="right">' + H.hours(t.minutes) + '</td><td data-label="Status">' + H.badge(t.status) + ' ' + tag + '</td><td class="nowrap">' + (can('time_edit') ? '<button class="btn btn--ghost btn--sm" data-edit-time="' + t.id + '">' + ico('note') + 'Edit</button> ' : '') + recDelBtn('time', t.id) + '</td></tr>';
      }).join('') + '</tbody></table></div></section>' : '');
  }, mount: function (root) {
    var staff = null;
    async function getStaff() { if (!staff) staff = (await API.get('staff')).filter(function (u) { return u.type === 'office' || u.type === 'admin'; }).sort(function (a, b) { return a.name.localeCompare(b.name); }); return staff; }
    var add = $('#add-time', root); if (add) add.onclick = async function () { try { timeEntryModal({}, await getStaff()); } catch (e) { fail(e); } };
    on(root, 'click', '[data-edit-time]', function (e, b) { var t = (state.workedList || []).find(function (x) { return x.id === +b.dataset.editTime; }); if (t) timeEntryModal(t, []); });
  } });

  /* ================================================================ in-services */
  function dueBadge(i) {
    if (i.myResult && i.myResult.passed) return '<span class="badge badge--ok">Completed ' + esc(H.fmtDate(i.myResult.completedAt, { month: 'short', day: 'numeric' })) + '</span>';
    if (!i.dueDate) return '';
    var days = Math.round((new Date(i.dueDate + 'T12:00:00') - new Date(H.ymd() + 'T12:00:00')) / 86400000);
    if (days < 0) return '<span class="badge badge--bad">Overdue · was due ' + esc(H.fmtDate(i.dueDate, { month: 'short', day: 'numeric' })) + '</span>';
    if (days === 0) return '<span class="badge badge--bad">Due today</span>';
    return '<span class="badge badge--' + (days <= 7 ? 'warn' : 'muted') + '">Due ' + esc(H.fmtDate(i.dueDate, { month: 'short', day: 'numeric' })) + (days <= 7 ? ' · ' + days + ' day' + (days > 1 ? 's' : '') : '') + '</span>';
  }
  /* Portal-made in-services are shown by the Training Center exactly like its own courses. */
  function textHtml(t) {
    var out = [], list = [];
    function flush() { if (list.length) { out.push('<ul>' + list.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>'); list = []; } }
    String(t || '').split(/\n\s*\n/).forEach(function (block) {
      block.split('\n').forEach(function (line) {
        var l = line.trim(); if (!l) return;
        var b = /^[-*•]\s+(.*)$/.exec(l), x = esc(b ? b[1] : l).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
        if (b) list.push(x); else { flush(); out.push(/^#{1,3}\s/.test(l) ? '<h3>' + x.replace(/^#{1,3}\s/, '') + '</h3>' : '<p>' + x + '</p>'); }
      });
      flush();
    });
    return out.join('\n');
  }
  function toCenter(i) {
    var lessons = (i.lessons && i.lessons.length) ? i.lessons : [{ title: i.title, text: i.body || i.description || '' }];
    return {
      id: 'c' + i.id, title: i.title, summary: i.description || '', color: '#5a62b5', icon: 'shield', minutes: Math.max(5, Math.round((Number(i.hours) || 1) * 60)), endpoint: '', driveFolder: '',
      intro: textHtml(i.description || ('This in-service covers ' + i.title + '.')),
      steps: lessons.map(function (l) { return { type: 'lesson', title: l.title || i.title, html: textHtml(l.text) }; }),
      final: (i.questions || []).map(function (q) { return { q: q.q, options: q.options.slice(), answer: q.answer || 0 }; }),
      certificate: { title: i.title, subtitle: i.description || '', instructions: 'This record is kept in the employee compliance file in accordance with agency policy and NYS Department of Health requirements.', acknowledgement: i.acknowledgement || ('I completed the in-service "' + i.title + '", reviewed its content, and will ask my supervisor if I need clarification.') },
      goal: i.goal || i.description || i.title, objectives: (i.objectives && i.objectives.length) ? i.objectives : lessons.map(function (l) { return 'Understand: ' + (l.title || i.title); }), materials: ['CHCS Portal in-service: ' + i.title]
    };
  }
  var CUSTOM = [];
  async function loadLibrary() { try { CUSTOM = (await API.get('inservices/library')).map(toCenter); } catch (e) { CUSTOM = []; } return CUSTOM; }
  function inserviceHref(i) { return i.kind === 'center' ? '#/inservices/center/' + i.centerId : (i.kind === 'link' ? '' : (CUSTOM.some(function (c) { return c.id === 'c' + i.id; }) ? '#/inservices/center/c' + i.id : '#/inservices/' + i.id)); }
  route('inservices', { title: 'In-services', perm: 'inservices', render: async function () {
    var list = await API.get('inservices'); await loadLibrary();
    var todo = list.filter(function (i) { return !(i.myResult && i.myResult.passed); }), done = list.filter(function (i) { return i.myResult && i.myResult.passed; });
    var nurse = list.find(function (i) { return i.nurseId; }) || {};
    var row = function (i) {
      var ok = i.myResult && i.myResult.passed, href = inserviceHref(i);
      return '<div class="course"><div class="course__icon' + (ok ? ' is-done' : '') + '">' + ico(ok ? 'check' : 'grad') + '</div><div class="grow"><b>' + esc(i.title) + '</b><div class="small muted">' + esc(i.description || (i.kind === 'center' ? 'CHCS In-Service Training Center' : '')) + '</div><div class="row small" style="margin-top:6px;gap:8px">' + dueBadge(i) + (i.hours ? '<span class="badge badge--muted">' + i.hours + ' hr</span>' : '') + (i.myResult && !i.myResult.passed ? '<span class="badge badge--bad">Last score ' + i.myResult.score + '%</span>' : '') + (i.nurseName ? '<span class="muted">' + ico('nurse') + ' ' + esc(i.nurseName) + '</span>' : '') + '</div></div><div class="row" style="gap:6px">' + (ok && i.myResult.files && i.myResult.files.length ? '<span class="small muted">Saved to your record</span>' : '') + (i.nurseId && !ok ? '<button class="btn btn--ghost btn--sm" data-nurse="' + i.nurseId + '" data-ctx="' + esc(i.title) + '">' + ico('chat') + '<span class="hide-sm">Ask nurse</span></button>' : '') + (i.kind === 'link' ? '<button class="btn btn--sm" data-open-form="' + esc(i.externalUrl) + '" data-title="' + esc(i.title) + '">' + ico('ext') + 'Open</button>' : '<a class="btn btn--sm' + (ok ? ' btn--ghost' : '') + '" href="' + href + '">' + (ok ? 'Review' : 'Start') + '</a>') + '</div></div>';
    };
    var lib = (window.CHCS_CENTER || []).concat(CUSTOM.map(function (t) { return [t.id, t.title, t.minutes]; })).map(function (c) {
      var mine = list.find(function (i) { return i.centerId === c[0] || ('c' + i.id) === c[0]; });
      return '<a class="tile" href="#/inservices/center/' + c[0] + '"><div class="row row--between"><div class="course__icon' + (mine && mine.myResult && mine.myResult.passed ? ' is-done' : '') + '">' + ico(mine && mine.myResult && mine.myResult.passed ? 'check' : 'grad') + '</div>' + (mine ? dueBadge(mine) : '') + '</div><b>' + esc(c[1]) + '</b><span class="small muted">About ' + c[2] + ' minutes</span></a>';
    }).join('');
    return '<div class="page-head"><div><h1>In-services</h1><p>Your required trainings and their due dates. Completions are saved to your employee record.</p></div>' + (nurse.nurseId ? '<button class="btn btn--ghost" data-nurse="' + nurse.nurseId + '" data-ctx="">' + ico('nurse') + 'Message ' + esc(nurse.nurseName) + '</button>' : '') + '</div>' +
      '<section class="card" style="margin-bottom:18px"><div class="card__body"><div class="row row--between"><b>' + done.length + ' of ' + list.length + ' assigned in-services complete</b><span class="small muted">' + todo.filter(function (i) { return i.dueDate && i.dueDate < H.ymd(); }).length + ' overdue</span></div><div class="progress" style="margin-top:10px"><i style="width:' + (list.length ? done.length / list.length * 100 : 0) + '%"></i></div></div></section>' +
      '<section class="card" style="margin-bottom:18px"><div class="card__head"><h2>To do</h2><span class="small muted">Sorted by due date</span></div>' + (todo.length ? todo.map(row).join('') : '<div class="empty">' + ico('check') + '<div>You\'re all caught up.</div></div>') + '</section>' +
      '<h2 style="margin:24px 0 12px">Training library</h2><p class="muted" style="margin-top:-6px">Open any training. Your name from your profile is filled in automatically.</p><div class="tiles" style="margin-bottom:18px">' + lib + '</div>' +
      (done.length ? '<section class="card"><div class="card__head"><h2>Completed</h2></div>' + done.map(row).join('') + '</section>' : '');
  }, mount: function (root) {
    on(root, 'click', '[data-open-form]', function (e, b) { openForm(b.dataset.openForm, b.dataset.title); });
    on(root, 'click', '[data-nurse]', function (e, b) { openNurseChat(+b.dataset.nurse, b.dataset.ctx); });
  } });

  // Training Center module inside the In-services tab (not a form).
  route('inservices/center/:id', { title: 'In-service', nav: 'inservices', perm: 'inservices', render: async function (p) {
    await loadLibrary();
    var cu = CUSTOM.find(function (t) { return t.id === p.id; });
    var c = (window.CHCS_CENTER || []).find(function (x) { return x[0] === p.id; }) || (cu ? [cu.id, cu.title, cu.minutes] : [p.id, 'In-service', 0]);
    var mine = (await API.get('inservices')).find(function (i) { return i.centerId === c[0] || ('c' + i.id) === c[0]; }) || {};
    var nurse = mine.nurseId ? { id: mine.nurseId, name: mine.nurseName, designation: mine.nurseTitle || '', isRn: !!mine.nurseIsRn } : await API.get('nurse').catch(function () { return null; });
    state.centerNurse = nurse && nurse.name ? nurse : null;
    state.centerNames = { ins: mine.instructorName || '', sup: mine.supervisorName || '' };   // chosen when the in-service was assigned   // signs as the instructor on this training's certificate
    // Connect the Training Center to the profile: it reads the name from this storage key (same site).
    try { var key = 'chcs-inservice-v1', st = JSON.parse(localStorage.getItem(key) || '{}'); st.name = state.user.name; localStorage.setItem(key, JSON.stringify(st)); } catch (e) { /* storage blocked */ }
    return '<div class="center-bar center-bar--flat"><a href="#/inservices" class="btn btn--ghost btn--sm">' + ico('left') + '<span class="hide-sm">All in-services</span></a><div class="grow"><b>' + esc(c[1]) + '</b> ' + dueBadge(mine) + '</div>' + (nurse ? '<button class="btn btn--sm" id="ask-nurse">' + ico('chat') + '<span class="hide-sm">Ask ' + esc(String(nurse.name).split(',')[0]) + '</span></button>' : '') + '<button class="btn btn--ghost btn--sm" id="go-full" aria-label="Full screen">' + ico('ext') + '<span class="hide-sm">Full screen</span></button></div>' +
      '<div class="center-frame center-frame--flow" id="center-wrap"><button class="btn btn--sm center-frame__exit" id="exit-full">' + ico('x') + 'Exit full screen</button><iframe id="center-frame" title="' + esc(c[1]) + '" src="' + ASSET + 'forms/inservice-training.html?portal=1#/training/' + encodeURIComponent(c[0]) + '"></iframe></div>' +
      '<script type="application/json" id="center-json">' + JSON.stringify({ id: c[0], title: c[1], nurseId: nurse && nurse.id }).replace(/</g, '\\u003c') + '</script>';
  }, mount: function (root) {
    var c = JSON.parse($('#center-json').textContent);
    var b = $('#ask-nurse'); if (b) b.onclick = function () { openNurseChat(c.nurseId, c.title); };
    flowFrame($('#center-frame'), '#chcs-ist');
    fullScreenToggle($('#center-wrap'), $('#go-full'), $('#exit-full'));
  } });
  /* Show a same-site form as part of the page: the frame grows to its content, so there is no inner scroll box. */
  function flowFrame(fr, rootSel) {
    function fit() {
      if (!document.body.contains(fr)) return;
      var wrap = fr.parentNode; if (wrap.classList.contains('is-full')) { fr.style.height = ''; return; }
      try {
        var d = fr.contentDocument, el = d && (d.querySelector(rootSel) || d.body); if (!el) return;
        var h = Math.ceil(el.getBoundingClientRect().bottom + (d.defaultView.scrollY || 0)) + 24;
        if (Math.abs(h - fr.offsetHeight) > 2) fr.style.height = Math.max(420, h) + 'px';
      } catch (e) { /* not same-site */ }
    }
    fr.addEventListener('load', function () {
      fit();
      try { var ro = new ResizeObserver(fit); ro.observe(fr.contentDocument.body); var rt = fr.contentDocument.querySelector(rootSel); if (rt) ro.observe(rt); } catch (e) { /* older browser: interval below */ }
      // The form scrolls itself to the top of each step; inside the page, bring the frame's top into view instead.
      try { fr.contentWindow.addEventListener('hashchange', function () { var top = fr.getBoundingClientRect().top; if (top < 0) window.scrollBy({ top: top - 80, behavior: 'smooth' }); }); } catch (e) { /* ignore */ }
    });
    state.pollers.push(setInterval(fit, 700));
  }
  function fullScreenToggle(wrap, goBtn, exitBtn) {
    function exit() { wrap.classList.remove('is-full'); document.body.style.overflow = ''; if (document.fullscreenElement) document.exitFullscreen().catch(function () {}); }
    goBtn.onclick = function () {
      wrap.classList.add('is-full'); document.body.style.overflow = 'hidden';
      if (wrap.requestFullscreen) wrap.requestFullscreen().catch(function () { /* phones: the full-window view is enough */ });
    };
    exitBtn.onclick = exit;
    document.addEventListener('fullscreenchange', function () { if (!document.fullscreenElement && wrap.classList.contains('is-full')) { wrap.classList.remove('is-full'); document.body.style.overflow = ''; } });
    window.addEventListener('hashchange', function once() { document.body.style.overflow = ''; window.removeEventListener('hashchange', once); });
  }
  // Bridge for the Training Center iframe (same site): certificates and records are saved to the portal database, not Google Drive.
  window.CHCSPortal = {
    customTrainings: function () { return CUSTOM; },
    saveInservice: async function (d) {
      // Files go up in pieces first, then the completion refers to them.
      for (var k = 0; d.files && k < d.files.length; k++) { var f = d.files[k]; if (f.data) { f.upload = await API.upload(f.data); delete f.data; } }
      return API.post('inservices/center-complete', d).then(function (r) { toast('In-service completed. Your certificate was saved to your record.', 'ok'); refreshCounts(); return r; });
    },
    rnSettings: async function () {
      var names = await trainingNames(), assigned = /^#\/inservices\/center\//.test(location.hash) ? state.centerNurse : null;
      var def = names.supervisorName || (assigned && state.centerNames && state.centerNames.sup) ? null : await API.get('nurse').catch(function () { return null; });
      var cn = assigned ? (state.centerNames || {}) : {};
      var sup = cn.sup || names.supervisorName || nurseFull(def); if (!sup) return null;
      var parts = sup.split(',');
      return { rnName: parts[0].trim(), rnCredentials: parts.slice(1).join(',').trim(), instructorName: cn.ins || (assigned ? nurseFull(assigned) : (names.instructorName || sup)) };
    }
  };
  function fileButtons(files) {
    return (files || []).map(function (f) { return '<button type="button" class="btn btn--ghost btn--sm" data-isfile="' + f.id + '" title="' + esc(f.name) + '">' + ico('dl') + (f.kind === 'certificate' ? 'Certificate' : 'PDF') + '</button>'; }).join(' ');
  }
  async function openInserviceFile(id, btn) {
    if (btn) btn.disabled = true;
    try {
      var f = await API.get('inservices/files/' + id), bin = atob(f.data), arr = new Uint8Array(bin.length);
      for (var k = 0; k < bin.length; k++) arr[k] = bin.charCodeAt(k);
      var url = URL.createObjectURL(new Blob([arr], { type: f.mime })), a = document.createElement('a');
      a.href = url; a.download = f.name; document.body.appendChild(a); a.click(); a.parentNode.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
    } catch (e) { fail(e); }
    if (btn) btn.disabled = false;
  }
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-isfile]'); if (b) openInserviceFile(b.dataset.isfile, b); });

  // Older Training Center pages tell the portal when a certificate was submitted.
  window.addEventListener('message', async function (e) {
    if (e.origin !== location.origin || !e.data || e.data.type !== 'chcs-inservice-complete' || !state.user) return;
    try { await API.post('inservices/center-complete', { centerId: e.data.id, score: e.data.score, name: e.data.name }); toast('In-service completed and saved to your record.', 'ok'); refreshCounts(); } catch (err) { /* not assigned or no access */ }
  });

  route('inservices/:id', { title: 'In-service', nav: 'inservices', perm: 'inservices', render: async function (p) {
    await loadLibrary(); if (CUSTOM.some(function (t) { return t.id === 'c' + p.id; })) { location.replace('#/inservices/center/c' + p.id); return ''; }
    var i = (await API.get('inservices')).find(function (x) { return x.id === +p.id; }); if (!i) throw new Error('In-service not found.');
    return '<div class="page-head"><div><a href="#/inservices" class="small">← All in-services</a><h1>' + esc(i.title) + '</h1><p>' + esc(i.description) + '</p><div class="row small" style="margin-top:6px">' + dueBadge(i) + '</div></div>' + (i.nurseId ? '<button class="btn btn--ghost" id="ask-nurse" data-nurse="' + i.nurseId + '">' + ico('chat') + 'Ask ' + esc(String(i.nurseName).split(',')[0]) + '</button>' : '') + '</div><div class="stack"><section class="card"><div class="card__head"><h2>1. Read the material</h2>' + (i.hours ? '<span class="badge badge--muted">' + i.hours + ' hr</span>' : '') + '</div><div class="card__body"><div class="doc">' + esc(i.body || 'No reading for this in-service.') + '</div></div></section>' +
      '<form id="quiz" class="card"><div class="card__head"><h2>2. ' + (i.questions.length ? 'Quiz' : 'Confirm') + '</h2>' + (i.questions.length ? '<span class="small muted">Pass score ' + i.passScore + '%</span>' : '') + '</div><div class="card__body stack">' + i.questions.map(function (q, k) { return '<fieldset class="quiz-q"><legend class="sr-only">Question ' + (k + 1) + '</legend><b>' + (k + 1) + '. ' + esc(q.q) + '</b>' + q.options.map(function (o, j) { return '<label><input type="radio" name="q' + k + '" value="' + j + '" required> ' + esc(o) + '</label>'; }).join('') + '</fieldset>'; }).join('') +
      '<label class="field"><span>Signature — type your full name to certify you completed this in-service</span><input class="input signature" name="signature" value="' + esc(state.user.name) + '" required></label><div id="quiz-res"></div><button class="btn btn--lg">' + ico('send') + 'Submit</button></div></form></div>' +
      (i.nurseId ? '<button class="btn nurse-fab" data-nurse="' + i.nurseId + '" aria-label="Ask the nurse">' + ico('nurse') + '<span>Ask the nurse</span></button>' : '') +
      '<script type="application/json" id="ins-json">' + JSON.stringify({ title: i.title }).replace(/</g, '\\u003c') + '</script>';
  }, mount: function (root, p) {
    var info = JSON.parse($('#ins-json').textContent);
    on(root, 'click', '[data-nurse]', function (e, b) { openNurseChat(+b.dataset.nurse, info.title); });
    var f = $('#quiz'); f.onsubmit = async function (e) {
      e.preventDefault(); var d = H.formData(f), answers = [];
      Object.keys(d).forEach(function (k) { if (/^q\d+$/.test(k)) answers[+k.slice(1)] = +d[k]; });
      try {
        var r = await submitting(function () { return API.post('inservices/' + p.id + '/complete', { answers: answers, signature: d.signature }); });
        $('#quiz-res').innerHTML = r.passed ? '<div class="alert alert--ok">You passed with ' + r.score + '%. Your completion was recorded.</div>' : '<div class="alert alert--bad">You scored ' + r.score + '% (need ' + r.passScore + '%). Review the material, ask the nurse if anything is unclear, and try again.</div>';
        refreshCounts();
      } catch (err) { /* shown */ }
    };
  } });

  /* ================================================================ orientation */
  route('orientation', { title: 'Orientation', perm: 'orientation', render: async function () {
    var mods = await API.get('orientation'), done = mods.filter(function (m) { return m.ackAt; }).length;
    return '<div class="page-head"><div><h1>New-hire orientation</h1><p>Read each section and sign to acknowledge.</p></div></div><section class="card" style="margin-bottom:18px"><div class="card__body"><div class="row row--between"><b>' + done + ' of ' + mods.length + ' sections signed</b>' + (done === mods.length && mods.length ? '<span class="badge badge--ok">Orientation complete</span>' : '') + '</div><div class="progress" style="margin-top:10px"><i style="width:' + (mods.length ? done / mods.length * 100 : 0) + '%"></i></div></div></section><section class="card">' +
      mods.map(function (m, k) { return '<div class="course"><div class="course__icon' + (m.ackAt ? ' is-done' : '') + '">' + (m.ackAt ? ico('check') : '<b>' + (k + 1) + '</b>') + '</div><div class="grow"><b>' + esc(m.title) + '</b><div class="small muted">' + (m.ackAt ? 'Signed ' + esc(H.fmtDate(m.ackAt)) : 'Not signed yet') + '</div></div><button class="btn btn--sm' + (m.ackAt ? ' btn--ghost' : '') + '" data-mod="' + m.id + '">' + (m.ackAt ? 'Review' : 'Open') + '</button></div>'; }).join('') + '</section><script type="application/json" id="mods-json">' + JSON.stringify(mods).replace(/</g, '\\u003c') + '</script>';
  }, mount: function (root) {
    var mods = JSON.parse($('#mods-json').textContent);
    on(root, 'click', '[data-mod]', function (e, b) {
      var m = mods.find(function (x) { return x.id === +b.dataset.mod; });
      modal(m.title, '<div class="modal__body stack"><div class="doc">' + esc(m.body) + '</div>' + (m.ackAt ? '<div class="alert alert--ok">You signed this section on ' + esc(H.fmtDate(m.ackAt)) + '.</div>' : '<label class="check"><input type="checkbox" id="ack-c"> I have read and understand this section.</label><label class="field"><span>Signature (type your full name)</span><input class="input signature" id="ack-s"></label>') + '</div>' + (m.ackAt ? '' : '<div class="modal__foot"><button class="btn btn--ghost" data-close>Cancel</button><button class="btn" id="ack">Sign &amp; continue</button></div>'), {
        wide: true, mount: function (w, close) { var a = $('#ack', w); if (a) a.onclick = async function () { if (!$('#ack-c', w).checked) { toast('Please confirm you read this section.'); return; } try { await submitting(function () { return API.post('orientation/' + m.id + '/ack', { signature: $('#ack-s', w).value }); }, 'Signing…'); close(); render(); } catch (err) { /* shown */ } }; }
      });
    });
  } });

  /* ================================================================ applications */
  route('application', { title: 'My application', render: async function () {
    var a = await API.get('application'), d = (a && a.data) || {}, locked = a && a.status !== 'draft';
    if (locked) {
      var msg = { submitted: ['info', 'Your application was received. Our HR team will contact you soon.'], approved: ['ok', 'Congratulations! Your application was approved. Sign out and back in to see your new portal.'], rejected: ['bad', 'Thank you for applying. We are not able to move forward at this time.' + (a.decisionNote ? ' ' + a.decisionNote : '')] }[a.status];
      return '<div class="page-head"><div><h1>My application</h1></div>' + H.badge(a.status) + '</div><div class="alert alert--' + msg[0] + '" style="margin-bottom:18px">' + esc(msg[1]) + '</div>' + appSummary(d) + packetCard();
    }
    var f = function (n, l, t) { return '<label class="field"><span>' + l + '</span><input class="input" name="' + n + '" type="' + (t || 'text') + '" value="' + esc(d[n] || '') + '"></label>'; };
    return '<div class="page-head"><div><h1>Employment application</h1><p>Your email is verified. Complete the form below — you can save a draft and come back.</p></div></div><form id="app-form" class="stack"><section class="card"><div class="card__head"><h2>Position</h2></div><div class="card__body grid-2"><label class="field"><span>Position applying for *</span><select class="input" name="position">' + ['', 'PCA', 'HHA', 'LPN', 'RN', 'Physical Therapist', 'Occupational Therapist', 'Office / Administrative'].map(function (o) { return '<option' + (d.position === o ? ' selected' : '') + '>' + o + '</option>'; }).join('') + '</select></label>' + f('availability', 'Availability * (days / hours)') + f('boroughs', 'Boroughs you can work in') + f('languages', 'Languages spoken') + '</div></section>' +
      '<section class="card"><div class="card__head"><h2>Credentials &amp; experience</h2></div><div class="card__body grid-2">' + f('certification', 'Certification / license type') + f('licenseNumber', 'Certificate / license number') + '<label class="field full"><span>Work experience *</span><textarea class="input" name="experience" placeholder="Agency, role, dates and duties">' + esc(d.experience || '') + '</textarea></label><label class="field full"><span>References (name, relationship, phone)</span><textarea class="input" name="references">' + esc(d.references || '') + '</textarea></label><label class="field"><span>Are you authorized to work in the U.S.?</span><select class="input" name="workAuth"><option value=""></option><option value="yes"' + (d.workAuth === 'yes' ? ' selected' : '') + '>Yes</option><option value="no"' + (d.workAuth === 'no' ? ' selected' : '') + '>No</option></select></label></div></section>' +
      '<section class="card"><div class="card__head"><h2>Attestation</h2></div><div class="card__body stack"><label class="check"><input type="checkbox" name="attestation" value="1"' + (d.attestation ? ' checked' : '') + '> I certify that the information in this application is true and complete. I understand that false information may disqualify me from employment.</label><label class="field"><span>Signature (type your full name) *</span><input class="input signature" name="signature" value="' + esc(d.signature || '') + '"></label><div class="row"><button type="button" class="btn btn--ghost" id="app-draft">Save draft</button><button type="submit" class="btn btn--lg">' + ico('send') + 'Submit application</button></div></div></section></form>' + packetCard();
  }, mount: function (root) {
    var f = $('#app-form');
    on(root, 'click', '[data-open-form]', function (e, b) { openForm(b.dataset.openForm, b.dataset.title); });
    if (!f) return;
    function data() { var d = H.formData(f); d.attestation = !!d.attestation; return d; }
    $('#app-draft').onclick = async function () { try { await API.put('application', { data: data() }); toast('Draft saved.', 'ok'); } catch (e) { fail(e); } };
    f.onsubmit = async function (e) { e.preventDefault(); try { await submitting(function () { return API.put('application', { data: data(), submit: true }); }); render(); } catch (err) { /* shown */ } };
  } });
  function packetCard() { return '<section class="card" style="margin-top:18px"><div class="course"><div class="course__icon">' + ico('form') + '</div><div class="grow"><b>Full employment packet</b><div class="small muted">References, health assessment, skills checklist and license upload. HR may ask you to complete this after reviewing your application.</div></div><button class="btn btn--sm" data-open-form="forms/employment-application.html" data-title="Employment application packet">' + ico('ext') + 'Open</button></div></section>'; }
  function appSummary(d) {
    var r = function (l, v) { return v ? '<div><div class="small muted">' + l + '</div><div>' + H.nl2br(v) + '</div></div>' : ''; };
    return '<section class="card"><div class="card__body grid-2">' + r('Position', d.position) + r('Availability', d.availability) + r('Boroughs', d.boroughs) + r('Languages', d.languages) + r('Certification', d.certification) + r('License #', d.licenseNumber) + '<div class="full">' + r('Experience', d.experience) + '</div><div class="full">' + r('References', d.references) + '</div>' + r('Authorized to work', d.workAuth) + (d.signature ? '<div><div class="small muted">Signed</div><div class="signature">' + esc(d.signature) + '</div></div>' : '') + '</div></section>';
  }
  route('applications', { title: 'Applications', perm: 'applications', render: async function (p, q) {
    var list = await API.get('applications'), tab = q.tab || 'submitted';
    var shown = list.filter(function (a) { return tab === 'all' || a.status === tab; });
    return '<div class="page-head"><div><h1>Applications</h1><p>Applicants verified their email before applying.</p></div></div><div class="tabs">' + [['submitted', 'Waiting'], ['approved', 'Approved'], ['rejected', 'Rejected'], ['all', 'All']].map(function (t) { return '<a href="#/applications?tab=' + t[0] + '" class="' + (tab === t[0] ? 'is-active' : '') + '">' + t[1] + ' (' + list.filter(function (a) { return t[0] === 'all' || a.status === t[0]; }).length + ')</a>'; }).join('') + '</div>' +
      '<section class="card">' + (shown.length ? '<div class="table-wrap"><table class="table table--cards"><thead><tr><th>Applicant</th><th>Position</th><th>Submitted</th><th>Status</th><th></th></tr></thead><tbody>' + shown.map(function (a) { return '<tr><td data-label="Applicant"><b>' + esc(a.userName) + '</b><div class="small muted">' + esc(a.email) + '</div></td><td data-label="Position">' + esc(a.data.position) + '</td><td data-label="Submitted">' + esc(H.fmtDate(a.submittedAt)) + '</td><td data-label="Status">' + H.badge(a.status) + '</td><td><button class="btn btn--sm btn--ghost" data-app="' + a.id + '">Review</button></td></tr>'; }).join('') + '</tbody></table></div>' : '<div class="empty">' + ico('brief') + '<div>Nothing here.</div></div>') + '</section><script type="application/json" id="apps-json">' + JSON.stringify(list).replace(/</g, '\\u003c') + '</script>';
  }, mount: async function (root) {
    var list = JSON.parse($('#apps-json').textContent), des = await API.get('designations');
    on(root, 'click', '[data-app]', function (e, b) {
      var a = list.find(function (x) { return x.id === +b.dataset.app; });
      modal(a.userName + ' — ' + a.data.position, '<div class="modal__body stack"><div class="row small muted">' + esc(a.email) + (a.phone ? ' · ' + esc(a.phone) : '') + ' · Email verified ✓</div>' + appSummary(a.data) +
        (a.status === 'submitted' ? '<section class="card"><div class="card__body stack"><h3>Decision</h3><label class="field"><span>Hire as</span><select class="input" id="dec-des">' + des.filter(function (d) { return d.type === 'field'; }).map(function (d) { return '<option' + (d.name === a.data.position ? ' selected' : '') + '>' + esc(d.name) + '</option>'; }).join('') + '</select></label><label class="check"><input type="checkbox" id="dec-or" checked> Allow orientation</label><label class="check"><input type="checkbox" id="dec-ts"> Allow timesheet</label><label class="field"><span>Message to applicant (optional)</span><textarea class="input" id="dec-note" rows="3"></textarea></label></div></section>' : (a.decisionNote ? '<div class="alert alert--info">' + esc(a.decisionNote) + '</div>' : '')) + '</div>' +
        (a.status === 'submitted' ? '<div class="modal__foot"><button class="btn btn--ghost" id="rej">Reject</button><button class="btn btn--ok" id="acc">' + ico('check') + 'Approve &amp; hire</button></div>' : ''), {
        wide: true, mount: function (w, close) {
          async function decide(dec) { try { await submitting(function () { return API.post('applications/' + a.id + '/decision', { decision: dec, designation: $('#dec-des', w).value, allowOrientation: $('#dec-or', w).checked, allowTimesheet: $('#dec-ts', w).checked, note: $('#dec-note', w).value }, 'Processing…'); }); close(); refreshCounts(); render(); } catch (err) { /* shown */ } }
          var acc = $('#acc', w); if (acc) { acc.onclick = function () { decide('approve'); }; $('#rej', w).onclick = function () { decide('reject'); }; }
        }
      });
    });
  } });

  /* ================================================================ vacation & sick leave */
  var LEAVE_LABEL = {}; (window.CHCS_LEAVE_TYPES || []).forEach(function (t) { LEAVE_LABEL[t[0]] = t[1]; });
  route('leave', { title: 'Vacation & sick leave', perm: ['leave', 'leave_manage'], render: async function (p, q) {
    var manage = can('leave_manage'), mineOk = can('leave') && state.user.type !== 'field';
    var tab = q.tab || (mineOk ? 'mine' : 'manage');
    var head = '<div class="page-head"><div><h1>Vacation &amp; sick leave</h1><p>Request time off. Approved leave shows on the calendar and in the payroll export.</p></div>' + (mineOk ? '<button class="btn" id="req-leave">' + ico('plus') + 'Request time off</button>' : '') + '</div>' +
      (manage && mineOk ? '<div class="tabs"><a href="#/leave" class="' + (tab === 'mine' ? 'is-active' : '') + '">My leave</a><a href="#/leave?tab=manage" class="' + (tab === 'manage' ? 'is-active' : '') + '">Requests to approve</a><a href="#/leave?tab=balances" class="' + (tab === 'balances' ? 'is-active' : '') + '">Allowances</a></div>' : (manage ? '<div class="tabs"><a href="#/leave?tab=manage" class="' + (tab === 'manage' ? 'is-active' : '') + '">Requests</a><a href="#/leave?tab=balances" class="' + (tab === 'balances' ? 'is-active' : '') + '">Allowances</a></div>' : ''));
    var table = function (list, who) {
      return list.length ? '<div class="table-wrap"><table class="table table--cards"><thead><tr>' + (who ? '<th>Employee</th>' : '') + '<th>Type</th><th>Dates</th><th class="right">Hours</th><th>Reason</th><th>Status</th><th></th></tr></thead><tbody>' + list.map(function (l) { return '<tr>' + (who ? '<td data-label="Employee"><b>' + esc(l.userName) + '</b> <span class="small muted">' + esc(l.designation) + '</span></td>' : '') + '<td data-label="Type">' + esc(LEAVE_LABEL[l.type] || l.type) + '</td><td data-label="Dates" class="nowrap">' + esc(H.fmtDate(l.from, { month: 'short', day: 'numeric' })) + (l.to !== l.from ? ' → ' + esc(H.fmtDate(l.to, { month: 'short', day: 'numeric', year: 'numeric' })) : ', ' + l.from.slice(0, 4)) + (l.partial ? ' <span class="small muted">(' + l.hoursPerDay + 'h/day)</span>' : '') + '</td><td data-label="Hours" class="right">' + l.totalHours + '</td><td data-label="Reason" class="small">' + esc(l.reason || '—') + (l.decisionNote ? '<div class="muted">' + esc(l.decidedByName) + ': ' + esc(l.decisionNote) + '</div>' : '') + '</td><td data-label="Status">' + H.badge(l.status) + '</td><td class="nowrap">' + (who && l.status === 'pending' ? '<button class="btn btn--ghost btn--sm" data-ldec="reject" data-id="' + l.id + '">Reject</button> <button class="btn btn--ok btn--sm" data-ldec="approve" data-id="' + l.id + '">Approve</button>' : '') + (who ? ' ' + recDelBtn('leave', l.id) : '') + (!who && (l.status === 'pending' || (l.status === 'approved' && l.from > H.ymd())) ? '<button class="btn btn--ghost btn--sm" data-lcancel="' + l.id + '">Cancel</button>' : '') + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<div class="empty">' + ico('sun') + '<div>No leave requests.</div></div>';
    };
    if (tab === 'manage') {
      var all = await API.get('leave?scope=all'), st = q.status || 'pending';
      var shown = all.filter(function (l) { return st === 'all' || l.status === st; });
      return head + '<section class="card"><div class="card__head"><h2>Leave requests</h2><div class="tabs" style="margin:0;border:0">' + [['pending', 'Pending'], ['approved', 'Approved'], ['rejected', 'Rejected'], ['all', 'All']].map(function (t) { return '<a href="#/leave?tab=manage&status=' + t[0] + '" class="' + (st === t[0] ? 'is-active' : '') + '">' + t[1] + ' (' + all.filter(function (l) { return t[0] === 'all' || l.status === t[0]; }).length + ')</a>'; }).join('') + '</div></div>' + table(shown, true) + '</section>';
    }
    if (tab === 'balances') {
      var bal = await API.get('leave/balances?all=1');
      return head + '<section class="card"><div class="card__head"><h2>Yearly allowances (hours)</h2><span class="small muted">' + new Date().getFullYear() + ' · used / allowed</span></div><div class="table-wrap"><table class="table table--cards"><thead><tr><th>Employee</th><th>Vacation</th><th>Sick</th><th>Personal</th><th></th></tr></thead><tbody>' + bal.map(function (b) { var g = function (t) { var x = b.balances.find(function (y) { return y.type === t; }); return x.used + ' / ' + x.allowed + (x.pending ? ' <span class="muted small">(+' + x.pending + ' pending)</span>' : ''); }; return '<tr><td data-label="Employee"><b>' + esc(b.name) + '</b> <span class="small muted">' + esc(b.designation) + '</span></td><td data-label="Vacation">' + g('vacation') + '</td><td data-label="Sick">' + g('sick') + '</td><td data-label="Personal">' + g('personal') + '</td><td><button class="btn btn--ghost btn--sm" data-allow="' + b.userId + '" data-name="' + esc(b.name) + '" data-v="' + b.allowance.vacation + '" data-s="' + b.allowance.sick + '" data-p="' + b.allowance.personal + '">Edit</button></td></tr>'; }).join('') + '</tbody></table></div></section><p class="small muted" style="margin-top:10px">New York requires paid sick leave (40 hours for employers with 5–99 employees, 56 hours for 100+). Set allowances to match your policy.</p>';
    }
    var mine = await API.get('leave'), bals = await API.get('leave/balances');
    return head + '<div class="stats">' + bals.map(function (b) { return '<div class="stat"><div class="stat__label">' + ico('sun') + esc(LEAVE_LABEL[b.type]) + '</div><div class="stat__value">' + b.left + '<span class="small muted" style="font-weight:600"> h left</span></div><div class="stat__hint">' + b.used + ' of ' + b.allowed + ' used' + (b.pending ? ' · ' + b.pending + ' pending' : '') + '</div></div>'; }).join('') + '</div><section class="card"><div class="card__head"><h2>My requests</h2></div>' + table(mine, false) + '</section>';
  }, mount: function (root) {
    var rb = $('#req-leave'); if (rb) rb.onclick = function () {
      modal('Request time off', '<form class="modal__body stack" id="leave-form"><label class="field"><span>Type</span><select class="input" name="type">' + (window.CHCS_LEAVE_TYPES || []).map(function (t) { return '<option value="' + t[0] + '">' + t[1] + '</option>'; }).join('') + '</select></label><div class="grid-2"><label class="field"><span>From</span><input class="input" type="date" name="from" value="' + H.ymd() + '" required></label><label class="field"><span>To</span><input class="input" type="date" name="to" value="' + H.ymd() + '" required></label></div><label class="check"><input type="checkbox" name="partial" id="lv-partial"> Partial day</label><label class="field hidden" id="lv-hours"><span>Hours per day</span><input class="input" type="number" name="hours" min="0.5" max="8" step="0.5" value="4"></label><label class="field"><span>Reason <span class="muted">(optional — no medical details needed)</span></span><input class="input" name="reason"></label><p class="small muted">Weekends are not counted. Your manager is notified by email.</p></form><div class="modal__foot"><button class="btn btn--ghost" data-close>Cancel</button><button class="btn" id="leave-save">' + ico('send') + 'Send request</button></div>', {
        mount: function (w, close) {
          $('#lv-partial', w).onchange = function () { $('#lv-hours', w).classList.toggle('hidden', !this.checked); };
          $('#leave-save', w).onclick = async function () { var d = H.formData($('#leave-form', w)); d.partial = !!d.partial; try { await submitting(function () { return API.post('leave', d); }); close(); render(); } catch (e) { /* shown */ } };
        }
      });
    };
    on(root, 'click', '[data-ldec]', function (e, b) {
      modal(b.dataset.ldec === 'approve' ? 'Approve leave' : 'Reject leave', '<div class="modal__body"><label class="field"><span>Note to employee (optional)</span><input class="input" id="ld-note"></label></div><div class="modal__foot"><button class="btn btn--ghost" data-close>Cancel</button><button class="btn ' + (b.dataset.ldec === 'approve' ? 'btn--ok' : 'btn--red') + '" id="ld-go">' + (b.dataset.ldec === 'approve' ? 'Approve' : 'Reject') + '</button></div>', {
        mount: function (w, close) { $('#ld-go', w).onclick = async function () { try { await API.patch('leave/' + b.dataset.id, { action: b.dataset.ldec, note: $('#ld-note', w).value }); close(); toast('Done. The employee was notified.', 'ok'); refreshCounts(); render(); } catch (err) { fail(err); } }; }
      });
    });
    on(root, 'click', '[data-lcancel]', async function (e, b) { if (await confirmBox('Cancel this request?', 'Your manager will see it as cancelled.', 'Cancel request', true)) { try { await API.patch('leave/' + b.dataset.lcancel, { action: 'cancel' }); render(); } catch (err) { fail(err); } } });
    on(root, 'click', '[data-allow]', function (e, b) {
      modal('Allowances — ' + b.dataset.name, '<form class="modal__body grid-3" id="al-form"><label class="field"><span>Vacation (h/yr)</span><input class="input" type="number" min="0" name="vacation" value="' + b.dataset.v + '"></label><label class="field"><span>Sick (h/yr)</span><input class="input" type="number" min="0" name="sick" value="' + b.dataset.s + '"></label><label class="field"><span>Personal (h/yr)</span><input class="input" type="number" min="0" name="personal" value="' + b.dataset.p + '"></label></form><div class="modal__foot"><button class="btn btn--ghost" data-close>Cancel</button><button class="btn" id="al-save">Save</button></div>', {
        mount: function (w, close) { $('#al-save', w).onclick = async function () { try { await API.put('leave/allowance/' + b.dataset.allow, H.formData($('#al-form', w))); close(); toast('Saved.', 'ok'); render(); } catch (err) { fail(err); } }; }
      });
    });
  } });

  /* ================================================================ call dashboard */
  var CALL_STATUS = { open: 'Open', in_progress: 'In progress', returned: 'Returned', closed: 'Closed' };
  function callTypeLabel(t) { var x = (window.CHCS_CALLER_TYPES || []).find(function (y) { return y[0] === t; }); return x ? x[1] : t; }
  route('calls', { title: 'Call dashboard', perm: 'calls', render: async function (p, q) {
    var f = q.filter || 'open', stats = await API.get('calls/stats'), list = await API.get('calls?filter=' + f + (q.q ? '&q=' + encodeURIComponent(q.q) : ''));
    var nowIso = new Date().toISOString().slice(0, 16);
    var tiles = [['call', 'Calls today', stats.today, 'today'], ['bell', 'Assigned to me', stats.mine, 'mine'], ['folder', 'Open calls', stats.open, 'open'], ['clock', 'Call-backs overdue', stats.overdue, 'open']];
    return '<div class="page-head"><div><h1>Call dashboard</h1><p>Log every call you take. Assign it and that person gets an email and a notification right away.</p></div><button class="btn btn--lg btn--red" id="take-call">' + ico('call') + 'Take a call</button></div>' +
      '<div class="stats">' + tiles.map(function (t) { return '<a class="stat" href="#/calls?filter=' + t[3] + '"><div class="stat__label">' + ico(t[0]) + esc(t[1]) + '</div><div class="stat__value"' + (t[0] === 'clock' && t[2] ? ' style="color:var(--red)"' : '') + '>' + t[2] + '</div>' + (t[0] === 'folder' && stats.urgent ? '<div class="stat__hint" style="color:var(--red)">' + stats.urgent + ' urgent</div>' : '<div class="stat__hint">&nbsp;</div>') + '</a>'; }).join('') + '</div>' +
      '<section class="card"><div class="card__head"><div class="tabs" style="margin:0;border:0">' + [['open', 'Open'], ['mine', 'Assigned to me'], ['taken', 'Taken by me'], ['today', 'Today'], ['all', 'All calls']].map(function (t) { return '<a href="#/calls?filter=' + t[0] + '" class="' + (f === t[0] ? 'is-active' : '') + '">' + t[1] + '</a>'; }).join('') + '</div><form id="call-search"><input class="input" name="q" placeholder="Search caller, phone, message" value="' + esc(q.q || '') + '" style="min-height:38px;min-width:240px"></form></div>' +
      (list.length ? '<div class="table-wrap"><table class="table table--cards"><thead><tr><th>When</th><th>Caller</th><th>About</th><th>For</th><th>Call back by</th><th>Status</th></tr></thead><tbody>' + list.map(function (c) { var late = c.callbackBy && c.callbackBy < nowIso && (c.status === 'open' || c.status === 'in_progress'); return '<tr class="is-click' + (c.priority === 'urgent' ? ' is-urgent' : '') + '" data-call="' + c.id + '"><td data-label="When" class="nowrap small">' + esc(H.ago(c.createdAt)) + '<div class="muted">by ' + esc(c.takenByName.split(' ')[0]) + '</div></td><td data-label="Caller"><b>' + esc(c.callerName) + '</b>' + (c.priority === 'urgent' ? ' <span class="badge badge--bad">Urgent</span>' : '') + '<div class="small muted">' + esc(c.callerPhone || '') + ' · ' + esc(callTypeLabel(c.callerType)) + '</div></td><td data-label="About"><b class="small">' + esc(c.reason) + '</b><div class="small muted clamp2">' + esc(c.message) + '</div></td><td data-label="For">' + (c.assignedToName ? esc(c.assignedToName) : '<span class="muted">—</span>') + '</td><td data-label="Call back by" class="nowrap' + (late ? ' late' : '') + '">' + (c.callbackBy ? esc(H.fmtDate(c.callbackBy, { month: 'short', day: 'numeric' })) + ' ' + esc(H.fmtHM(c.callbackBy.slice(11, 16))) : '—') + (late ? ' <span class="badge badge--bad">Late</span>' : '') + '</td><td data-label="Status">' + H.badge(c.status === 'returned' ? 'approved' : c.status === 'closed' ? 'discharged' : c.status === 'in_progress' ? 'pending' : 'new').replace(/>[^<]+</, '>' + CALL_STATUS[c.status] + '<') + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<div class="empty">' + ico('call') + '<div>No calls here.</div></div>') + '</section>' +
      '<script type="application/json" id="calls-json">' + JSON.stringify(list).replace(/</g, '\\u003c') + '</script>';
  }, mount: async function (root, p, q) {
    var list = JSON.parse($('#calls-json').textContent), staff = await API.get('chat/directory').catch(function () { return []; });
    staff = staff.filter(function (s) { return s.type !== 'field'; }).concat([{ id: state.user.id, name: state.user.name + ' (me)', designation: state.user.designation }]);
    $('#call-search').onsubmit = function (e) { e.preventDefault(); go('#/calls?filter=all&q=' + encodeURIComponent(e.target.q.value)); };
    $('#take-call').onclick = function () { takeCall(staff); };
    on(root, 'click', '[data-call]', function (e, tr) { callDetail(list.find(function (c) { return c.id === +tr.dataset.call; }), staff); });
    if (q.id) { var c = list.find(function (x) { return x.id === +q.id; }); if (c) callDetail(c, staff); else API.get('calls?filter=all').then(function (all) { var c2 = all.find(function (x) { return x.id === +q.id; }); if (c2) callDetail(c2, staff); }); }
  } });
  function staffOptions(staff, sel) { return '<option value="">— Nobody (just log it) —</option>' + staff.map(function (s) { return '<option value="' + s.id + '"' + (s.id === sel ? ' selected' : '') + '>' + esc(s.name) + (s.designation ? ' — ' + esc(s.designation) : '') + '</option>'; }).join(''); }
  function takeCall(staff) {
    var started = Date.now();
    modal('Incoming call', '<form class="modal__body stack" id="call-form"><div class="call-timer"><span class="dot dot--live"></span><b id="call-timer">00:00</b><span class="small muted">on the call</span></div>' +
      '<div class="grid-2"><label class="field"><span>Caller phone</span><input class="input" name="callerPhone" type="tel" id="cf-phone" autocomplete="off" placeholder="(718) 555-0100"></label><label class="field"><span>Caller name</span><input class="input" name="callerName" id="cf-name" autocomplete="off"></label></div><div id="cf-lookup"></div>' +
      '<div class="grid-2"><label class="field"><span>Caller is a…</span><select class="input" name="callerType">' + (window.CHCS_CALLER_TYPES || []).map(function (t) { return '<option value="' + t[0] + '">' + t[1] + '</option>'; }).join('') + '</select></label><label class="field"><span>About</span><select class="input" name="reason">' + (window.CHCS_CALL_REASONS || []).map(function (r) { return '<option>' + r + '</option>'; }).join('') + '</select></label></div>' +
      '<label class="field"><span>Message / notes</span><textarea class="input" name="message" rows="4" placeholder="What did they need? Best time to call back?" required></textarea></label>' +
      '<div class="grid-3"><label class="field"><span>For (assign to)</span><select class="input" name="assignedTo">' + staffOptions(staff) + '</select></label><label class="field"><span>Call back by</span><input class="input" type="datetime-local" name="callbackBy"></label><label class="field"><span>Priority</span><select class="input" name="priority"><option value="normal">Normal</option><option value="urgent">Urgent</option></select></label></div>' +
      '<label class="check"><input type="checkbox" name="resolved"> Resolved on this call (no follow-up needed)</label></form><div class="modal__foot"><button class="btn btn--ghost" data-close>Discard</button><button class="btn" id="call-save">' + ico('check') + 'Save call</button></div>', {
      wide: true, mount: function (w, close) {
        var timer = setInterval(function () { var el = $('#call-timer', w); if (!el) { clearInterval(timer); return; } var s = Math.floor((Date.now() - started) / 1000); el.textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }, 1000);
        var lk; $('#cf-phone', w).oninput = function () { clearTimeout(lk); var v = this.value; lk = setTimeout(async function () { var r = await API.get('calls/lookup?phone=' + encodeURIComponent(v)).catch(function () { return {}; }); var box = $('#cf-lookup', w); if (!box) return; var bits = []; if (r.patient) bits.push('Patient on file: <b>' + esc(r.patient.name) + '</b> (' + esc(r.patient.status) + ')'); if (r.employee) bits.push('Employee: <b>' + esc(r.employee.name) + '</b> ' + esc(r.employee.designation)); if (r.calls) bits.push(r.calls + ' earlier call' + (r.calls > 1 ? 's' : '') + (r.last ? ', last ' + esc(H.ago(r.last.createdAt)) + ' about "' + esc(r.last.reason) + '"' : '')); box.innerHTML = bits.length ? '<div class="alert alert--info">' + ico('user') + '<span>' + bits.join('<br>') + '</span></div>' : ''; var nm = $('#cf-name', w); if (!nm.value && (r.patient || r.employee || r.last)) nm.value = r.employee ? r.employee.name : (r.last ? r.last.callerName : r.patient.name); }, 400); };
        $('#call-save', w).onclick = async function () {
          var d = H.formData($('#call-form', w)); d.duration = Math.round((Date.now() - started) / 1000); if (d.resolved) d.status = 'closed'; delete d.resolved;
          try { await submitting(function () { return API.post('calls', d); }, 'Saving…'); clearInterval(timer); close(); render(); } catch (e) { /* shown */ }
        };
      }
    });
  }
  function callDetail(c, staff) {
    var tel = (c.callerPhone || '').replace(/[^0-9+]/g, '');
    modal(c.callerName, '<div class="modal__body stack"><div class="row">' + (c.priority === 'urgent' ? '<span class="badge badge--bad">Urgent</span>' : '') + '<span class="badge badge--brand">' + esc(CALL_STATUS[c.status]) + '</span><span class="small muted">' + esc(callTypeLabel(c.callerType)) + ' · taken by ' + esc(c.takenByName) + ' · ' + esc(new Date(c.createdAt).toLocaleString()) + (c.duration ? ' · ' + Math.round(c.duration / 60) + ' min' : '') + '</span></div>' +
      (c.callerPhone ? '<div class="row"><a class="btn btn--ok" href="tel:' + esc(tel) + '">' + ico('call') + 'Call ' + esc(c.callerPhone) + '</a></div>' : '') +
      '<div><div class="small muted">' + esc(c.reason) + '</div><div class="doc">' + esc(c.message) + '</div></div>' +
      (c.followUps.length ? '<div><div class="small muted">Follow-ups</div><ul class="list">' + c.followUps.map(function (f) { return '<li style="padding:8px 0">' + H.avatar(f.userName, 'sm') + '<div class="grow"><div class="small"><b>' + esc(f.userName) + '</b> <span class="muted">' + esc(H.ago(f.at)) + '</span></div>' + esc(f.body) + '</div></li>'; }).join('') + '</ul></div>' : '') +
      '<div class="grid-3"><label class="field"><span>Assigned to</span><select class="input" id="cd-assign">' + staffOptions(staff, c.assignedTo) + '</select></label><label class="field"><span>Call back by</span><input class="input" type="datetime-local" id="cd-cb" value="' + esc(c.callbackBy || '') + '"></label><label class="field"><span>Status</span><select class="input" id="cd-status">' + Object.keys(CALL_STATUS).map(function (k) { return '<option value="' + k + '"' + (c.status === k ? ' selected' : '') + '>' + CALL_STATUS[k] + '</option>'; }).join('') + '</select></label></div>' +
      '<label class="field"><span>Add a follow-up note</span><input class="input" id="cd-note" placeholder="e.g. Called back, left voicemail"></label></div><div class="modal__foot">' + recDelBtn('calls', c.id, 'Delete') + '<span class="grow"></span><button class="btn btn--ghost" data-close>Close</button><button class="btn btn--ok" id="cd-returned">' + ico('check') + 'Mark returned</button><button class="btn" id="cd-save">Save</button></div>', {
      wide: true, mount: function (w, close) {
        async function save(extra) { var body = Object.assign({ assignedTo: $('#cd-assign', w).value ? +$('#cd-assign', w).value : null, callbackBy: $('#cd-cb', w).value, status: $('#cd-status', w).value, note: $('#cd-note', w).value }, extra || {}); try { await API.patch('calls/' + c.id, body); close(); toast('Call updated.', 'ok'); go('#/calls?filter=' + (new URLSearchParams(location.hash.split('?')[1] || '').get('filter') || 'open')); render(); } catch (e) { fail(e); } }
        $('#cd-save', w).onclick = function () { save(); };
        $('#cd-returned', w).onclick = function () { save({ status: 'returned', note: $('#cd-note', w).value || 'Call returned.' }); };
      }
    });
  }

  /* ================================================================ forms hub */
  var FORMS = [
    { file: 'forms/duty-sheet.html', title: 'HHA / PCA Duty Sheet', desc: 'The original weekly paper-style duty sheet (7 days). For daily visits use Timesheet, which has a one-day duty sheet.', icon: 'sheet', show: function () { return can('forms') || can('timesheet'); } },
    { file: 'forms/employment-application.html', title: 'Employment Application Packet', desc: 'Application, references, health assessment and competency checklist.', icon: 'brief', show: function () { return can('applications') || isApplicant(); } },
    { file: 'forms/workspace-app.html', title: 'CHCS Workspace App', desc: 'Agency Google Workspace tool (sign in with your @completehcs.com account).', icon: 'ext', show: function () { return state.user.type === 'office' || state.user.type === 'admin'; } }
  ];
  route('forms', { title: 'Forms', perm: 'forms', render: function () {
    var list = FORMS.filter(function (f) { return f.show(); });
    return '<div class="page-head"><div><h1>Forms</h1><p>Agency forms. Each one submits directly to the office when you tap Submit.</p></div></div>' + (CFG.mode === 'demo' ? '<div class="alert alert--warn" style="margin-bottom:16px">' + ico('shield') + '<span>Heads up: even in this demo, these forms are live. Submitting one sends it to the agency\'s real Google Apps Script. Only submit test data your office expects.</span></div>' : '') + '<div class="tiles">' + list.map(function (f) { return '<a class="tile" href="#" data-open-form="' + f.file + '" data-title="' + esc(f.title) + '"><div class="course__icon">' + ico(f.icon) + '</div><b>' + esc(f.title) + '</b><span class="small muted">' + esc(f.desc) + '</span></a>'; }).join('') + '</div>';
  }, mount: function (root) { on(root, 'click', '[data-open-form]', function (e, b) { e.preventDefault(); openForm(b.dataset.openForm, b.dataset.title); }); } });
  function prefillForm(frame) {
    try {
      var doc = frame.contentDocument, fill = { employeeName: state.user.name, phone: state.user.phone || '' };
      Object.keys(fill).forEach(function (id) { var el = doc.getElementById(id); if (el && !el.value && fill[id]) { el.value = fill[id]; el.dispatchEvent(new Event('input', { bubbles: true })); } });
    } catch (e) { /* cross-site form: nothing to fill */ }
  }
  function openForm(file, title) {
    var url = /^https?:/.test(file) ? file : ASSET + file;
    var w = document.createElement('div'); w.className = 'frame-wrap';
    w.innerHTML = '<div class="frame-wrap__bar"><button class="btn btn--ghost btn--sm" id="fw-close">' + ico('left') + 'Back to portal</button><b class="grow">' + esc(title || 'Form') + '</b></div><iframe src="' + esc(url) + '" title="' + esc(title || 'Form') + '" allow="geolocation; camera; microphone"></iframe>';
    document.body.appendChild(w); document.body.style.overflow = 'hidden';
    // Connect forms to the profile: fill the employee's name/phone if the form has those fields and they're empty.
    var fr = $('iframe', w); fr.addEventListener('load', function () { prefillForm(fr); });
    $('#fw-close', w).onclick = function () { w.remove(); document.body.style.overflow = ''; };
  }

  /* ================================================================ office: staff credentials & directory */
  var CRED_KINDS = ['Nursing license (RN / LPN)', 'HHA / PCA certificate', 'CPR / BLS', 'Annual health assessment', 'PPD / TB test', 'Flu vaccine (or declination)', 'Driver\'s license', 'Auto insurance', 'I-9 work authorization', 'Background check (CHRC)', 'Annual performance evaluation', 'Other'];
  function credBadge(c) {
    if (!c.expires) return '<span class="badge badge--muted">No expiry</span>';
    var d = c.daysLeft;
    if (d < 0) return '<span class="badge badge--bad">Expired ' + (-d) + ' day' + (d === -1 ? '' : 's') + ' ago</span>';
    if (d === 0) return '<span class="badge badge--bad">Expires today</span>';
    if (d <= 30) return '<span class="badge badge--warn">' + d + ' day' + (d === 1 ? '' : 's') + ' left</span>';
    if (d <= 60) return '<span class="badge badge--brand">' + d + ' days left</span>';
    return '<span class="badge badge--ok">Current</span>';
  }
  function credTable(list, manage) {
    if (!list.length) return '<div class="empty">' + ico('shield') + '<div>Nothing here.</div></div>';
    return '<div class="table-wrap"><table class="table table--cards"><thead><tr>' + (manage ? '<th>Employee</th>' : '') + '<th>Credential</th><th>Number</th><th>Expires</th><th>Status</th>' + (manage ? '<th></th>' : '') + '</tr></thead><tbody>' + list.map(function (c) {
      return '<tr>' + (manage ? '<td data-label="Employee"><b>' + esc(c.userName) + '</b><div class="small muted">' + esc(c.designation) + '</div></td>' : '') + '<td data-label="Credential">' + esc(c.kind) + (c.notes ? '<div class="small muted">' + esc(c.notes) + '</div>' : '') + '</td><td data-label="Number">' + esc(c.number || '—') + '</td><td data-label="Expires" class="nowrap">' + (c.expires ? esc(H.fmtDate(c.expires)) : '—') + '</td><td data-label="Status">' + credBadge(c) + '</td>' +
        (manage ? '<td class="nowrap"><button class="btn btn--ghost btn--sm" data-cred="' + c.id + '">' + ico('note') + 'Edit</button> <button class="btn btn--ghost btn--sm btn--danger" data-cred-del="' + c.id + '" aria-label="Delete">' + ico('trash') + '</button></td>' : '') + '</tr>';
    }).join('') + '</tbody></table></div>';
  }
  function credModal(c, people) {
    c = c || {}; var known = CRED_KINDS.indexOf(c.kind) !== -1, other = c.kind && !known;
    modal(c.id ? 'Edit credential' : 'Add a credential', '<form class="modal__body stack" id="cr-form">' +
      (c.id ? '<p><b>' + esc(c.userName) + '</b> <span class="muted small">' + esc(c.designation || '') + '</span></p>' : '<label class="field"><span>Employee</span><select class="input" name="userId" required><option value="">Choose…</option>' + people.map(function (u) { return '<option value="' + u.id + '">' + esc(u.name) + (u.designation ? ' · ' + esc(u.designation) : '') + '</option>'; }).join('') + '</select></label>') +
      '<label class="field"><span>Credential</span><select class="input" id="cr-kind">' + CRED_KINDS.map(function (k) { return '<option' + ((known && c.kind === k) || (other && k === 'Other') ? ' selected' : '') + '>' + esc(k) + '</option>'; }).join('') + '</select></label>' +
      '<label class="field" id="cr-other-wrap"' + (other ? '' : ' hidden') + '><span>Name of the credential</span><input class="input" id="cr-other" value="' + esc(other ? c.kind : '') + '"></label>' +
      '<label class="field"><span>Number <span class="muted">(optional)</span></span><input class="input" name="number" value="' + esc(c.number || '') + '"></label>' +
      '<div class="grid-2"><label class="field"><span>Issued</span><input class="input" type="date" name="issued" value="' + esc(c.issued || '') + '"></label><label class="field"><span>Expires</span><input class="input" type="date" name="expires" value="' + esc(c.expires || '') + '"></label></div>' +
      '<label class="field"><span>Notes</span><input class="input" name="notes" maxlength="500" value="' + esc(c.notes || '') + '"></label>' +
      '<p class="small muted">The employee and the people who manage credentials are reminded 30, 14, 7 and 1 day before it expires.</p></form><div class="modal__foot"><button class="btn btn--ghost" data-close>Cancel</button><button class="btn" id="cr-save">Save</button></div>', {
      mount: function (w, close) {
        var kind = $('#cr-kind', w); kind.onchange = function () { $('#cr-other-wrap', w).hidden = kind.value !== 'Other'; };
        $('#cr-save', w).onclick = async function () {
          var d = H.formData($('#cr-form', w)); d.kind = kind.value === 'Other' ? ($('#cr-other', w).value.trim() || 'Other') : kind.value;
          if (!c.id && !d.userId) { toast('Choose the employee.'); return; }
          try { await (c.id ? API.patch('credentials/' + c.id, d) : API.post('credentials', d)); close(); toast('Saved.', 'ok'); refreshCounts(); render(); } catch (e) { fail(e); }
        };
      }
    });
  }
  route('credentials', { title: 'Staff credentials', perm: 'credentials', render: async function (p, q) {
    var all = await API.get('credentials?scope=all'), tab = q.tab || 'attention', term = (q.q || '').toLowerCase();
    state.credList = all;
    var exp = all.filter(function (c) { return c.expires && c.daysLeft < 0; }), d30 = all.filter(function (c) { return c.expires && c.daysLeft >= 0 && c.daysLeft <= 30; }), d60 = all.filter(function (c) { return c.expires && c.daysLeft > 30 && c.daysLeft <= 60; });
    var shown = (tab === 'attention' ? all.filter(function (c) { return c.expires && c.daysLeft <= 60; }) : all).filter(function (c) { return !term || (c.userName + ' ' + c.kind + ' ' + c.designation).toLowerCase().indexOf(term) !== -1; });
    return '<div class="page-head"><div><h1>Staff credentials</h1><p>Licenses, certificates, health assessments and other documents with expiry dates. Reminders go out before anything expires.</p></div><button class="btn" id="cr-add">' + ico('plus') + 'Add credential</button></div>' +
      '<div class="stats"><div class="stat"><div class="stat__label">' + ico('x') + 'Expired</div><div class="stat__value"' + (exp.length ? ' style="color:var(--red)"' : '') + '>' + exp.length + '</div></div><div class="stat"><div class="stat__label">' + ico('clock') + 'Within 30 days</div><div class="stat__value">' + d30.length + '</div></div><div class="stat"><div class="stat__label">' + ico('cal') + '31–60 days</div><div class="stat__value">' + d60.length + '</div></div><div class="stat"><div class="stat__label">' + ico('shield') + 'On file</div><div class="stat__value">' + all.length + '</div></div></div>' +
      '<section class="card"><div class="card__head"><div class="tabs" style="margin:0;border:0"><a href="#/credentials" class="' + (tab === 'attention' ? 'is-active' : '') + '">Needs attention (' + (exp.length + d30.length + d60.length) + ')</a><a href="#/credentials?tab=all" class="' + (tab === 'all' ? 'is-active' : '') + '">All (' + all.length + ')</a></div><form id="cr-search" class="grow" style="max-width:280px"><input class="input" name="q" placeholder="Search name or credential" value="' + esc(q.q || '') + '" style="min-height:36px"></form></div>' + credTable(shown, true) + '</section>';
  }, mount: function (root, p, q) {
    var people = null;
    async function getPeople() { if (!people) people = (await API.get('directory')); return people; }
    $('#cr-add', root).onclick = async function () { try { credModal(null, await getPeople()); } catch (e) { fail(e); } };
    $('#cr-search', root).onsubmit = function (e) { e.preventDefault(); location.hash = '#/credentials?tab=' + (q.tab || 'attention') + '&q=' + encodeURIComponent(e.target.q.value); };
    on(root, 'click', '[data-cred]', function (e, b) { credModal((state.credList || []).find(function (x) { return x.id === +b.dataset.cred; }), []); });
    on(root, 'click', '[data-cred-del]', async function (e, b) { if (!(await confirmBox('Delete this credential?', 'It is removed from the list and no more reminders are sent for it.', 'Delete', true))) return; try { await API.del('credentials/' + b.dataset.credDel); toast('Deleted.', 'ok'); refreshCounts(); render(); } catch (err) { fail(err); } });
  } });

  route('directory', { title: 'Staff directory', render: async function (p, q) {
    var list = await API.get('directory'), term = (q.q || '').toLowerCase();
    var shown = list.filter(function (u) { return !term || (u.name + ' ' + u.designation + ' ' + u.email + ' ' + u.phone).toLowerCase().indexOf(term) !== -1; });
    return '<div class="page-head"><div><h1>Staff directory</h1><p>' + (state.user.type === 'field' ? 'Everyone in the office.' : 'Everyone at the agency.') + ' Tap to call, email or message.</p></div></div>' +
      '<section class="card"><div class="card__head"><form id="dir-search" class="grow"><input class="input" name="q" placeholder="Search name, role, phone or email" value="' + esc(q.q || '') + '"></form><span class="small muted">' + shown.length + ' people</span></div>' +
      (shown.length ? '<ul class="list dir">' + shown.map(function (u) {
        var tel = (u.phone || '').replace(/[^0-9+]/g, '');
        return '<li>' + H.avatar(u.name) + '<div class="grow"><b>' + esc(u.name) + '</b><div class="small muted">' + esc(u.designation || typeLabel(u)) + (u.phone ? ' · ' + esc(u.phone) : '') + '</div></div><div class="row" style="gap:6px;flex-wrap:nowrap">' +
          (tel ? '<a class="btn btn--ghost btn--icon btn--sm" href="tel:' + esc(tel) + '" aria-label="Call ' + esc(u.name) + '">' + ico('call') + '</a>' : '') + '<a class="btn btn--ghost btn--icon btn--sm" href="mailto:' + esc(u.email) + '" aria-label="Email ' + esc(u.name) + '">' + ico('mail') + '</a>' +
          (can('chat') && u.id !== state.user.id ? '<button class="btn btn--icon btn--sm" data-dm="' + u.id + '" aria-label="Message ' + esc(u.name) + '">' + ico('chat') + '</button>' : '') + '</div></li>';
      }).join('') + '</ul>' : '<div class="empty">' + ico('users') + '<div>No one matches.</div></div>') + '</section>';
  }, mount: function (root) {
    $('#dir-search', root).onsubmit = function (e) { e.preventDefault(); location.hash = '#/directory?q=' + encodeURIComponent(e.target.q.value); };
    on(root, 'click', '[data-dm]', async function (e, b) { try { var r = await API.post('chat/conversations', { userIds: [+b.dataset.dm] }); location.hash = '#/chat/' + r.id; } catch (err) { fail(err); } });
  } });

  /* ================================================================ Visit Note bridge + Submitted Notes */
  // Bridge used by the assessment form (same site): submissions, templates and the patient's last note.
  window.CHCSPortal.notes = {
    submit: async function (d) {
      for (var k = 0; d.files && k < d.files.length; k++) { var f = d.files[k]; if (f.data) { f.upload = await API.upload(f.data); delete f.data; } }
      if (!d.assignmentId && state.noteAsgId) d.assignmentId = state.noteAsgId;   // a note the office assigned
      var r = await API.post('notes', d); state.noteAsgId = 0; refreshCounts(); return r;
    },
    update: async function (id, d) {
      for (var k = 0; d.files && k < d.files.length; k++) { var f = d.files[k]; if (f.data) { f.upload = await API.upload(f.data); delete f.data; } }
      var r = await API.post('notes/' + id + '/edit', d); refreshCounts(); return r;
    },
    templates: function (key) { return API.get('notes/templates?type=' + encodeURIComponent(key || '')); },
    saveTemplate: function (t) { return API.post('notes/templates', t); },
    deleteTemplate: function (id) { return API.del('notes/templates/' + id); },
    last: function (patient, key) { return API.get('notes/last?patient=' + encodeURIComponent(patient) + '&type=' + encodeURIComponent(key || '')); }
  };

  var NOTE_STATUS = { submitted: ['To review', 'badge--warn'], reviewed: ['Reviewed', 'badge--ok'], returned: ['Sent back', 'badge--bad'] };
  /* Reviewers can edit any note; the nurse can edit their own note until it is reviewed. Only notes made in the step-by-step screens. */
  function canTemplateNote(n) { return !!(n.editable && n.noteKey && isNative(n.noteKey) && (can('assessment') || can('notes_assign')) && (can('notes_review') || can('notes_assign') || (state.user && n.userId === state.user.id))); }
  function tplFromNoteHref(n) { return '#/assessment?type=' + encodeURIComponent(n.noteKey) + '&mode=template&fromNote=' + n.id; }
  function canEditNote(n) { return !!(n.editable && n.noteKey && isNative(n.noteKey) && (can('notes_review') || (state.user && n.userId === state.user.id && n.status !== 'reviewed' && can('assessment')))); }
  function noteRows(list, reviewer) {
    if (!list.length) return '<div class="empty">' + ico('sheet') + '<div>No notes here.</div></div>';
    return '<div class="table-wrap"><table class="table table--cards"><thead><tr><th>Visit</th><th>Patient</th><th>Note</th>' + (reviewer ? '<th>Nurse</th>' : '') + '<th>Submitted</th><th>Status</th><th></th></tr></thead><tbody>' + list.map(function (n) {
      var st = NOTE_STATUS[n.status] || [n.status, 'badge--muted'];
      var tEdit = can('notes_review') || (state.user && n.userId === state.user.id && n.status !== 'reviewed');
      return '<tr><td data-label="Visit" class="nowrap"><b>' + esc(H.fmtDate(n.visitDate, { month: 'short', day: 'numeric', year: 'numeric' })) + '</b>' +
        '<div class="small' + (n.startTime ? '' : ' muted') + '">' + (n.startTime ? esc(H.fmtHM(n.startTime)) + ' – ' + esc(H.fmtHM(n.endTime)) + ' <span class="muted">· ' + (n.minutes / 60).toFixed(2) + ' h</span>' : 'No visit time') +
        (tEdit ? ' <button type="button" class="linklike" data-note-time="' + n.id + '" aria-label="Change the visit time">' + ico('pen') + '</button>' : '') + '</div></td><td data-label="Patient"><b>' + esc(n.patientName) + '</b>' + (n.mrn ? '<div class="small muted">MRN ' + esc(n.mrn) + '</div>' : '') + '</td><td data-label="Note">' + esc(n.noteTypeLabel) + '<div class="small muted">' + (n.pages || 1) + ' page' + ((n.pages || 1) === 1 ? '' : 's') + '</div></td>' +
        (reviewer ? '<td data-label="Nurse">' + esc(n.userName) + '<div class="small muted">' + esc(n.designation) + '</div></td>' : '') +
        '<td data-label="Submitted" class="nowrap">' + esc(H.ago(n.createdAt)) + (n.late ? ' <span class="badge badge--bad" title="Submitted more than 24 hours after the visit">Late</span>' : '') + '</td>' +
        '<td data-label="Status"><span class="badge ' + st[1] + '">' + st[0] + '</span>' + (n.editedByName ? ' <span class="badge badge--muted" title="Edited ' + esc(H.ago(n.editedAt)) + '">Edited</span>' : '') + (n.reviewedByName ? '<div class="small muted">' + esc(n.reviewedByName) + '</div>' : '') + (n.reviewComment ? '<div class="small" style="max-width:260px">' + esc(n.reviewComment) + '</div>' : '') + '</td>' +
        '<td class="nowrap"><button class="btn btn--ghost btn--sm" data-notepdf="' + n.id + '">' + ico('dl') + 'PDF</button>' + (canTemplateNote(n) ? ' <a class="btn btn--ghost btn--sm" href="' + tplFromNoteHref(n) + '" title="Save as template" aria-label="Save as template">' + ico('copy') + '<span class="hide-sm">Template</span></a>' : '') + (canEditNote(n) ? ' <a class="btn btn--ghost btn--sm" href="#/assessment?type=' + encodeURIComponent(n.noteKey) + '&edit=' + n.id + '">' + ico('pen') + 'Edit</a>' : '') + (reviewer ? ' <button class="btn btn--sm' + (n.status === 'submitted' || (n.status === 'returned' && state.user.type === 'admin') ? '' : ' btn--ghost') + '" data-note-review="' + n.id + '">' + (n.status === 'submitted' || (n.status === 'returned' && state.user.type === 'admin') ? 'Review' : 'Open') + '</button>' : '') + (can('delete_records') ? ' <button class="btn btn--ghost btn--sm btn--danger" data-note-del="' + n.id + '" aria-label="Delete note">' + ico('trash') + '</button>' : '') + '</td></tr>';
    }).join('') + '</tbody></table></div>';
  }
  /* ================================================================ Visit Note: notes, templates, assignments, uploaded PDF forms */
  var NOTE_FORMS = [
    ['optum', 'Optum Visit Note', 'form', 'Infusion administration monitoring flow sheet. Filled in step by step on the phone, printed on the Optum form.', ['Visit & vitals', 'Systems review', 'IV access & labs', 'Medications', 'Vitals monitoring', 'Signatures'], 'c-orange'],
    ['soc', 'Start of Care', 'user', 'The full start-of-care visit: initial assessment, systems review, nutrition, fall and pressure ulcer screens with automatic scores, home safety, medications, teaching, Kardex, plan of care, care plan and consents. Patient details are entered once.', ['Assessment', 'Systems', 'Screens', 'Safety', 'Medications', 'Plan of care', 'Consents'], 'c-teal'],
    ['reassess', 'Reassessment', 'list', 'The start-of-care assessment for later visits (recertification, resumption of care, change in condition), without the consents. Any question can be marked Not assessed.', ['Reason', 'Assessment', 'Systems', 'Screens', 'Medications', 'Plan of care'], 'c-indigo'],
    ['child', 'Child Visit Note', 'heart', 'Specialized pediatric nursing shift note and time record: shift hours, status and safety checks, respiratory and trach care, ventilation, feeding, systems review, progress notes by time block, nurse and client signatures.', ['Time record', 'Trach & vent', 'Feeding', 'Systems', 'Progress notes', 'Signatures'], 'c-teal'],
    ['infusion', 'Infusion', 'drop', 'Infusion administration monitoring flow sheet on Complete Home Care Services\' own form: vitals, IV access, medications and monitoring.', ['Visit & vitals', 'Systems review', 'IV access & labs', 'Medications', 'Vitals monitoring', 'Signatures'], 'c-blue'],
    ['nurse_visit', 'Nurse Visit', 'nurse', 'Skilled nursing visit with the full skilled nursing note.', ['Core assessment', 'Systems review', 'Skilled nursing note'], 'c-indigo'],
    ['wound_care', 'Wound Care', 'band', 'Wound map, measurements, drainage and wound assessment.', ['Core assessment', 'Systems review', 'Wound map', 'Wound assessment'], 'c-rose'],
    ['respiratory', 'Respiratory', 'lungs', 'Oxygen, breath sounds, respiratory equipment and teaching.', ['Core assessment', 'Systems review', 'Respiratory addendum'], 'c-teal']
  ];
  var NOTE_OTHER = [['recert', 'Recertification'], ['homebound', 'Homebound']];
  var HTML_NOTES = ['infusion', 'nurse_visit', 'wound_care', 'respiratory', 'soc', 'reassess', 'child', 'recert', 'homebound'];   // all open in the step-by-step screens
  function isNative(k) { return k === 'optum' || /^(pdf|form):\d+$/.test(k || '') || HTML_NOTES.indexOf(k) !== -1; }
  function noteLabel(k) {
    var f = NOTE_FORMS.find(function (x) { return x[0] === k; }) || NOTE_OTHER.find(function (x) { return x[0] === k; }); if (f) return f[1];
    var bf = ((state.builder && state.builder.forms) || []).find(function (x) { return x.key === k; }); if (bf) return bf.name;
    var u = (state.noteForms || []).find(function (x) { return x.key === k; }); return u ? u.name : 'Visit Note';
  }
  function allNoteChoices() { return NOTE_FORMS.map(function (f) { return [f[0], f[1]]; }).concat(NOTE_OTHER, ((state.builder && state.builder.forms) || []).filter(function (f) { return f.active; }).map(function (f) { return [f.key, f.name]; }), (state.noteForms || []).map(function (f) { return [f.key, f.name + ' (PDF form)']; })); }
  function noteIcon(k) { var f = NOTE_FORMS.find(function (x) { return x[0] === k; }); return f ? f[2] : 'form'; }
  // The Visit Note engine (visitnote.js) is loaded the first time it is needed.
  /* Form Builder data: forms made by the office, edited built-in notes, who may write / see each note type */
  async function loadBuilder(fresh) {
    if (!fresh && state.builder && Date.now() - state.builder._at < 60000) return state.builder;
    var b = await API.get('forms/builder').catch(function () { return { forms: [], overrides: {}, access: {}, editable: [] }; });
    b._at = Date.now(); state.builder = b; return b;
  }
  function formSchema(f) { return { key: f.key, title: f.name, report: true, pdfTitle: f.name, pdfSub: f.desc || 'Complete Home Care Services', meta: { patient: 'pt_name', date: 'visit_date', start: 'visit_start', end: 'visit_end' }, steps: JSON.parse(JSON.stringify(f.steps || [])) }; }
  function canWriteNote(key) {
    if (state.user.type === 'admin') return true;
    var a = state.builder && state.builder.access && state.builder.access[key], l = a && a.write || [];
    return !l.length || l.indexOf(state.user.designation || '') !== -1;
  }
  async function vnEngine() {
    await loadScript(ASSET + 'js/visitnote.js?v=' + encodeURIComponent(CFG.version || '2.0.0'));
    var bd = await loadBuilder(), VN0 = window.CHCSVisitNote;
    VN0.overrides = bd.overrides || {}; VN0.custom = {}; (bd.forms || []).forEach(function (f) { VN0.custom[f.key] = formSchema(f); });
    return window.CHCSVisitNote.init({ esc: esc, ico: ico, toast: toast, fail: fail, modal: modal, confirmBox: confirmBox, busy: busy, busyDone: busyDone, sigPad: sigPad, timeField: timeField, bindTimeFields: bindTimeFields, API: API, H: H, loadScript: loadScript, ASSET: ASSET, saveBlob: saveBlob, b64ToBytes: b64ToBytes, bytesToB64: bytesToB64, version: CFG.version || '' });
  }
  async function noteSchema(key) {
    var VN = await vnEngine();
    var known = await VN.getSchema(key); if (known) return known;
    var f = (state.noteForms || []).find(function (x) { return x.key === key; });
    if (!f) { state.noteForms = await API.get('notes/forms'); f = state.noteForms.find(function (x) { return x.key === key; }); }
    if (!f) throw new Error('This PDF form was removed. Ask the office for the current one.');
    return Object.assign({ key: key, title: f.name, pdfTitle: f.name }, f.schema || { steps: [] }, { meta: (f.schema && f.schema.meta) || {} });
  }
  var ASG_STATUS = { assigned: ['To do', 'badge--warn'], done: ['Done', 'badge--ok'] };

  route('assessment', { title: 'Visit Note', perm: ['assessment', 'notes_assign'], render: async function (p, q) {
    var key = q.type || '';
    var res = await Promise.all([API.get('notes/templates').catch(function () { return []; }), API.get('notes/forms').catch(function () { return []; }), loadBuilder()]);
    var tpls = res[0]; state.noteTpls = tpls; state.noteForms = res[1];
    var byKey = function (k) { return tpls.filter(function (t) { return t.noteKey === k; }); };
    if (key && isNative(key) && !q.classic) return '<div id="vn-host" class="vn-host"><div class="loading"><div class="spinner"></div><span>Opening the ' + esc(noteLabel(key)) + '…</span></div></div>';
    if (key) return legacyNoteView(key, byKey(key));
    var tab = q.view === 'templates' || !can('assessment') ? 'templates' : 'notes';
    var asgMine = can('assessment') ? await API.get('notes/assignments').catch(function () { return []; }) : [];
    var open = asgMine.filter(function (a) { return a.status === 'assigned'; });
    var head = '<div class="page-head"><div><h1>Visit Note</h1><p>' + (tab === 'notes' ? 'Choose the note for this visit. Templates fill in the note for you; the signed PDF goes to <a href="#/notes">Submitted Notes</a>.' : 'Saved answers that fill in a note for you. ' + (can('notes_assign') ? 'Assign a note or template to a nurse, or upload a PDF form.' : 'Use one to start a note.')) + '</p></div><a class="btn btn--ghost" href="#/notes">' + ico('sheet') + 'Submitted Notes</a></div>' +
      '<div class="vn-tabs" role="tablist">' + (can('assessment') ? '<a role="tab" href="#/assessment" class="' + (tab === 'notes' ? 'is-on' : '') + '" aria-selected="' + (tab === 'notes') + '">' + ico('note') + 'Visit Note' + (open.length ? '<span class="vn-tabs__n">' + open.length + '</span>' : '') + '</a>' : '') +
      '<a role="tab" href="#/assessment?view=templates" class="' + (tab === 'templates' ? 'is-on' : '') + '" aria-selected="' + (tab === 'templates') + '">' + ico('copy') + 'Template' + (tpls.length ? '<span class="vn-tabs__n vn-tabs__n--muted">' + tpls.length + '</span>' : '') + '</a></div>';
    if (tab === 'templates') return head + await templatesTab(tpls);
    var mine = await API.get('notes').catch(function () { return []; }), drafts = await API.get('notes/drafts').catch(function () { return []; });
    var recent = mine.slice(0, 6), sentBack = mine.filter(function (n) { return n.status === 'returned'; }).length;
    var cards = NOTE_FORMS.concat((state.builder.forms || []).filter(function (f) { return f.active; }).map(function (f) { var n = 0; (f.steps || []).forEach(function (st) { n += (st.items || []).length; }); return [f.key, f.name, 'form', f.desc || 'Made in the Form Builder (' + f.steps.length + ' steps).', (f.steps || []).map(function (st) { return st.title; }).slice(0, 6), 'c-teal']; }),
      state.noteForms.map(function (f) { return [f.key, f.name, 'form', f.desc || 'PDF form uploaded by the office (' + f.pages + ' page' + (f.pages === 1 ? '' : 's') + '). Prints on the original form.', [], 'c-slate']; })).filter(function (f) { return canWriteNote(f[0]); });
    return head +
      (open.length ? '<section class="card vn-assigned"><div class="card__head"><h2>' + ico('inbox') + 'Assigned to you</h2><span class="badge badge--warn">' + open.length + ' to do</span></div><ul class="list">' + open.map(function (a) {
        return '<li><div class="course__icon">' + ico(noteIcon(a.noteKey)) + '</div><div class="grow"><b>' + esc(a.noteLabel) + (a.patientName ? ' · ' + esc(a.patientName) : '') + '</b><div class="small muted">Visit ' + esc(H.fmtDate(a.visitDate, { weekday: 'short', month: 'short', day: 'numeric' })) + (a.dueDate ? ' · due ' + esc(H.fmtDate(a.dueDate, { month: 'short', day: 'numeric' })) : '') + ' · from ' + esc(a.assignedByName) + (a.templateName ? ' · template "' + esc(a.templateName) + '"' : '') + '</div>' + (a.instructions ? '<div class="small">' + esc(a.instructions) + '</div>' : '') + '</div>' +
          '<a class="btn btn--sm" href="#/assessment?type=' + encodeURIComponent(a.noteKey) + '&asg=' + a.id + '">' + ico('right') + 'Start</a></li>';
      }).join('') + '</ul></section>' : '') +
      (drafts.length ? '<section class="card vn-assigned"><div class="card__head"><h2>' + ico('pen') + 'In progress</h2><span class="small muted">Saved as you filled them in</span></div><ul class="list">' + drafts.map(function (d) {
        return '<li><div class="course__icon">' + ico(noteIcon(d.noteKey)) + '</div><div class="grow"><b>' + esc(d.noteLabel) + (d.patientName ? ' · ' + esc(d.patientName) : '') + '</b><div class="small muted">Saved ' + esc(H.ago(d.updatedAt)) + '</div></div>' +
          '<a class="btn btn--sm" href="#/assessment?type=' + encodeURIComponent(d.noteKey) + '&draft=' + d.id + (d.assignmentId ? '&asg=' + d.assignmentId : '') + '">' + ico('right') + 'Continue</a> <button class="btn btn--ghost btn--sm btn--danger" data-draft-del="' + d.id + '" aria-label="Discard">' + ico('trash') + '</button></li>';
      }).join('') + '</ul></section>' : '') +
      (sentBack ? '<div class="alert alert--warn" style="margin-bottom:16px">' + ico('shield') + ' ' + sentBack + ' of your notes ' + (sentBack === 1 ? 'was' : 'were') + ' sent back for correction. <a href="#/notes?tab=mine">See the comments</a>.</div>' : '') +
      '<div class="note-cards">' + cards.map(function (f) {
        var t = byKey(f[0]);
        return '<section class="note-card ' + f[5] + '"><div class="note-card__top"><div class="note-card__icon">' + ico(f[2]) + '</div><div class="grow"><h2>' + esc(f[1]) + (f[0] === 'optum' ? ' <span class="badge badge--info">New</span>' : '') + '</h2><p>' + esc(f[3]) + '</p></div></div>' +
          (f[4].length ? '<div class="note-card__pages">' + f[4].map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</div>' : '') +
          '<div class="note-card__foot"><a class="btn" href="#/assessment?type=' + encodeURIComponent(f[0]) + '">' + ico('plus') + 'Start note</a>' +
          (t.length ? '<label class="note-card__tpl"><span class="sr-only">Use a template</span><select class="input" data-tpl-go="' + esc(f[0]) + '"><option value="">📋 Templates (' + t.length + ')</option>' + t.map(function (x) { return '<option value="' + x.id + '">' + esc(x.name) + (x.shared && !x.mine ? ' · shared' : '') + '</option>'; }).join('') + '</select></label>' : '<a class="small" href="#/assessment?view=templates&new=' + encodeURIComponent(f[0]) + '">Make a template</a>') + '</div></section>';
      }).join('') + '</div>' +
      '<div class="note-other"><span class="small muted">Other visit types</span>' + NOTE_OTHER.map(function (o) { var t = byKey(o[0]).length; return '<a class="chip" href="#/assessment?type=' + o[0] + '">' + esc(o[1]) + (t ? ' · ' + t + ' template' + (t === 1 ? '' : 's') : '') + '</a>'; }).join('') + '</div>' +
      '<section class="card" style="margin-top:20px"><div class="card__head"><h2>Your recent notes</h2><a class="small" href="#/notes?tab=mine">All my notes</a></div>' + (recent.length ? '<ul class="list">' + recent.map(function (n) {
        var st = (NOTE_STATUS[n.status] || [n.status, 'badge--muted']);
        return '<li><div class="course__icon">' + ico(noteIcon(n.noteKey)) + '</div><div class="grow"><b>' + esc(n.patientName) + '</b> <span class="small muted">' + esc(n.noteTypeLabel) + ' · ' + esc(H.fmtDate(n.visitDate, { month: 'short', day: 'numeric' })) + '</span><div><span class="badge ' + st[1] + '">' + st[0] + '</span>' + (n.reviewComment ? ' <span class="small muted">' + esc(n.reviewComment) + '</span>' : '') + '</div></div><div class="row" style="gap:6px;flex-wrap:nowrap"><button class="btn btn--ghost btn--sm" data-notepdf="' + n.id + '">' + ico('dl') + '<span class="hide-sm">PDF</span></button>' + (n.noteKey ? '<a class="btn btn--sm" href="#/assessment?type=' + encodeURIComponent(n.noteKey) + '&patient=' + encodeURIComponent(n.patientName) + '&from=last">' + ico('right') + 'Follow-up</a>' : '') + '</div></li>';
      }).join('') + '</ul>' : '<div class="empty small">' + ico('note') + '<div>Your submitted notes will show here, with a one-tap follow-up that starts from the last note.</div></div>') + '</section>';
  }, mount: function (root, p, q) {
    on(root, 'click', '[data-draft-del]', async function (e, b) { if (!(await confirmBox('Discard this note in progress?', 'What was filled in is removed. This can\'t be undone.', 'Discard', true))) return; try { await API.del('notes/drafts/' + b.dataset.draftDel); toast('Discarded.', 'ok'); render(); } catch (err) { fail(err); } });
    on(root, 'change', '[data-tpl-go]', function (e, s) { if (s.value) location.hash = '#/assessment?type=' + encodeURIComponent(s.dataset.tplGo) + '&tpl=' + s.value; });
    if (q.type && isNative(q.type) && !q.classic) return mountNative(root, q);
    if (q.type) return mountLegacy(root, q);
    mountTemplatesTab(root, q);
  } });

  /* ---- a native note (Optum, uploaded PDF forms): the engine draws it inside the page */
  function askTemplateName(def, note) {
    return new Promise(function (res) {
      var done = false;
      modal('Name the template', '<form class="modal__body stack" id="tn-form">' + (note ? '<p class="small muted">' + esc(note) + '</p>' : '') +
        '<label class="field"><span>Template name</span><input class="input" name="name" value="' + esc(def || '') + '" maxlength="80" required autofocus></label>' +
        '<label class="check"><input type="checkbox" name="shared"> Share with every nurse <span class="muted small">(you can pick specific nurses later in the Template list)</span></label>' +
        '<p class="small muted">The template is saved now, and what you fill in is saved as you go.</p></form><div class="modal__foot"><button class="btn btn--ghost" data-close>Cancel</button><button class="btn" id="tn-ok">' + ico('check') + 'Save and continue</button></div>', {
        mount: function (w, close) {
          var f = $('#tn-form', w); setTimeout(function () { f.name.focus(); f.name.select(); }, 50);
          function ok(e) { if (e) e.preventDefault(); var n = f.name.value.trim(); if (!n) { toast('Give the template a name.'); return; } done = true; close(); res({ name: n, shared: f.shared.checked }); }
          f.onsubmit = ok; $('#tn-ok', w).onclick = ok;
          new MutationObserver(function (m, ob) { if (!document.body.contains(w)) { ob.disconnect(); if (!done) res(null); } }).observe(document.body, { childList: true });
        }
      });
    });
  }
  async function mountNative(root, q) {
    var host = $('#vn-host', root), key = q.type, tpl = null, asg = null, start = null, autoId = 0;
    try {
      // a new template is named and saved first; what is filled in is then saved as it is entered
      if (q.mode === 'template' && !q.tpl) {
        var seed = {}, sugg = noteLabel(key) + ' template';
        if (q.fromNote) {
          var src = await API.get('notes/' + q.fromNote + '/data?for=template');
          Object.keys(src.data || {}).forEach(function (f) { if (f.charAt(0) !== '_' || f === '_marks') seed[f] = src.data[f]; });
          sugg = noteLabel(key) + (src.patientName ? ' - ' + src.patientName : '');
        }
        var nm = await askTemplateName(sugg, q.fromNote ? 'The answers from this note are copied into the new template.' : '');
        if (!nm) { location.hash = q.fromNote ? '#/notes' : '#/assessment?view=templates'; return; }
        var made = await API.post('notes/templates', { noteKey: key, name: nm.name, shared: nm.shared, data: seed, allowEmpty: true });
        state.noteTpls = (state.noteTpls || []).concat([made]);
        if (q.fromNote) toast('Template "' + made.name + '" saved with the note\'s answers. Remove anything that should not be in it; changes are saved as you go.', 'ok');
        location.replace('#/assessment?type=' + encodeURIComponent(key) + '&mode=template&tpl=' + made.id); return;
      }
      var VN = await vnEngine(), html = VN.htmlKeys.indexOf(key) !== -1, hn = null;
      if (q.edit && key === 'nurse_visit') {   // a Nurse Visit note made with the old form opens in the old form
        var pe = await API.get('notes/' + q.edit + '/data').catch(function () { return null; });
        if (pe && pe.data && !('pt_name' in pe.data)) html = true;
      }
      // the assessment notes: their form is opened hidden and makes the PDF, so it looks exactly as before
      var here = location.hash;
      if (html) { hn = await VN.htmlNote(key, prefillForm); if (location.hash !== here) { hn.backend.close(); return; } window.addEventListener('hashchange', function once() { hn.backend.close(); window.removeEventListener('hashchange', once); }); }
      var schema = html ? hn.schema : await noteSchema(key), fromTpl = false;
      var editing = null;
      if (q.edit) {
        editing = await API.get('notes/' + q.edit + '/data'); start = editing.data;
        // notes saved before signatures were kept with the answers: take them back out of the signed PDF
        if (start && !(start._sigs && Object.keys(start._sigs).length)) {
          var got = {};
          try { var f0 = await API.get('notes/' + q.edit + '/file'); got = await VN.recoverSigs(key, schema, b64ToBytes(f0.data)); } catch (e) { got = {}; }
          if (Object.keys(got).length) start = Object.assign({}, start, { _sigs: got });
          else toast('This note was saved before signatures were kept with notes, so it needs to be signed once more. After that, edits keep the signatures.', 'bad');
        }
      }
      if (q.asg) { asg = (await API.get('notes/assignments')).find(function (a) { return String(a.id) === String(q.asg); }) || null; if (asg && asg.status !== 'assigned') { toast('This assignment is already done.', 'ok'); asg = null; } }
      var tid = q.tpl || (asg && asg.templateId);
      if (tid) tpl = await API.get('notes/templates/' + tid).catch(function () { return null; });
      if (q.draft && !q.edit && q.mode !== 'template') {   // a note in progress, saved earlier
        var dr = await API.get('notes/drafts/' + q.draft); start = dr.data; autoId = dr.id;
        if (dr.assignmentId && !asg) asg = (await API.get('notes/assignments')).find(function (a) { return a.id === dr.assignmentId && a.status === 'assigned'; }) || null;
        toast('Carrying on with your note in progress' + (dr.patientName ? ' for ' + dr.patientName : '') + '.', 'ok');
      }
      if (q.from === 'last' && q.patient) { var last = await API.get('notes/last?patient=' + encodeURIComponent(q.patient) + '&type=' + encodeURIComponent(key)).catch(function () { return null; }); if (last) { start = last.data; toast('Started from ' + q.patient + '\'s last note (' + H.fmtDate(last.visitDate) + '). Update what changed.', 'ok'); } }
      if (!editing && !start && tpl && q.mode !== 'template') { start = tpl.data; fromTpl = true; toast('Template "' + tpl.name + '" filled in the note. Check everything before you sign.', 'ok'); }
      var back = function () { location.hash = q.edit ? (can('notes_review') ? '#/notes' : '#/notes?tab=mine') : q.mode === 'template' ? '#/assessment?view=templates' : '#/assessment'; };
      VN.open(host, {
        key: key, schema: schema, title: noteLabel(key), mode: q.mode === 'template' ? 'template' : 'note', template: q.mode === 'template' ? tpl : null,
        assignment: asg, patient: q.patient || (asg && asg.patientName) || (editing && editing.patientName) || '', visitDate: (asg && asg.visitDate) || (editing && editing.visitDate), data: start, dataIsTemplate: fromTpl, edit: editing,
        backend: hn && hn.backend, nurseName: state.user.name, nurseEmail: state.user.email || '', classic: html ? '#/assessment?type=' + key + '&classic=1' : '',
        templates: function () { return (state.noteTpls || []).filter(function (t) { return t.noteKey === key; }); },
        onSubmit: async function (d) { var r = editing ? await window.CHCSPortal.notes.update(editing.id, d) : await window.CHCSPortal.notes.submit(d); setTimeout(function () { location.hash = editing && can('notes_review') ? '#/notes' : '#/notes?tab=mine'; }, 900); return r; },
        onSaveTemplate: async function (t, stay) {
          var r = q.mode === 'template' && tpl && tpl.id ? await API.patch('notes/templates/' + tpl.id, t) : await API.post('notes/templates', Object.assign({ noteKey: key }, t));
          state.noteTpls = (state.noteTpls || []).filter(function (x) { return x.id !== r.id; }).concat([r]);
          toast('Template "' + r.name + '" saved.', 'ok'); if (!stay) location.hash = '#/assessment?view=templates';
        },
        onClose: function (sent) { if (!sent) back(); },
        autoId: autoId,
        onAutosave: editing ? null : q.mode === 'template' ? (tpl && tpl.id ? async function (data) {
          if (Object.keys(data).length) await API.patch('notes/templates/' + tpl.id, { data: data }, { quiet: true });
          return tpl.id;
        } : null) : async function (data, info) {
          var body = { noteKey: key, patientName: info.patient || (asg && asg.patientName) || '', data: data, assignmentId: asg ? asg.id : 0 };
          if (info.id) { try { await API.patch('notes/drafts/' + info.id, body, { quiet: true }); return info.id; } catch (e) { if (e.status !== 404) throw e; } }
          var r = await API.post('notes/drafts', body, { quiet: true }); return r.id;
        }
      });
    } catch (e) { host.innerHTML = '<div class="alert alert--bad">' + esc(e.message || 'The note could not be opened.') + '</div><p><a class="btn btn--ghost" href="#/assessment">' + ico('left') + 'Back to Visit Note</a></p>'; }
  }

  /* ---- the Template tab */
  async function templatesTab(tpls) {
    var forms = state.noteForms || [], assigner = can('notes_assign');
    var asg = assigner ? await API.get('notes/assignments?scope=all').catch(function () { return []; }) : [];
    state.noteAsgAll = asg;
    var groups = allNoteChoices().map(function (c2) { return [c2[0], c2[1], tpls.filter(function (t) { return t.noteKey === c2[0]; })]; }).filter(function (g) { return g[2].length; });
    var openA = asg.filter(function (a) { return a.status === 'assigned'; });
    return '<div class="vn-toolbar"><label class="vn-new"><span class="sr-only">New template for</span><select class="input" id="tp-new"><option value="">' + '＋ New template…' + '</option>' + allNoteChoices().map(function (c2) { return '<option value="' + esc(c2[0]) + '">' + esc(c2[1]) + '</option>'; }).join('') + '</select></label>' +
        (assigner ? '<button class="btn" id="tp-assign">' + ico('send') + 'Assign a note</button><button class="btn btn--ghost" id="tp-upload">' + ico('upload') + 'Upload a PDF form</button>' : '') + '</div>' +
      '<section class="card"><div class="card__head"><h2>Templates</h2><span class="small muted">' + tpls.length + ' saved</span></div>' +
      (groups.length ? groups.map(function (g) {
        return '<div class="vn-tgroup"><div class="vn-tgroup__h">' + ico(noteIcon(g[0])) + '<b>' + esc(g[1]) + '</b><span class="small muted">' + g[2].length + '</span></div><ul class="list">' + g[2].map(function (t) {
          return '<li><div class="grow"><b>' + esc(t.name) + '</b> ' + shareChip(t, t.mine || assigner || can('notes_review')) + '<div class="small muted">by ' + esc(t.userName) + (t.updatedAt ? ' · updated ' + esc(H.ago(t.updatedAt)) : '') + ' · ' + Object.keys(t.data || {}).length + ' answers</div></div>' +
            '<div class="row vn-tactions">' + (can('assessment') ? '<a class="btn btn--sm" href="#/assessment?type=' + encodeURIComponent(t.noteKey) + '&tpl=' + t.id + '">' + ico('right') + '<span>Use</span></a>' : '') +
            (assigner ? '<button class="btn btn--ghost btn--sm" data-tp-assign="' + t.id + '">' + ico('send') + '<span class="hide-sm">Assign</span></button>' : '') +
            (t.mine || assigner || can('notes_review') ? (isNative(t.noteKey) ? '<a class="btn btn--ghost btn--sm" href="#/assessment?type=' + encodeURIComponent(t.noteKey) + '&mode=template&tpl=' + t.id + '" aria-label="Edit answers">' + ico('pen') + '<span class="hide-sm">Edit</span></a>' : '') + '<button class="btn btn--ghost btn--sm" data-tp-ren="' + t.id + '" aria-label="Rename">' + ico('tag') + '</button><button class="btn btn--ghost btn--sm btn--danger" data-tp-del="' + t.id + '" aria-label="Delete template">' + ico('trash') + '</button>' : '') + '</div></li>';
        }).join('') + '</ul></div>';
      }).join('') : '<div class="empty">' + ico('copy') + '<div>No templates yet. Choose <b>＋ New template</b> above, or open a note and use ⋯ → Save these answers as a template.</div></div>') + '</section>' +
      (forms.length || assigner ? '<section class="card" style="margin-top:18px"><div class="card__head"><h2>PDF forms</h2>' + (assigner ? '<button class="btn btn--ghost btn--sm" id="tp-upload2">' + ico('upload') + 'Upload</button>' : '') + '</div>' +
        (forms.length ? '<ul class="list">' + forms.map(function (f) {
          var nf = 0; ((f.schema && f.schema.steps) || []).forEach(function (s) { nf += s.items.length; });
          return '<li><div class="course__icon">' + ico('form') + '</div><div class="grow"><b>' + esc(f.name) + '</b><div class="small muted">' + f.pages + ' page' + (f.pages === 1 ? '' : 's') + ' · ' + nf + ' questions · uploaded by ' + esc(f.userName) + ' · ' + esc(H.ago(f.createdAt)) + '</div>' + (f.desc ? '<div class="small">' + esc(f.desc) + '</div>' : '') + '</div>' +
            '<div class="row vn-tactions">' + (can('assessment') ? '<a class="btn btn--sm" href="#/assessment?type=' + f.key + '">' + ico('plus') + '<span>Start</span></a>' : '') + '<button class="btn btn--ghost btn--sm" data-form-blank="' + f.id + '" aria-label="Download the blank form">' + ico('dl') + '</button>' +
            (assigner ? '<button class="btn btn--ghost btn--sm" data-form-assign="' + f.key + '">' + ico('send') + '<span class="hide-sm">Assign</span></button><button class="btn btn--ghost btn--sm" data-form-edit="' + f.id + '">' + ico('pen') + '<span class="hide-sm">Questions</span></button><button class="btn btn--ghost btn--sm btn--danger" data-form-del="' + f.id + '" aria-label="Delete form">' + ico('trash') + '</button>' : '') + '</div></li>';
        }).join('') + '</ul>' : '<div class="empty small">' + ico('upload') + '<div>Upload a fillable PDF (for example another payer\'s visit note). Nurses fill it in step by step on the phone and the answers print on the original form.</div></div>') + '</section>' : '') +
      (assigner ? '<section class="card" style="margin-top:18px"><div class="card__head"><h2>Assigned notes</h2><span class="small muted">' + openA.length + ' to do · ' + (asg.length - openA.length) + ' done</span></div>' +
        (asg.length ? '<div class="table-wrap"><table class="table table--cards"><thead><tr><th>Nurse</th><th>Note</th><th>Patient</th><th>Visit</th><th>Status</th><th></th></tr></thead><tbody>' + asg.slice(0, 200).map(function (a) {
          var st = ASG_STATUS[a.status] || [a.status, 'badge--muted'], overdue = a.status === 'assigned' && a.dueDate && a.dueDate < H.ymd();
          return '<tr><td data-label="Nurse"><b>' + esc(a.userName) + '</b><div class="small muted">by ' + esc(a.assignedByName) + '</div></td><td data-label="Note">' + esc(a.noteLabel) + (a.templateName ? '<div class="small muted">' + esc(a.templateName) + '</div>' : '') + '</td><td data-label="Patient">' + esc(a.patientName || '—') + '</td>' +
            '<td data-label="Visit" class="nowrap">' + esc(H.fmtDate(a.visitDate, { month: 'short', day: 'numeric' })) + (a.dueDate ? '<div class="small ' + (overdue ? '' : 'muted') + '"' + (overdue ? ' style="color:var(--red)"' : '') + '>due ' + esc(H.fmtDate(a.dueDate, { month: 'short', day: 'numeric' })) + '</div>' : '') + '</td>' +
            '<td data-label="Status"><span class="badge ' + st[1] + '">' + st[0] + '</span></td><td class="nowrap">' + (a.noteId ? '<button class="btn btn--ghost btn--sm" data-notepdf="' + a.noteId + '">' + ico('dl') + 'PDF</button> ' : '') + '<button class="btn btn--ghost btn--sm btn--danger" data-asg-del="' + a.id + '" aria-label="Remove assignment">' + ico('trash') + '</button></td></tr>';
        }).join('') + '</tbody></table></div>' : '<div class="empty small">' + ico('send') + '<div>Assign a note (with a template and the patient) to a nurse. They get a notification and an email, and it shows at the top of their Visit Note page.</div></div>') + '</section>' : '');
  }
  function shareLabel(t) { var n = t.sharedNames || []; return t.shared ? 'Everyone' : n.length ? (n.length <= 2 ? n.join(', ') : n.slice(0, 2).join(', ') + ' +' + (n.length - 2)) : 'Only me'; }
  function shareChip(t, editable) {
    var cls = t.shared ? 'badge--info' : (t.sharedNames || []).length ? 'badge--brand' : 'badge--muted';
    return editable ? '<button type="button" class="badge ' + cls + ' share-chip" data-tp-share="' + t.id + '" title="Change who this template is shared with">' + ico('users') + ' ' + esc(shareLabel(t)) + ' ▾</button>' : '<span class="badge ' + cls + '">' + esc(shareLabel(t)) + '</span>';
  }
  async function shareModal(t) {
    var nurses = await API.get('notes/nurses').catch(function () { return []; });
    nurses = nurses.filter(function (x) { return x.id !== t.userId; });
    var mode = t.shared ? 'all' : (t.sharedWith || []).length ? 'some' : 'me';
    modal('Share "' + t.name + '"', '<div class="modal__body stack">' +
      '<div class="stack" style="gap:6px">' + [['me', 'Only me', 'Only ' + (t.mine ? 'you' : t.userName) + ' (and the office) can use it.'], ['all', 'Every nurse', 'Everyone who writes visit notes can use it.'], ['some', 'Specific nurses', 'Only the nurses you pick.']].map(function (o) {
        return '<label class="check"><input type="radio" name="sh-mode" value="' + o[0] + '"' + (mode === o[0] ? ' checked' : '') + '> <b>' + o[1] + '</b> <span class="small muted">' + o[2] + '</span></label>'; }).join('') + '</div>' +
      '<div id="sh-pick"' + (mode === 'some' ? '' : ' hidden') + '><input class="input" id="sh-q" placeholder="Search nurses" style="margin-bottom:8px;min-height:38px"><div class="perm-grid" id="sh-list" style="max-height:260px;overflow:auto">' +
        nurses.map(function (x) { return '<label class="check" data-name="' + esc((x.name + ' ' + x.designation).toLowerCase()) + '"><input type="checkbox" value="' + x.id + '"' + ((t.sharedWith || []).indexOf(x.id) !== -1 ? ' checked' : '') + '> ' + esc(x.name) + ' <span class="small muted">' + esc(x.designation) + '</span></label>'; }).join('') + '</div></div>' +
      '</div><div class="modal__foot"><button class="btn btn--ghost" data-close>Cancel</button><button class="btn" id="sh-save">' + ico('check') + 'Save</button></div>', {
      mount: function (w, close) {
        $$('input[name=sh-mode]', w).forEach(function (r) { r.onchange = function () { $('#sh-pick', w).hidden = r.value !== 'some' || !r.checked; }; });
        $('#sh-q', w).oninput = function () { var v = this.value.toLowerCase(); $$('#sh-list label', w).forEach(function (l) { l.hidden = v && l.dataset.name.indexOf(v) === -1; }); };
        $('#sh-save', w).onclick = async function () {
          var m = $('input[name=sh-mode]:checked', w).value, ids = m === 'some' ? $$('#sh-list input:checked', w).map(function (i) { return +i.value; }) : [];
          if (m === 'some' && !ids.length) { toast('Pick at least one nurse, or choose Only me.'); return; }
          try { var r = await API.patch('notes/templates/' + t.id, { shared: m === 'all', sharedWith: ids }); close(); toast('Now shared with: ' + shareLabel(r) + '.', 'ok'); render(); } catch (err) { fail(err); }
        };
      }
    });
  }
  function mountTemplatesTab(root, q) {
    on(root, 'click', '[data-tp-share]', function (e, b) { var t = (state.noteTpls || []).find(function (x) { return x.id === +b.dataset.tpShare; }); if (t) shareModal(t).catch(fail); });
    var sel = $('#tp-new', root);
    function newTpl(k) { location.hash = isNative(k) ? '#/assessment?type=' + encodeURIComponent(k) + '&mode=template' : '#/assessment?type=' + k + '&newtpl=1'; }
    if (sel) sel.onchange = function () { if (sel.value) newTpl(sel.value); };
    if (q.new && sel) newTpl(q.new);
    var up = function () { uploadFormModal(function () { render(); }); };
    ['#tp-upload', '#tp-upload2'].forEach(function (s) { var b = $(s, root); if (b) b.onclick = up; });
    var as = $('#tp-assign', root); if (as) as.onclick = function () { assignNoteModal({}); };
    on(root, 'click', '[data-tp-assign]', function (e, b) { var t = (state.noteTpls || []).find(function (x) { return x.id === +b.dataset.tpAssign; }); if (t) assignNoteModal({ noteKey: t.noteKey, templateId: t.id }); });
    on(root, 'click', '[data-form-assign]', function (e, b) { assignNoteModal({ noteKey: b.dataset.formAssign }); });
    on(root, 'click', '[data-tp-del]', async function (e, b) { var t = (state.noteTpls || []).find(function (x) { return x.id === +b.dataset.tpDel; }); if (!t || !(await confirmBox('Delete "' + t.name + '"?', 'The template is removed for everyone it was shared with. Notes already submitted are not affected.', 'Delete', true))) return; try { await API.del('notes/templates/' + t.id); toast('Template deleted.', 'ok'); render(); } catch (err) { fail(err); } });
    on(root, 'click', '[data-tp-ren]', function (e, b) {
      var t = (state.noteTpls || []).find(function (x) { return x.id === +b.dataset.tpRen; }); if (!t) return;
      modal('Template: ' + t.name, '<div class="modal__body stack"><label class="field"><span>Name</span><input class="input" id="tr-name" value="' + esc(t.name) + '" maxlength="80"></label><p class="small muted">' + esc(noteLabel(t.noteKey)) + ' · by ' + esc(t.userName) + '</p></div><div class="modal__foot"><button class="btn btn--ghost" data-close>Cancel</button><button class="btn" id="tr-save">Save</button></div>', {
        mount: function (w, close) { $('#tr-save', w).onclick = async function () { try { await API.patch('notes/templates/' + t.id, { name: $('#tr-name', w).value }); close(); toast('Saved.', 'ok'); render(); } catch (err) { fail(err); } }; }
      });
    });
    on(root, 'click', '[data-asg-del]', async function (e, b) { if (!(await confirmBox('Remove this assignment?', 'If the note is not done yet, the nurse is told it was removed. A submitted note stays in Submitted Notes.', 'Remove', true))) return; try { await API.del('notes/assignments/' + b.dataset.asgDel); toast('Removed.', 'ok'); render(); } catch (err) { fail(err); } });
    on(root, 'click', '[data-form-del]', async function (e, b) { var f = (state.noteForms || []).find(function (x) { return x.id === +b.dataset.formDel; }); if (!f || !(await confirmBox('Delete "' + f.name + '"?', 'The PDF form, its templates and its open assignments are removed. Notes already submitted on it stay in Submitted Notes.', 'Delete', true))) return; try { await API.del('notes/forms/' + f.id); toast('Form deleted.', 'ok'); render(); } catch (err) { fail(err); } });
    on(root, 'click', '[data-form-blank]', async function (e, b) { b.disabled = true; try { var f = await API.get('notes/forms/' + b.dataset.formBlank + '/file'); saveBlob(b64ToBytes(f.data), 'application/pdf', f.name || 'form.pdf'); } catch (err) { fail(err); } b.disabled = false; });
    on(root, 'click', '[data-form-edit]', function (e, b) { var f = (state.noteForms || []).find(function (x) { return x.id === +b.dataset.formEdit; }); if (f) formQuestionsModal(f, function () { render(); }); });
  }

  /* ---- assign a note (optionally with a template) to one or more nurses; or upload a PDF form first */
  async function assignNoteModal(pre) {
    var staff, cases;
    try { var r = await Promise.all([API.get('staff'), API.get('cases').catch(function () { return []; })]); staff = r[0].filter(function (u) { return u.writesNotes; }); cases = r[1]; } catch (e) { fail(e); return; }
    var tpls = state.noteTpls || [];
    function tplOptions(k) { var l = tpls.filter(function (t) { return t.noteKey === k; }); return '<option value="">No template (blank note)</option>' + l.map(function (t) { return '<option value="' + t.id + '"' + (+pre.templateId === t.id ? ' selected' : '') + '>' + esc(t.name) + '</option>'; }).join(''); }
    modal('Assign a visit note', '<form class="modal__body stack" id="an-form">' +
      '<div class="grid-2"><label class="field"><span>Note</span><select class="input" name="noteKey" required>' + allNoteChoices().map(function (c2) { return '<option value="' + esc(c2[0]) + '"' + (c2[0] === (pre.noteKey || 'optum') ? ' selected' : '') + '>' + esc(c2[1]) + '</option>'; }).join('') + '</select></label>' +
      '<label class="field"><span>Template</span><select class="input" name="templateId">' + tplOptions(pre.noteKey || 'optum') + '</select></label></div>' +
      '<button type="button" class="btn btn--ghost btn--sm" id="an-up" style="align-self:flex-start">' + ico('upload') + 'Upload a new PDF form for this</button>' +
      '<div class="field"><span class="label">Nurses <span class="muted small">(staff who can write visit notes)</span></span><div class="an-staff">' + (staff.length ? staff.map(function (u) { return '<label class="chip"><input type="checkbox" name="userIds" value="' + u.id + '"><span>' + esc(u.name) + (u.designation ? ' · ' + esc(u.designation) : '') + '</span></label>'; }).join('') : '<p class="small muted">No one has the Visit Note permission yet. Give it in Admin → Designations or Users.</p>') + '</div></div>' +
      '<div class="grid-2"><label class="field"><span>Patient <span class="muted">(optional)</span></span><input class="input" name="patientName" list="an-patients" autocomplete="off"><datalist id="an-patients">' + cases.map(function (c2) { return '<option value="' + esc(c2.patientName) + '">'; }).join('') + '</datalist></label>' +
      '<label class="field"><span>Visit date</span><input class="input" type="date" name="visitDate" value="' + H.ymd() + '" required></label></div>' +
      '<div class="grid-2"><label class="field"><span>Due <span class="muted">(optional)</span></span><input class="input" type="date" name="dueDate"></label><span></span></div>' +
      '<label class="field"><span>Instructions <span class="muted">(optional)</span></span><input class="input" name="instructions" maxlength="500" placeholder="e.g. Weekly IVIG; draw CBC before the infusion"></label>' +
      '<p class="small muted">Each nurse gets a notification and an email. The note opens with the template and the patient filled in; when they submit it, it shows as done here and goes to Submitted Notes.</p></form>' +
      '<div class="modal__foot"><button class="btn btn--ghost" data-close>Cancel</button><button class="btn" id="an-go">' + ico('send') + 'Assign</button></div>', {
      wide: true, mount: function (w, close) {
        var f = $('#an-form', w);
        f.noteKey.onchange = function () { f.templateId.innerHTML = tplOptions(f.noteKey.value); };
        $('#an-up', w).onclick = function () { uploadFormModal(function (nf) { state.noteForms = (state.noteForms || []).concat([nf]); var o = document.createElement('option'); o.value = nf.key; o.textContent = nf.name + ' (PDF form)'; f.noteKey.appendChild(o); f.noteKey.value = nf.key; f.templateId.innerHTML = tplOptions(nf.key); }); };
        $('#an-go', w).onclick = async function () {
          var ids = $$('input[name=userIds]:checked', w).map(function (x) { return +x.value; });
          if (!ids.length) { toast('Choose at least one nurse.', 'bad'); return; }
          var b = this; b.disabled = true;
          try {
            var out = await API.post('notes/assignments', { noteKey: f.noteKey.value, templateId: +f.templateId.value || 0, userIds: ids, patientName: f.patientName.value, visitDate: f.visitDate.value, dueDate: f.dueDate.value, instructions: f.instructions.value });
            close(); toast('Assigned to ' + out.map(function (a) { return a.userName; }).join(', ') + '.', 'ok'); render();
          } catch (e) { fail(e); b.disabled = false; }
        };
      }
    });
  }

  /* ---- upload a fillable PDF form: read its fields and labels, check the questions, save */
  function uploadFormModal(done) {
    modal('Upload a PDF form', '<div class="modal__body stack"><p class="small">Upload a <b>fillable</b> PDF (one with form fields, like the Optum visit note). The portal reads its boxes and labels and turns them into a step-by-step form for phones. The answers print on the original PDF.</p>' +
      '<label class="vn-drop" id="uf-drop"><input type="file" accept="application/pdf,.pdf" id="uf-file" hidden>' + ico('upload') + '<b>Choose a PDF</b><span class="small muted">or drop it here · 8 MB max</span></label>' +
      '<div id="uf-info"></div><label class="field"><span>Name</span><input class="input" id="uf-name" maxlength="100" placeholder="e.g. Aetna Skilled Nursing Visit Note"></label>' +
      '<label class="field"><span>Description <span class="muted">(optional)</span></span><input class="input" id="uf-desc" maxlength="300" placeholder="Which patients or payer it is for"></label></div>' +
      '<div class="modal__foot"><button class="btn btn--ghost" data-close>Cancel</button><button class="btn" id="uf-go" disabled>' + ico('upload') + 'Upload</button></div>', {
      mount: function (w, close) {
        var bytes = null, result = null, fileName = '';
        async function take(file) {
          if (!file) return;
          if (!/pdf$/i.test(file.type) && !/\.pdf$/i.test(file.name)) { toast('Choose a PDF file.', 'bad'); return; }
          if (file.size > 8 * 1024 * 1024) { toast('That PDF is larger than 8 MB. Save it smaller (File → Reduce file size in Acrobat) and try again.', 'bad'); return; }
          fileName = file.name; $('#uf-info', w).innerHTML = '<div class="loading"><div class="spinner"></div><span>Reading the form…</span></div>';
          try {
            bytes = new Uint8Array(await file.arrayBuffer());
            var VN = await vnEngine(); result = await VN.analyze(bytes);
            if (!result.fields) { $('#uf-info', w).innerHTML = '<div class="alert alert--warn">This PDF has no fillable boxes, so the portal cannot tell where answers go. Open it in Adobe Acrobat → Prepare Form (it finds the boxes for you), save, and upload that file.</div>'; $('#uf-go', w).disabled = true; return; }
            $('#uf-info', w).innerHTML = '<div class="alert alert--ok">' + ico('check') + ' ' + esc(file.name) + ': ' + result.pages + ' page' + (result.pages === 1 ? '' : 's') + ', ' + result.fields + ' fillable boxes. You can rename the questions after uploading (Questions button).</div>';
            if (!$('#uf-name', w).value) $('#uf-name', w).value = file.name.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ').trim();
            $('#uf-go', w).disabled = false;
          } catch (e) { $('#uf-info', w).innerHTML = '<div class="alert alert--bad">The PDF could not be read: ' + esc(e.message || e) + '</div>'; }
        }
        $('#uf-file', w).onchange = function () { take(this.files[0]); };
        var drop = $('#uf-drop', w);
        ['dragover', 'dragenter'].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add('is-over'); }); });
        ['dragleave', 'drop'].forEach(function (ev) { drop.addEventListener(ev, function () { drop.classList.remove('is-over'); }); });
        drop.addEventListener('drop', function (e) { e.preventDefault(); take(e.dataTransfer.files[0]); });
        $('#uf-go', w).onclick = async function () {
          var b = this; if (!bytes || !result) return; b.disabled = true; b.textContent = 'Uploading…';
          try {
            var key = await API.upload(bytesToB64(bytes));
            var f = await API.post('notes/forms', { name: $('#uf-name', w).value, desc: $('#uf-desc', w).value, pages: result.pages, schema: result.schema, file: { name: fileName, upload: key } });
            close(); toast('"' + f.name + '" uploaded. Check its questions, then assign it or start a note.', 'ok'); done && done(f);
          } catch (e) { fail(e); b.disabled = false; b.innerHTML = ico('upload') + 'Upload'; }
        };
      }
    });
  }

  /* ---- rename the questions of an uploaded form, change how they are asked, or hide boxes the office fills by hand */
  function formQuestionsModal(f, done) {
    var schema = JSON.parse(JSON.stringify(f.schema || { steps: [] }));
    var KINDS = [['', 'Text'], ['long', 'Long text'], ['date', 'Date'], ['time', 'Time'], ['num', 'Number'], ['sig', 'Signature'], ['check', 'Check box'], ['hide', 'Don\'t ask']];
    function kindOf(it) { return it.hide ? 'hide' : it.t === 'sig' ? 'sig' : it.t === 'check' ? 'check' : it.t === 'text' ? (it.kind || '') : it.t; }
    modal('Questions: ' + f.name, '<div class="modal__body stack"><p class="small muted">These are the questions nurses see, in order, one page per step. The labels were read from the PDF; rename any that are unclear.</p>' +
      '<label class="field"><span>Form name</span><input class="input" id="fq-name" value="' + esc(f.name) + '" maxlength="100"></label>' +
      schema.steps.map(function (s, si) {
        return '<details class="duty-sec"' + (si === 0 ? ' open' : '') + '><summary><input class="input fq-step" data-step="' + si + '" value="' + esc(s.title) + '" aria-label="Step title"><span class="duty-count">' + s.items.length + '</span></summary><div class="fq-list">' + s.items.map(function (it, ii) {
          var k = kindOf(it), opts = it.t === 'pradio' || it.t === 'select' ? [[it.t, it.t === 'pradio' ? 'Choice' : 'List']] : KINDS.filter(function (x) { return it.t === 'check' ? x[0] === 'check' || x[0] === 'hide' : x[0] !== 'check'; });
          return '<div class="fq-row"><input class="input" data-q="' + si + ':' + ii + '" value="' + esc(it.l) + '" aria-label="Question"><select class="input" data-k="' + si + ':' + ii + '" aria-label="Kind">' + opts.map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === k ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + (it.t !== 'check' && it.t !== 'pradio' && it.t !== 'select' ? '' : '') + '</select><small class="muted" title="Name of the box in the PDF">' + esc(it.f) + '</small></div>';
        }).join('') + '</div></details>';
      }).join('') + '</div><div class="modal__foot"><button class="btn btn--ghost" data-close>Cancel</button><button class="btn" id="fq-save">Save questions</button></div>', {
      wide: true, mount: function (w, close) {
        $('#fq-save', w).onclick = async function () {
          $$('.fq-step', w).forEach(function (x) { schema.steps[+x.dataset.step].title = x.value.trim() || schema.steps[+x.dataset.step].title; });
          $$('[data-q]', w).forEach(function (x) { var p2 = x.dataset.q.split(':'); schema.steps[+p2[0]].items[+p2[1]].l = x.value.trim() || 'Question'; });
          $$('[data-k]', w).forEach(function (x) {
            var p2 = x.dataset.k.split(':'), it = schema.steps[+p2[0]].items[+p2[1]], v = x.value;
            it.hide = v === 'hide';
            if (it.t === 'check' || it.t === 'pradio' || it.t === 'select' || v === 'hide') return;
            if (v === 'sig') { it.t = 'sig'; delete it.kind; } else { it.t = 'text'; if (v) it.kind = v; else delete it.kind; }
          });
          try { await API.patch('notes/forms/' + f.id, { name: $('#fq-name', w).value, schema: schema }); close(); toast('Questions saved.', 'ok'); done && done(); } catch (e) { fail(e); }
        };
      }
    });
  }

  /* ---- the four assessment notes and the other visit types (the assessment form in a frame) */
  function legacyNoteView(key, cur) {
    var four = NOTE_FORMS.filter(function (f) { return !isNative(f[0]); });
    return '<div class="note-bar"><a class="btn btn--ghost btn--sm" href="#/assessment" aria-label="All notes">' + ico('left') + '<span class="hide-sm">Notes</span></a>' +
      '<div class="note-tabs" role="tablist">' + four.map(function (f) { return '<button type="button" role="tab" class="note-tab ' + f[5] + (f[0] === key ? ' is-on' : '') + '" data-note-type="' + f[0] + '" aria-selected="' + (f[0] === key) + '">' + ico(f[2]) + '<span>' + esc(f[1]) + '</span></button>'; }).join('') +
      '</div>' +
      '<div class="row note-bar__tools"><select class="input note-more" id="note-more" aria-label="Other visit types"><option value="">Other visit…</option>' + NOTE_OTHER.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === key ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select><select class="input" id="note-tpl" style="min-height:36px;width:auto;max-width:190px"><option value="">📋 Use a template…</option>' + cur.map(function (x) { return '<option value="' + x.id + '">' + esc(x.name) + '</option>'; }).join('') + '<option value="__manage">Save or manage templates…</option></select>' +
      '<button class="btn btn--ghost btn--icon btn--sm" id="go-full" aria-label="Full screen" title="Full screen">' + ico('ext') + '</button></div></div>' +
      '<div class="center-frame center-frame--flow center-frame--fill pa-frame-wrap" id="pa-wrap"><div class="pa-loading" id="pa-loading"><div class="spinner"></div><span>Opening the ' + esc(noteLabel(key)) + ' note…</span></div><iframe id="pa-frame" title="Visit note" src="' + ASSET + 'forms/patient-assessment.html?portal=1"></iframe></div>';
  }
  function mountLegacy(root, q) {
    var fr = $('#pa-frame'); if (!fr) return;
    var key = q.type;
    state.noteAsgId = 0;
    function cw() { return fr.contentWindow; }
    // Full screen: always on phones and tablets; on computers with the button. The note's own ✕ (under its ⋯ button) closes it.
    var wrap = $('#pa-wrap'), mobile = window.matchMedia('(max-width: 900px)').matches;
    function setFull(on2) {
      wrap.classList.toggle('is-full', on2); document.body.classList.toggle('note-open', on2); document.body.style.overflow = on2 ? 'hidden' : '';
      try { cw().document.documentElement.classList.toggle('portal-full', on2); } catch (e) { /* not loaded yet */ }
    }
    if (mobile) setFull(true);
    $('#go-full').onclick = function () { setFull(true); if (!mobile && wrap.requestFullscreen) wrap.requestFullscreen().catch(function () { /* the full-window view is enough */ }); };
    document.addEventListener('fullscreenchange', function onFs() { if (!document.body.contains(wrap)) { document.removeEventListener('fullscreenchange', onFs); return; } if (!document.fullscreenElement && !mobile) setFull(false); });
    window.addEventListener('hashchange', function once() { document.body.style.overflow = ''; document.body.classList.remove('note-open'); state.noteAsgId = 0; window.removeEventListener('hashchange', once); });
    window.CHCSPortal.noteExit = function () {
      if (document.fullscreenElement) document.exitFullscreen().catch(function () {});
      if (mobile) location.hash = '#/assessment'; else setFull(false);
    };
    function setTab(k) {
      $$('.note-tab', root).forEach(function (b) { var on2 = b.dataset.noteType === k; b.classList.toggle('is-on', on2); b.setAttribute('aria-selected', on2); });
      var more = $('#note-more', root); if (more) more.value = NOTE_OTHER.some(function (o) { return o[0] === k; }) ? k : '';
      var sel = $('#note-tpl', root), t = (state.noteTpls || []).filter(function (x) { return x.noteKey === k; });
      if (sel) sel.innerHTML = '<option value="">📋 Use a template…</option>' + t.map(function (x) { return '<option value="' + x.id + '">' + esc(x.name) + '</option>'; }).join('') + '<option value="__manage">Save or manage templates…</option>';
      history.replaceState(null, '', '#/assessment?type=' + k);   // no reload: the note keeps what was typed
    }
    async function useTemplate(id) {
      var t = (state.noteTpls || []).find(function (x) { return String(x.id) === String(id); });
      if (!t) t = await API.get('notes/templates/' + id).catch(function () { return null; }); if (!t) return;
      try { var n = cw().applyNoteData(t.data, null); toast('Template "' + t.name + '" filled ' + n + ' fields. Check everything before you sign.', 'ok'); } catch (e) { fail(e); }
    }
    fr.addEventListener('load', async function () {
      try {
        prefillForm(fr);
        if (wrap.classList.contains('is-full')) cw().document.documentElement.classList.add('portal-full');
        cw().setNoteType(key);
        var asg = null;
        if (q.asg) asg = (await API.get('notes/assignments').catch(function () { return []; })).find(function (x) { return String(x.id) === String(q.asg) && x.status === 'assigned'; });
        if (asg) { state.noteAsgId = asg.id; if (asg.instructions) toast(asg.assignedByName + ': ' + asg.instructions, 'ok'); }
        var patient = q.patient || (asg && asg.patientName);
        if (patient) { var pf = cw().document.getElementById('patient-name-field'); if (pf) { pf.value = patient; pf.dispatchEvent(new Event('change', { bubbles: true })); } }
        if (q.tpl || (asg && asg.templateId)) await useTemplate(q.tpl || asg.templateId);
        if (q.newtpl) { try { cw().openTemplates(false); } catch (er) { /* older form */ } }
        if (q.from === 'last' && q.patient) {
          var last = await API.get('notes/last?patient=' + encodeURIComponent(q.patient) + '&type=' + encodeURIComponent(key)).catch(function () { return null; });
          if (last) { var n = cw().applyNoteData(last.data, null); toast('Started from ' + q.patient + '\'s last ' + noteLabel(key) + ' note (' + H.fmtDate(last.visitDate) + '): ' + n + ' fields copied. Update what changed.', 'ok'); }
        }
        // suggest the agency's patients in the patient name box
        API.get('cases').then(function (cs) {
          var d = cw().document, inp = d.getElementById('patient-name-field'); if (!inp || !cs.length) return;
          var dl = d.getElementById('portal-patients') || d.createElement('datalist'); dl.id = 'portal-patients';
          dl.innerHTML = cs.map(function (c2) { return '<option value="' + esc(c2.patientName) + '">'; }).join(''); d.body.appendChild(dl);
          if (!inp.value) inp.setAttribute('list', 'portal-patients');
        }).catch(function () { /* no access to cases */ });
      } catch (e) { /* the form is still usable */ }
      var ld = $('#pa-loading'); if (ld) ld.classList.add('is-done');
    });
    on(root, 'click', '[data-note-type]', function (e, b) { try { var k = cw().setNoteType(b.dataset.noteType); setTab(k || b.dataset.noteType); } catch (er) { location.hash = '#/assessment?type=' + b.dataset.noteType; } });
    var more = $('#note-more', root); if (more) more.onchange = function () { if (!more.value) return; try { cw().setNoteType(more.value); setTab(more.value); } catch (er) { /* ignore */ } };
    var sel = $('#note-tpl', root); if (sel) sel.onchange = function () { var v = sel.value; sel.value = ''; if (v === '__manage') { try { cw().openTemplates(false); } catch (er) { /* ignore */ } } else if (v) useTemplate(v); };
  }

  async function notePdf(id, btn) {
    if (btn) btn.disabled = true;
    try { var f = await API.get('notes/' + id + '/file' + (btn && btn.dataset.ver ? '?version=' + btn.dataset.ver : '')); saveBlob(b64ToBytes(f.data), f.mime, f.name); } catch (e) { fail(e); }
    if (btn) btn.disabled = false;
  }
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-notepdf]'); if (b) notePdf(b.dataset.notepdf, b); });

  route('notes', { title: 'Submitted Notes', perm: ['assessment', 'notes_review'], render: async function (p, q) {
    state.noteForms = await API.get('notes/forms').catch(function () { return state.noteForms || []; });
    var reviewer = can('notes_review'), tab = q.tab || (reviewer ? 'submitted' : 'mine'), term = (q.q || '').toLowerCase(), type = q.type || '';
    var all = await API.get(reviewer && tab !== 'mine' ? 'notes?scope=all' : 'notes'); state.noteList = all;
    var shown = all.filter(function (n) { return (tab === 'all' || tab === 'mine' || n.status === tab) && (!type || n.noteKey === type) && (!term || (n.patientName + ' ' + (n.mrn || '') + ' ' + n.userName).toLowerCase().indexOf(term) !== -1); });
    var cnt = function (s) { return all.filter(function (n) { return n.status === s; }).length; };
    var tabs = reviewer ? [['submitted', 'To review (' + cnt('submitted') + ')'], ['returned', 'Sent back (' + cnt('returned') + ')'], ['reviewed', 'Reviewed (' + cnt('reviewed') + ')'], ['all', 'All (' + all.length + ')']].concat(can('assessment') ? [['mine', 'My notes']] : []) : [['mine', 'My notes (' + all.length + ')']];
    var late = all.filter(function (n) { return n.late; }).length, returnedMine = reviewer ? 0 : cnt('returned');
    return '<div class="page-head"><div><h1>Submitted Notes</h1><p>Signed visit notes submitted from the portal' + (reviewer ? '. Review and co-sign them, or send them back for correction.' : '.') + '</p></div>' + (can('assessment') ? '<a class="btn" href="#/assessment">' + ico('plus') + 'New visit note</a>' : '') + '</div>' +
      (returnedMine ? '<div class="alert alert--warn">' + ico('shield') + ' ' + returnedMine + ' note' + (returnedMine === 1 ? ' was' : 's were') + ' sent back for correction. Read the comment, then submit a corrected note.</div>' : '') +
      '<div class="stats"><div class="stat"><div class="stat__label">' + ico('sheet') + 'Notes</div><div class="stat__value">' + all.length + '</div></div><div class="stat"><div class="stat__label">' + ico('clock') + 'To review</div><div class="stat__value">' + cnt('submitted') + '</div></div><div class="stat"><div class="stat__label">' + ico('x') + 'Sent back</div><div class="stat__value">' + cnt('returned') + '</div></div><div class="stat"><div class="stat__label">' + ico('cal') + 'Late (over 24 h)</div><div class="stat__value"' + (late ? ' style="color:var(--red)"' : '') + '>' + late + '</div></div></div>' +
      '<section class="card"><div class="card__head" style="flex-wrap:wrap;gap:10px"><div class="tabs" style="margin:0;border:0">' + tabs.map(function (t) { return '<a href="#/notes?tab=' + t[0] + '" class="' + (tab === t[0] ? 'is-active' : '') + '">' + t[1] + '</a>'; }).join('') + '</div>' +
      '<form id="note-filter" class="row" style="gap:8px"><select class="input" name="type" style="min-height:36px;width:auto"><option value="">All note types</option>' + allNoteChoices().map(function (o) { return '<option value="' + o[0] + '"' + (type === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select><input class="input" name="q" placeholder="Patient, MRN or nurse" value="' + esc(q.q || '') + '" style="min-height:36px;max-width:220px"></form></div>' + noteRows(shown, reviewer && tab !== 'mine') + '</section>';
  }, mount: function (root, p, q) {
    var noteActs = [];
    if (can('notes_review')) noteActs.push({ label: 'Mark reviewed', icon: 'check', run: async function (ids) {
      var list = ids.map(function (id) { return (state.noteList || []).find(function (x) { return x.id === +id; }); }).filter(Boolean), admin = state.user.type === 'admin';
      var ok = list.filter(function (n) { return n.status === 'submitted' || (n.status === 'returned' && admin); }), skip = list.length - ok.length;
      if (!ok.length) { toast(admin ? 'Those notes are already reviewed.' : 'Only notes waiting in To review can be marked reviewed (sent-back notes need an administrator).', 'bad'); return; }
      if (!(await confirmBox('Mark ' + ok.length + ' note' + (ok.length === 1 ? '' : 's') + ' reviewed?', 'Each nurse is notified.' + (skip ? ' ' + skip + ' selected note' + (skip === 1 ? ' is' : 's are') + ' skipped (already reviewed' + (admin ? '' : ', or sent back') + ').' : ''), 'Mark reviewed'))) return;
      var done = 0; try { await submitting(async function () { for (var i = 0; i < ok.length; i++) { await API.post('notes/' + ok[i].id + '/review', { action: 'approve', comment: '' }); done++; } }, 'Marking reviewed…'); } catch (e) { /* shown */ }
      toast(done + ' note' + (done === 1 ? '' : 's') + ' marked reviewed.', 'ok'); refreshCounts(); render();
    } });
    if (can('delete_records')) noteActs.push({ label: 'Delete', icon: 'trash', danger: true, run: async function (ids) {
      if (!(await confirmBox('Delete ' + ids.length + ' note' + (ids.length === 1 ? '' : 's') + '?', 'The notes and their PDFs are removed for good. New York requires agencies to keep clinical records for at least 6 years, so only delete notes submitted by mistake.', 'Delete', true))) return;
      var done = 0; try { await submitting(async function () { for (var i = 0; i < ids.length; i++) { await API.del('notes/' + ids[i]); done++; } }, 'Deleting…'); } catch (e) { /* shown */ }
      toast(done + ' note' + (done === 1 ? '' : 's') + ' deleted.', 'ok'); refreshCounts(); render();
    } });
    bulkDownload(root, { actions: noteActs, btn: '[data-notepdf]', id: function (b) { return b.dataset.notepdf; }, what: 'notes', zip: 'Visit_Notes', files: async function (id) { var f = await API.get('notes/' + id + '/file'); return [b64File(f.name || ('Visit_Note_' + id + '.pdf'), f.data)]; } });
    var f = $('#note-filter', root);
    if (f) { var go = function () { location.hash = '#/notes?tab=' + (q.tab || '') + '&type=' + f.type.value + '&q=' + encodeURIComponent(f.q.value); }; f.type.onchange = go; f.onsubmit = function (e) { e.preventDefault(); go(); }; }
    on(root, 'click', '[data-note-time]', function (e, b) {
      var n = (state.noteList || []).find(function (x) { return x.id === +b.dataset.noteTime; }); if (!n) return;
      modal('Visit time: ' + n.patientName, '<form class="modal__body stack" id="nt-form"><p class="small muted">' + esc(n.noteTypeLabel) + ' · ' + esc(H.fmtDate(n.visitDate, { weekday: 'long', month: 'long', day: 'numeric' })) + ' · ' + esc(n.userName) + '</p>' +
        '<div class="grid-2">' + timeField('start', 'Start time', n.startTime || '') + timeField('end', 'End time', n.endTime || '') + '</div><div class="duty-total"><div><span class="small muted">Total</span><b id="nt-total">—</b></div></div>' +
        '<p class="small muted">Only the times change; the signed PDF stays as it was. ' + (n.userId !== state.user.id ? 'The nurse is notified.' : '') + '</p></form><div class="modal__foot"><button class="btn btn--ghost" data-close>Cancel</button><button class="btn" id="nt-save">' + ico('check') + 'Save</button></div>', {
        mount: function (w, close) {
          var f = $('#nt-form', w); function tot() { var m = durMin(f.start.value, f.end.value); $('#nt-total', w).textContent = m == null ? '—' : durText(m) + '  (' + (m / 60).toFixed(2) + ' h)'; }
          bindTimeFields(f); f.start.addEventListener('input', tot); f.end.addEventListener('input', tot); tot();
          $('#nt-save', w).onclick = async function () { if (!f.start.value || !f.end.value) { toast('Enter the start and end time.'); return; } try { await API.patch('notes/' + n.id + '/times', { visitStart: f.start.value, visitEnd: f.end.value }); close(); toast('Visit time saved.', 'ok'); render(); } catch (err) { fail(err); } };
        }
      });
    });
    on(root, 'click', '[data-note-del]', async function (e, b) { if (!(await confirmBox('Delete this note?', 'The note and its PDF are removed for good. New York requires agencies to keep clinical records for at least 6 years, so only delete notes submitted by mistake.', 'Delete', true))) return; try { await API.del('notes/' + b.dataset.noteDel); toast('Deleted.', 'ok'); refreshCounts(); render(); } catch (err) { fail(err); } });
    on(root, 'click', '[data-note-review]', function (e, b) {
      var n = (state.noteList || []).find(function (x) { return x.id === +b.dataset.noteReview; }); if (!n) return;
      modal('Review: ' + n.patientName, '<div class="modal__body stack"><div class="grid-2"><div><div class="small muted">Note</div><b>' + esc(n.noteTypeLabel) + '</b></div><div><div class="small muted">Visit date</div><b>' + esc(H.fmtDate(n.visitDate)) + '</b></div><div><div class="small muted">Nurse</div><b>' + esc(n.userName) + '</b></div><div><div class="small muted">Submitted</div><b>' + esc(new Date(n.createdAt).toLocaleString()) + '</b>' + (n.late ? ' <span class="badge badge--bad">Late</span>' : '') + '</div></div>' +
        '<div class="row" style="gap:8px"><button class="btn btn--ghost" data-notepdf="' + n.id + '">' + ico('dl') + 'Open the signed PDF</button>' + (canTemplateNote(n) ? '<a class="btn btn--ghost" href="' + tplFromNoteHref(n) + '" data-close>' + ico('copy') + 'Save as template</a>' : '') + (canEditNote(n) ? '<a class="btn btn--ghost" href="#/assessment?type=' + encodeURIComponent(n.noteKey) + '&edit=' + n.id + '" data-close>' + ico('pen') + 'Edit the note</a>' : '') + '</div>' +
        (n.editedByName ? '<div class="alert alert--info small">' + ico('pen') + ' Edited by ' + esc(n.editedByName) + ' ' + esc(H.ago(n.editedAt)) + '.' + (n.versions && n.versions.length ? ' Earlier versions: ' + n.versions.slice().reverse().map(function (v, i) { return '<button class="linklike" data-notepdf="' + n.id + '" data-ver="' + v.fileId + '">' + esc(H.fmtDate(v.at, { month: 'short', day: 'numeric' })) + (v.byName ? ' (' + esc(v.byName) + ')' : '') + '</button>'; }).join(', ') : '') + '</div>' : '') +
        (n.reviewedByName ? '<div class="alert alert--info small">' + esc((NOTE_STATUS[n.status] || [n.status])[0]) + ' by ' + esc(n.reviewedByName) + (n.reviewComment ? ': ' + esc(n.reviewComment) : '') + '</div>' : '') +
        (n.status === 'returned' ? (state.user.type === 'admin' ? '<div class="alert alert--warn small">' + ico('left') + ' This note was sent back for correction. If it is fine as it is, <b>Mark reviewed</b> (the nurse is told no correction is needed), or <b>Undo send-back</b> to put it back in To review.</div><label class="field"><span>Comment <span class="muted">(optional)</span></span><textarea class="input" id="nr-comment" rows="2" placeholder="e.g. Checked with the nurse by phone; no change needed."></textarea></label>' : '<div class="alert alert--info small">' + ico('clock') + ' Sent back: waiting for the nurse\'s correction. Only an administrator can confirm it as it is.</div>') :
        '<label class="field"><span>Comment <span class="muted">(required to send back)</span></span><textarea class="input" id="nr-comment" rows="3" placeholder="e.g. Add wound measurements; skilled note needs the patient\'s response to teaching."></textarea></label>') + '</div>' +
        '<div class="modal__foot">' + (n.status === 'returned' ? (state.user.type === 'admin' ? '<button class="btn btn--ghost" id="nr-reopen">' + ico('left') + 'Undo send-back</button><span class="grow"></span><button class="btn btn--ok" id="nr-ok">' + ico('check') + 'Mark reviewed (no correction needed)</button>' : '<span class="grow"></span><button class="btn btn--ghost" data-close>Close</button>') :
          '<button class="btn btn--ghost btn--danger" id="nr-back">' + ico('left') + 'Send back for correction</button><span class="grow"></span><button class="btn btn--ok" id="nr-ok">' + ico('check') + 'Mark reviewed</button>') + '</div>', {
        wide: true, mount: function (w, close) {
          async function go(action) { try { var cm = $('#nr-comment', w); await API.post('notes/' + n.id + '/review', { action: action, comment: cm ? cm.value : '' }); close(); toast(action === 'return' ? 'Sent back. The nurse was notified.' : action === 'reopen' ? 'Send-back undone. The note is back in To review and the nurse was told no correction is needed.' : 'Marked reviewed. The nurse was notified.', 'ok'); refreshCounts(); render(); } catch (err) { fail(err); } }
          [['#nr-ok', 'approve'], ['#nr-back', 'return'], ['#nr-reopen', 'reopen']].forEach(function (x) { var bt = $(x[0], w); if (bt) bt.onclick = function () { go(x[1]); }; });
        }
      });
    });
  } });

  /* ================================================================ profile */
  route('profile', { title: 'My profile', render: function () {
    var u = state.user;
    return '<div class="page-head"><div class="row">' + H.avatar(u.name, 'lg') + '<div><h1 style="margin:0">' + esc(u.name) + '</h1><div class="muted">' + esc(u.designation || typeLabel(u)) + ' · ' + esc(u.email) + '</div></div></div></div><div class="cards cards--2"><form class="card" id="prof"><div class="card__head"><h2>Contact details</h2></div><div class="card__body stack"><label class="field"><span>Full name</span><input class="input" name="name" value="' + esc(u.name) + '"></label><label class="field"><span>Mobile phone</span><input class="input" name="phone" value="' + esc(u.phone || '') + '"></label><div class="field"><span class="label">Caregiver code</span><b>' + (u.caregiverCode ? esc(u.caregiverCode) : '<span class="muted small">Not set yet. The office adds it.</span>') + '</b><small class="muted">Your agency ID for timesheets. Only the office can change it.</small></div><button class="btn">Save</button></div></form>' +
      '<form class="card" id="pw"><div class="card__head"><h2>Change password</h2></div><div class="card__body stack"><label class="field"><span>Current password</span><input class="input" type="password" name="currentPassword" autocomplete="current-password"></label><label class="field"><span>New password</span><input class="input" type="password" name="newPassword" minlength="8" autocomplete="new-password"></label><button class="btn">Update password</button></div></form></div>' +
      '<section class="card" style="margin-top:18px"><div class="card__head"><h2>My credentials</h2><span class="small muted">Kept by the office. Bring renewals to the office.</span></div><div id="my-creds"><div class="loading">Loading…</div></div></section>' +
      '<section class="card" style="margin-top:18px"><div class="card__head"><h2>My access</h2></div><div class="card__body"><div class="chips">' + (u.permissions.length ? u.permissions.map(function (p) { var m = MODULES.find(function (x) { return x[0] === p; }); return '<span class="badge badge--brand">' + esc(m ? m[1] : p) + '</span>'; }).join('') : '<span class="muted">No modules yet.</span>') + '</div><p class="small muted" style="margin-top:10px">Need something else? Ask your administrator.</p></div></section>' +
      '<section class="card" style="margin-top:18px"><div class="course"><div class="course__icon">' + ico('bell') + '</div><div class="grow"><b>Notifications on this device</b><div class="small muted">Alerts for new messages, calls assigned to you, leave decisions and in-services. Status: <b id="np-status">' + ({ granted: 'On', denied: 'Blocked in browser settings', 'default': 'Off', unsupported: 'Not supported here (on iPhone, install the app first)' }[notifyPermission()]) + '</b></div></div>' + (notifyPermission() === 'default' ? '<button class="btn btn--sm" id="np-on">Turn on</button>' : '') + '</div></section>' +
      '<section class="card" style="margin-top:18px"><div class="course"><div class="course__icon">' + ico('phone') + '</div><div class="grow"><b>Use the portal as an app</b><div class="small muted">Install it on your phone\'s home screen for one-tap access. On iPhone: tap Share → Add to Home Screen. On Android: tap Install.</div></div><button class="btn btn--sm" id="inst">Install</button></div></section>';
  }, mount: function () {
    $('#prof').onsubmit = async function (e) { e.preventDefault(); try { state.user = (await API.patch('me', H.formData(e.target))).user; toast('Profile saved.', 'ok'); renderShell('profile'); } catch (err) { fail(err); } };
    $('#pw').onsubmit = async function (e) { e.preventDefault(); try { await API.patch('me', H.formData(e.target)); e.target.reset(); toast('Password updated.', 'ok'); } catch (err) { fail(err); } };
    $('#inst').onclick = installApp;
    API.get('credentials').then(function (l) { var b = $('#my-creds'); if (b) b.innerHTML = l.length ? credTable(l, false) : '<div class="empty small">No credentials on file yet.</div>'; }).catch(function () { var b = $('#my-creds'); if (b) b.innerHTML = ''; });
    var np = $('#np-on'); if (np) np.onclick = function () { enableNotifications().then(function () { render(); }); };
  } });


  /* ================================================================ Form Builder (administrators) */
  var BF_TYPES = [['text', 'Short answer'], ['long', 'Long answer'], ['date', 'Date'], ['time', 'Time'], ['num', 'Number'], ['checks', 'Checkboxes (pick any)'], ['radio', 'Choice (pick one)'], ['yn', 'Yes / No'], ['check', 'Single checkbox'], ['sig', 'Signature'], ['note', 'Information text'], ['group', 'Section (a group of questions)']];
  var BF_LOCK = { pt_name: 1, visit_date: 1, visit_start: 1, visit_end: 1, sig_nurse: 1 };
  function bfSlug(x) { return String(x || '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 30) || 'x'; }
  function bfKey() { return 'q' + Math.random().toString(36).slice(2, 8); }
  function bfNew(type) {
    var f = bfKey();
    if (type === 'checks') return { t: 'checks', l: 'New question', o: [[f + '_a', 'Option A'], [f + '_b', 'Option B']], _id: f };
    if (type === 'radio') return { t: 'radio', l: 'New question', o: [[f + '_a', 'Option A'], [f + '_b', 'Option B']], _id: f };
    if (type === 'yn') return { t: 'yn', l: 'New question', y: f + '_y', n: f + '_n' };
    if (type === 'check') return { t: 'check', f: f, l: 'New checkbox' };
    if (type === 'sig') return { t: 'sig', f: f, l: 'Signature' };
    if (type === 'note') return { t: 'note', text: 'Information for the person filling in the form.', print: true };
    if (type === 'group') return { t: 'group', l: 'New section', items: [] };
    var o = { t: 'text', f: f, l: 'New question' }; if (type !== 'text') o.kind = type; if (type === 'long') o.rows = 3; return o;
  }
  function bfNewForm() {
    return [{ title: 'Visit & patient', icon: 'user', items: [{ t: 'group', l: 'Visit', items: [{ t: 'text', f: 'pt_name', l: 'Patient name', req: 1, list: 'patients' }, { t: 'text', f: 'visit_date', l: 'Visit date', kind: 'date', req: 1, def: 'today', w: 'half' }, { t: 'text', f: 'visit_start', l: 'Start time', kind: 'time', w: 'half' }, { t: 'text', f: 'visit_end', l: 'End time', kind: 'time', w: 'half' }] }] },
      { title: 'Assessment', icon: 'note', items: [{ t: 'text', f: bfKey(), l: 'Notes', kind: 'long', rows: 4 }] },
      { title: 'Signature', icon: 'pen', items: [{ t: 'sig', f: 'sig_nurse', l: 'Nurse signature', req: 1, nurse: true }, { t: 'text', f: 'sig_date', l: 'Date', kind: 'date', def: 'today', w: 'half' }] }];
  }
  function bfTypeOf(it) { return it.t === 'text' ? (it.kind || 'text') : it.t; }
  route('admin/forms', { title: 'Form builder', nav: 'admin-forms', render: async function (p, q) {
    if (state.user.type !== 'admin') return '<div class="card"><div class="empty">' + ico('lock') + '<h2>No access</h2><p>Only administrators can use the Form Builder.</p></div></div>';
    var bd = await loadBuilder(true), tab = q.tab === 'access' ? 'access' : 'forms';
    if (q.edit) return '<div id="bf-host"><div class="loading"><div class="spinner"></div><span>Opening the form…</span></div></div>';
    var head = '<div class="page-head"><div><h1>Form builder</h1><p>Make your own forms, change the questions of the designed visit notes, and choose who can write and see each note.</p></div>' + (tab === 'forms' ? '<a class="btn" href="#/admin/forms?edit=new">' + ico('plus') + 'New form</a>' : '') + '</div>' +
      '<div class="tabs"><a href="#/admin/forms" class="' + (tab === 'forms' ? 'is-active' : '') + '">Forms</a><a href="#/admin/forms?tab=access" class="' + (tab === 'access' ? 'is-active' : '') + '">' + ico('lock') + ' Who can write & see notes</a></div>';
    if (tab === 'access') {
      var des = await API.get('designations').catch(function () { return []; }), names = des.map(function (d) { return d.name; }).filter(Boolean);
      state.bfDes = names; state.bfAccess = JSON.parse(JSON.stringify(bd.access || {}));
      return head + '<section class="card"><div class="card__head"><h2>Note access</h2><button class="btn" id="acc-save">' + ico('check') + 'Save</button></div><div class="card__body stack">' +
        '<p class="small muted">Tick the designations allowed. Nothing ticked means everyone with the Visit Note / Review access can. Administrators can always do everything, and a nurse always sees her own notes.</p>' +
        '<div class="table-wrap"><table class="table table--cards"><thead><tr><th>Note</th><th>Who can write it</th><th>Who can see submitted notes</th></tr></thead><tbody>' + allNoteChoices().map(function (c) {
          var a = state.bfAccess[c[0]] || {}, chips = function (what) { return '<div class="chips">' + names.map(function (n) { return '<label class="chip-check"><input type="checkbox" data-acc="' + esc(c[0]) + '" data-what="' + what + '" value="' + esc(n) + '"' + ((a[what] || []).indexOf(n) !== -1 ? ' checked' : '') + '> ' + esc(n) + '</label>'; }).join('') + '</div>'; };
          return '<tr><td data-label="Note"><b>' + esc(c[1]) + '</b></td><td data-label="Who can write it">' + chips('write') + '</td><td data-label="Who can see submitted notes">' + chips('view') + '</td></tr>';
        }).join('') + '</tbody></table></div></div></section>';
    }
    var VN = await vnEngine(), editable = bd.editable || [];
    return head + '<section class="card"><div class="card__head"><h2>Forms made here</h2><span class="small muted">' + bd.forms.length + '</span></div>' +
      (bd.forms.length ? '<ul class="list">' + bd.forms.map(function (f) {
        var n = 0; (f.steps || []).forEach(function (st) { n += (st.items || []).length; });
        return '<li><div class="course__icon">' + ico('form') + '</div><div class="grow"><b>' + esc(f.name) + '</b> ' + (f.active ? '<span class="badge badge--ok">In use</span>' : '<span class="badge badge--muted">Hidden</span>') + '<div class="small muted">' + f.steps.length + ' steps · ' + n + ' items · changed ' + esc(H.ago(f.updatedAt)) + (f.byName ? ' by ' + esc(f.byName) : '') + '</div></div>' +
          '<div class="row vn-tactions"><a class="btn btn--sm" href="#/admin/forms?edit=' + encodeURIComponent(f.key) + '">' + ico('pen') + 'Edit</a><a class="btn btn--ghost btn--sm" href="#/assessment?type=' + encodeURIComponent(f.key) + '" target="_blank" rel="noopener">' + ico('right') + '<span class="hide-sm">Try it</span></a><button class="btn btn--ghost btn--sm" data-bf-active="' + f.id + '" data-on="' + (f.active ? 0 : 1) + '">' + (f.active ? 'Hide' : 'Show') + '</button><button class="btn btn--ghost btn--sm btn--danger" data-bf-del="' + f.id + '" aria-label="Delete">' + ico('trash') + '</button></div></li>';
      }).join('') + '</ul>' : '<div class="empty">' + ico('form') + '<div>No forms yet. <b>New form</b> starts one with the patient, visit date and times and a signature already in place.</div></div>') + '</section>' +
      '<section class="card" style="margin-top:18px"><div class="card__head"><h2>Visit notes</h2></div><ul class="list">' + editable.map(function (k) {
        var ov = bd.overrides[k];
        return '<li><div class="course__icon">' + ico(noteIcon(k)) + '</div><div class="grow"><b>' + esc(noteLabel(k)) + '</b> ' + (ov ? '<span class="badge badge--info">Changed</span>' : '<span class="badge badge--muted">Original</span>') + '<div class="small muted">' + (ov ? 'Changed ' + esc(H.ago(ov.updatedAt)) + (ov.byName ? ' by ' + esc(ov.byName) : '') : 'The questions as built in') + '</div></div>' +
          '<div class="row vn-tactions"><a class="btn btn--sm" href="#/admin/forms?edit=' + k + '">' + ico('pen') + 'Edit questions</a>' + (ov ? '<button class="btn btn--ghost btn--sm" data-bf-reset="' + k + '">Back to original</button>' : '') + '</div></li>';
      }).join('') + '</ul><div class="card__body small muted" style="padding-top:0">Optum, Infusion and the uploaded PDF forms print on a fixed paper form, so their questions can\'t be changed; their access can.</div></section>';
  }, mount: async function (root, p, q) {
    if (state.user.type !== 'admin') return;
    on(root, 'click', '[data-bf-del]', async function (e, b) { if (!(await confirmBox('Delete this form?', 'It disappears from Visit Note. Notes already submitted with it stay in Submitted Notes.', 'Delete', true))) return; try { await API.del('forms/builder/' + b.dataset.bfDel); state.builder = null; toast('Form deleted.', 'ok'); render(); } catch (err) { fail(err); } });
    on(root, 'click', '[data-bf-active]', async function (e, b) { try { await API.patch('forms/builder/' + b.dataset.bfActive, { active: b.dataset.on === '1' }); state.builder = null; render(); } catch (err) { fail(err); } });
    on(root, 'click', '[data-bf-reset]', async function (e, b) { if (!(await confirmBox('Go back to the original questions?', 'Your changes to ' + noteLabel(b.dataset.bfReset) + ' are removed. Notes already submitted are not affected.', 'Back to original', true))) return; try { await API.del('forms/overrides/' + b.dataset.bfReset); state.builder = null; toast('Back to the original questions.', 'ok'); render(); } catch (err) { fail(err); } });
    var acc = $('#acc-save', root); if (acc) acc.onclick = async function () {
      var out = {}; $$('[data-acc]', root).forEach(function (c) { if (!c.checked) return; var k = c.dataset.acc; out[k] = out[k] || { write: [], view: [] }; out[k][c.dataset.what].push(c.value); });
      try { await API.put('notes/access', { access: out }, {}); state.builder = null; toast('Note access saved.', 'ok'); } catch (err) { fail(err); }
    };
    if (q.edit) await formEditor($('#bf-host', root), q.edit);
  } });

  async function formEditor(host, key) {
    var bd = await loadBuilder(true), VN = await vnEngine(), custom = /^form:\d+$/.test(key) || key === 'new', def = null, steps, meta = {};
    if (key === 'new') { def = { name: '', desc: '' }; steps = bfNewForm(); }
    else if (custom) { def = (bd.forms || []).find(function (f) { return f.key === key; }); if (!def) { host.innerHTML = '<div class="alert alert--bad">Form not found.</div>'; return; } steps = JSON.parse(JSON.stringify(def.steps)); }
    else { var base = await VN.baseSchema(key); if (!base) { host.innerHTML = '<div class="alert alert--bad">This note can\'t be edited here.</div>'; return; } meta = base.meta || {}; steps = JSON.parse(JSON.stringify((bd.overrides[key] && bd.overrides[key].steps) || base.steps)); }
    var lock = Object.assign({}, BF_LOCK); Object.keys(meta).forEach(function (m) { if (meta[m]) lock[meta[m]] = 1; });
    var refs = [], dirty = false;
    function itemKeyOf(it) { return it.f || it.y || (it.o && it.o[0] && it.o[0][0]) || ''; }
    function locked(it) { return !!(it.f && lock[it.f]); }
    function optsText(it) { return (it.o || []).map(function (o) { return o[1]; }).join('\n'); }
    function itemHtml(it, list, i, depth) {
      var r = refs.push({ list: list, i: i, it: it }) - 1, ty = bfTypeOf(it), known = BF_TYPES.some(function (x) { return x[0] === ty; });
      var tools = '<div class="bf-tools"><button type="button" class="btn btn--ghost btn--icon btn--sm" data-bf="up" data-ref="' + r + '" aria-label="Move up">↑</button><button type="button" class="btn btn--ghost btn--icon btn--sm" data-bf="down" data-ref="' + r + '" aria-label="Move down">↓</button>' + (locked(it) ? '<span class="small muted" title="Needed by every note">' + ico('lock') + '</span>' : '<button type="button" class="btn btn--ghost btn--icon btn--sm btn--danger" data-bf="del" data-ref="' + r + '" aria-label="Remove">✕</button>') + '</div>';
      var badge = '<span class="badge badge--muted">' + esc((BF_TYPES.find(function (x) { return x[0] === ty; }) || [0, 'Special: ' + it.t])[1]) + '</span>';
      if (!known) return '<div class="bf-item bf-item--special">' + badge + ' <b>' + esc(it.l || it.text || it.t) + '</b> <span class="small muted">(kept as is; it can be moved or removed)</span>' + tools + '</div>';
      if (it.t === 'note') return '<div class="bf-item">' + badge + tools + '<textarea class="input" rows="2" data-ref="' + r + '" data-prop="text">' + esc(it.text || '') + '</textarea></div>';
      var html = '<div class="bf-item' + (it.t === 'group' ? ' bf-group' : '') + '">' + badge + tools +
        '<div class="bf-row"><input class="input" data-ref="' + r + '" data-prop="l" value="' + esc(it.l || '') + '" placeholder="Question">' +
        (it.t === 'text' ? '<select class="input bf-small" data-ref="' + r + '" data-prop="kind">' + [['text', 'Short answer'], ['long', 'Long answer'], ['date', 'Date'], ['time', 'Time'], ['num', 'Number']].map(function (k) { return '<option value="' + k[0] + '"' + ((it.kind || 'text') === k[0] ? ' selected' : '') + '>' + k[1] + '</option>'; }).join('') + '</select>' : '') +
        (it.t === 'text' || it.t === 'radio' || it.t === 'check' ? '<select class="input bf-small" data-ref="' + r + '" data-prop="w">' + [['full', 'Full width'], ['half', 'Half'], ['third', 'Third']].map(function (k) { return '<option value="' + k[0] + '"' + ((it.w || 'full') === k[0] ? ' selected' : '') + '>' + k[1] + '</option>'; }).join('') + '</select>' : '') +
        (it.t === 'text' || it.t === 'sig' ? '<label class="check bf-small"><input type="checkbox" data-ref="' + r + '" data-prop="req"' + (it.req ? ' checked' : '') + (locked(it) && it.req ? ' disabled' : '') + '> Required</label>' : '') + '</div>' +
        (it.t === 'checks' || it.t === 'radio' ? '<label class="field"><span class="small muted">Choices, one per line</span><textarea class="input" rows="3" data-ref="' + r + '" data-prop="options">' + esc(optsText(it)) + '</textarea></label>' + (it.t === 'checks' ? '<label class="check small"><input type="checkbox" data-ref="' + r + '" data-prop="other"' + (it.other ? ' checked' : '') + '> Add an "Other" choice with a box to type in</label>' : '') : '') +
        (it.t === 'text' && (it.kind || 'text') !== 'date' && (it.kind || 'text') !== 'time' ? '<input class="input bf-hint" data-ref="' + r + '" data-prop="ph" value="' + esc(it.ph || '') + '" placeholder="Hint shown in the empty box (optional)">' : '');
      if (it.t === 'group') html += '<div class="bf-children">' + (it.items || []).map(function (c, ci) { return itemHtml(c, it.items, ci, depth + 1); }).join('') + addBar(it.items, depth + 1) + '</div>';
      return html + '</div>';
    }
    function addBar(list, depth) { var r = refs.push({ list: list }) - 1; return '<div class="bf-add"><select class="input" data-bf-add="' + r + '"><option value="">＋ Add a question' + (depth ? ' to this section' : '') + '…</option>' + BF_TYPES.filter(function (x) { return !depth || x[0] !== 'group'; }).map(function (x) { return '<option value="' + x[0] + '">' + x[1] + '</option>'; }).join('') + '</select></div>'; }
    function draw() {
      refs = [];
      host.innerHTML = '<div class="page-head"><div><a href="#/admin/forms" class="small">← Form builder</a><h1>' + esc(custom ? (def.name || 'New form') : 'Edit questions: ' + noteLabel(key)) + '</h1><p>' + (custom ? 'Each step is one screen of the form. The PDF is drawn from the questions.' : 'Changes apply to new notes. Notes already submitted keep their PDF. The patient, date, visit times and signature are needed and can\'t be removed.') + '</p></div><div class="row"><button class="btn" id="bf-save">' + ico('check') + 'Save</button></div></div>' +
        (custom ? '<section class="card" style="margin-bottom:16px"><div class="card__body grid-2"><label class="field"><span>Form name</span><input class="input" id="bf-name" value="' + esc(def.name) + '" placeholder="e.g. Home Safety Check"></label><label class="field"><span>Description <span class="muted small">(optional)</span></span><input class="input" id="bf-desc" value="' + esc(def.desc || '') + '"></label></div></section>' : '') +
        steps.map(function (st, si) {
          return '<section class="card bf-step"><div class="card__head"><span class="badge badge--brand">Step ' + (si + 1) + '</span><input class="input bf-steptitle" data-step="' + si + '" value="' + esc(st.title || '') + '" placeholder="Step title"><div class="bf-tools"><button type="button" class="btn btn--ghost btn--icon btn--sm" data-step-act="up" data-step="' + si + '" aria-label="Move step up">↑</button><button type="button" class="btn btn--ghost btn--icon btn--sm" data-step-act="down" data-step="' + si + '" aria-label="Move step down">↓</button><button type="button" class="btn btn--ghost btn--icon btn--sm btn--danger" data-step-act="del" data-step="' + si + '" aria-label="Remove step">✕</button></div></div>' +
            '<div class="card__body stack">' + (st.items || []).map(function (it, ii) { return itemHtml(it, st.items, ii, 0); }).join('') + addBar(st.items, 0) + '</div></section>';
        }).join('') + '<button type="button" class="btn btn--ghost" id="bf-addstep">' + ico('plus') + 'Add a step</button>';
    }
    function hasLocked(list) { return (list || []).some(function (it) { return locked(it) || (it.items && hasLocked(it.items)); }); }
    host.addEventListener('input', function (e) {
      var el = e.target; dirty = true;
      if (el.id === 'bf-name') { def.name = el.value; return; }
      if (el.id === 'bf-desc') { def.desc = el.value; return; }
      if (el.classList.contains('bf-steptitle')) { steps[+el.dataset.step].title = el.value; return; }
      var r = refs[+el.dataset.ref]; if (!r || !el.dataset.prop) return; var it = r.it, pr = el.dataset.prop;
      if (pr === 'options') {
        var old = {}, base = itemKeyOf(it).replace(/_[^_]*$/, '') || (it._id || bfKey());
        (it.o || []).forEach(function (o) { old[o[1]] = o; });
        it.o = el.value.split('\n').map(function (x) { return x.trim(); }).filter(Boolean).map(function (lab) { return old[lab] || [base + '_' + bfSlug(lab), lab]; });
        if (it.other) it.other = [base + '_other', base + '_other_txt'];
      } else if (pr === 'req' || pr === 'other') {
        if (pr === 'req') { if (el.checked) it.req = 1; else delete it.req; }
        else { var b2 = itemKeyOf(it).replace(/_[^_]*$/, '') || bfKey(); it.other = el.checked ? [b2 + '_other', b2 + '_other_txt'] : null; }
      } else if (pr === 'kind') { if (el.value === 'text') delete it.kind; else it.kind = el.value; if (el.value === 'long') it.rows = it.rows || 3; }
      else if (pr === 'w') { if (el.value === 'full') delete it.w; else it.w = el.value; }
      else it[pr] = el.value;
    });
    host.addEventListener('change', function (e) {
      var el = e.target;
      if (el.dataset.bfAdd != null && el.value) { var r = refs[+el.dataset.bfAdd]; r.list.push(bfNew(el.value)); dirty = true; draw(); return; }
      if (el.dataset.prop === 'req' || el.dataset.prop === 'other' || el.dataset.prop === 'kind') { el.dispatchEvent(new Event('input', { bubbles: true })); if (el.dataset.prop === 'kind') draw(); }
    });
    host.addEventListener('click', async function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.bf) {
        var r = refs[+b.dataset.ref], l = r.list, i = r.i;
        if (b.dataset.bf === 'up' && i > 0) { l.splice(i - 1, 0, l.splice(i, 1)[0]); }
        if (b.dataset.bf === 'down' && i < l.length - 1) { l.splice(i + 1, 0, l.splice(i, 1)[0]); }
        if (b.dataset.bf === 'del') { if (r.it.items && hasLocked(r.it.items)) { toast('This section holds questions every note needs (patient, date, visit times or signature). Move them out first.', 'bad'); return; } l.splice(i, 1); }
        dirty = true; draw(); return;
      }
      if (b.dataset.stepAct) {
        var si = +b.dataset.step;
        if (b.dataset.stepAct === 'up' && si > 0) steps.splice(si - 1, 0, steps.splice(si, 1)[0]);
        if (b.dataset.stepAct === 'down' && si < steps.length - 1) steps.splice(si + 1, 0, steps.splice(si, 1)[0]);
        if (b.dataset.stepAct === 'del') { if (hasLocked(steps[si].items)) { toast('This step holds questions every note needs (patient, date, visit times or signature). Move them to another step first.', 'bad'); return; } if (!(await confirmBox('Remove this step?', 'The step and its questions are removed when you save.', 'Remove', true))) return; steps.splice(si, 1); }
        dirty = true; draw(); return;
      }
      if (b.id === 'bf-addstep') { steps.push({ title: 'New step', icon: 'note', items: [] }); dirty = true; draw(); return; }
      if (b.id === 'bf-save') {
        var clean = JSON.parse(JSON.stringify(steps, function (k, v) { return k === '_id' ? undefined : v; }));
        try {
          if (custom) {
            var nm = $('#bf-name', host).value.trim(); if (!nm) { toast('Give the form a name.'); return; }
            var body = { name: nm, desc: $('#bf-desc', host).value.trim(), steps: clean };
            var r2 = key === 'new' ? await API.post('forms/builder', body) : await API.patch('forms/builder/' + def.id, body);
            state.builder = null; dirty = false; toast('Form saved. It is in Visit Note now.', 'ok'); if (key === 'new') location.replace('#/admin/forms?edit=' + encodeURIComponent(r2.key));
          } else { await API.put('forms/overrides/' + key, { steps: clean }); state.builder = null; dirty = false; toast('Saved. New ' + noteLabel(key) + ' notes use these questions.', 'ok'); }
        } catch (err) { fail(err); }
      }
    });
    window.addEventListener('hashchange', function once() { window.removeEventListener('hashchange', once); }, { once: true });
    draw();
  }
  /* ================================================================ admin: users */
  route('admin/users', { title: 'Users & access', nav: 'admin-users', perm: 'users', render: async function (p, q) {
    var users = await API.get('users'), tab = q.tab || (users.some(function (u) { return u.status === 'pending'; }) ? 'pending' : 'active'), term = (q.q || '').toLowerCase();
    var shown = users.filter(function (u) { return (tab === 'all' || u.status === tab) && (!term || (u.name + u.email + u.designation + ' ' + (u.caregiverCode || '')).toLowerCase().indexOf(term) !== -1); });
    return '<div class="page-head"><div><h1>Users &amp; access</h1><p>Approve accounts, set designations and control what each person can open.</p></div><button class="btn" id="invite">' + ico('plus') + 'Add user</button></div><div class="tabs">' + [['pending', 'Waiting approval'], ['active', 'Active'], ['unverified', 'Unverified email'], ['suspended', 'Suspended'], ['rejected', 'Rejected'], ['all', 'All']].map(function (t) { var n = users.filter(function (u) { return t[0] === 'all' || u.status === t[0]; }).length; return '<a href="#/admin/users?tab=' + t[0] + '" class="' + (tab === t[0] ? 'is-active' : '') + '">' + t[1] + ' (' + n + ')</a>'; }).join('') + '</div>' +
      '<section class="card"><div class="card__head"><form id="u-search" class="grow"><input class="input" name="q" placeholder="Search name, email or designation" value="' + esc(q.q || '') + '"></form></div>' + (shown.length ? '<div class="table-wrap"><table class="table table--cards"><thead><tr><th>Name</th><th>Type</th><th>Designation</th><th>Access</th><th>Status</th><th></th></tr></thead><tbody>' + shown.map(function (u) {
        return '<tr><td data-label="Name"><div class="row" style="gap:10px;flex-wrap:nowrap">' + H.avatar(u.name, 'sm') + '<div><b>' + esc(u.name) + '</b><div class="small muted">' + esc(u.email) + '</div></div></div></td><td data-label="Type">' + esc(typeLabel(u)) + '</td><td data-label="Designation">' + esc(u.designation || '—') + '</td><td data-label="Access"><span class="small">' + (u.type === 'admin' ? 'Everything' : u.permissions.length + ' modules') + (u.customPermissions ? ' <span class="badge badge--brand">custom</span>' : '') + '</span></td><td data-label="Status">' + H.badge(u.status) + '</td><td class="nowrap">' + (u.status === 'pending' ? '<button class="btn btn--ok btn--sm" data-approve="' + u.id + '">Approve</button> ' : '') + '<button class="btn btn--ghost btn--sm" data-user="' + u.id + '">Manage</button></td></tr>';
      }).join('') + '</tbody></table></div>' : '<div class="empty">' + ico('users') + '<div>No users here.</div></div>') + '</section><script type="application/json" id="users-json">' + JSON.stringify(users).replace(/</g, '\\u003c') + '</script>';
  }, mount: async function (root, p, q) {
    var users = JSON.parse($('#users-json').textContent), des = await API.get('designations');
    $('#u-search').onsubmit = function (e) { e.preventDefault(); go('#/admin/users?tab=' + (q.tab || 'all') + '&q=' + encodeURIComponent(e.target.q.value)); };
    on(root, 'click', '[data-approve]', async function (e, b) { await API.patch('users/' + b.dataset.approve, { status: 'active' }); toast('Account approved. The user was emailed.', 'ok'); refreshCounts(); render(); });
    on(root, 'click', '[data-user]', function (e, b) { userEditor(users.find(function (u) { return u.id === +b.dataset.user; }), des); });
    $('#invite').onclick = function () { addUserModal(des); };
  } });
  /* A strong password that is easy to read out (no 0/O or 1/l/I). */
  function makePassword() {
    var A = 'ABCDEFGHJKMNPQRSTUVWXYZ', a = 'abcdefghjkmnpqrstuvwxyz', d = '23456789', all = A + a + d, r = new Uint32Array(12), out = [];
    crypto.getRandomValues(r);
    out.push(A[r[0] % A.length], a[r[1] % a.length], d[r[2] % d.length]);
    for (var i = 3; i < 12; i++) out.push(all[r[i] % all.length]);
    for (var j = out.length - 1; j > 0; j--) { var k = r[j] % (j + 1), t = out[j]; out[j] = out[k]; out[k] = t; }
    return out.join('');
  }
  function pwField(id, label, hint) {
    return '<label class="field"><span>' + label + '</span><div class="pw-row"><input class="input" id="' + id + '" type="password" autocomplete="new-password" placeholder="At least 8 characters"><button type="button" class="btn btn--ghost btn--sm" data-pw-show="' + id + '">Show</button><button type="button" class="btn btn--ghost btn--sm" data-pw-gen="' + id + '">Generate</button></div>' + (hint ? '<small class="muted">' + hint + '</small>' : '') + '</label>';
  }
  function bindPw(w) {
    on(w, 'click', '[data-pw-show]', function (e, b) { var i = $('#' + b.dataset.pwShow, w); i.type = i.type === 'password' ? 'text' : 'password'; b.textContent = i.type === 'password' ? 'Show' : 'Hide'; });
    on(w, 'click', '[data-pw-gen]', function (e, b) { var i = $('#' + b.dataset.pwGen, w); i.value = makePassword(); i.type = 'text'; var sb = $('[data-pw-show="' + b.dataset.pwGen + '"]', w); if (sb) sb.textContent = 'Hide'; i.select(); });
  }
  function addUserModal(des) {
    var admin = state.user.type === 'admin';
    modal('Add user', '<form class="modal__body stack" id="inv"><div class="grid-2"><label class="field"><span>Full name</span><input class="input" name="name" required autocomplete="off"></label><label class="field"><span>Email</span><input class="input" type="email" name="email" required autocomplete="off"></label>' +
      '<label class="field"><span>Phone <span class="muted">(optional)</span></span><input class="input" type="tel" name="phone" autocomplete="off"></label><span></span>' +
      '<label class="field"><span>Type</span><select class="input" name="type" id="inv-type"><option value="office">Office</option><option value="field">Field staff</option>' + (admin ? '<option value="admin">Administrator</option>' : '') + '</select></label><label class="field"><span>Designation</span><select class="input" name="designation" id="inv-des"></select></label></div>' +
      '<div class="field"><span class="label">How will they sign in?</span><div class="stack" style="gap:8px;margin-top:6px"><label class="check check--box"><input type="radio" name="how" value="link" checked><span><b>Email them a link to set their own password</b><small>The link works for 7 days. Their account is active right away.</small></span></label>' +
      (admin ? '<label class="check check--box"><input type="radio" name="how" value="pw"><span><b>Set a password now</b><small>Give it to them in person. It is never emailed.</small></span></label>' : '') + '</div></div>' +
      (admin ? '<div id="inv-pw" hidden>' + pwField('inv-pass', 'Password', 'They can change it later in My profile.') + '<label class="check" style="margin-top:8px"><input type="checkbox" id="inv-notify" checked> Email them that their account is ready (without the password)</label></div>' : '') +
      '</form><div class="modal__foot"><button class="btn btn--ghost" data-close>Cancel</button><button class="btn" id="inv-go">' + ico('plus') + 'Add user</button></div>', {
      mount: function (w, close) {
        function sync() { var t = $('#inv-type', w).value; $('#inv-des', w).innerHTML = t === 'admin' ? '<option>Administrator</option>' : des.filter(function (d) { return d.type === t; }).map(function (d) { return '<option>' + esc(d.name) + '</option>'; }).join(''); }
        $('#inv-type', w).onchange = sync; sync(); bindPw(w);
        $$('input[name=how]', w).forEach(function (r) { r.onchange = function () { var bx = $('#inv-pw', w); if (bx) bx.hidden = $('input[name=how]:checked', w).value !== 'pw'; }; });
        $('#inv-go', w).onclick = async function () {
          var f = $('#inv', w); if (!f.reportValidity()) return;
          var d = H.formData(f), setPw = d.how === 'pw'; delete d.how;
          if (setPw) { d.password = $('#inv-pass', w).value; d.notify = $('#inv-notify', w).checked; if (d.password.length < 8) { toast('The password must be at least 8 characters.', 'bad'); return; } }
          var btn = this; btn.disabled = true;
          try { await API.post('users', d); close(); toast(setPw ? d.name + ' was added. Give them their password in person.' : d.name + ' was added and emailed a link to set a password.', 'ok'); render(); } catch (e) { fail(e); btn.disabled = false; }
        };
      }
    });
  }
  function permMatrix(selected, disabled) {
    var groups = {}; MODULES.forEach(function (m) { (groups[m[2]] = groups[m[2]] || []).push(m); });
    return Object.keys(groups).map(function (g) { return '<div class="perm-group"><h4>' + esc(g) + '</h4><div class="perm-grid">' + groups[g].map(function (m) { return '<label class="perm"><input type="checkbox" name="perm" value="' + m[0] + '"' + (selected.indexOf(m[0]) !== -1 ? ' checked' : '') + (disabled ? ' disabled' : '') + '><span><b>' + esc(m[1]) + '</b><small>' + esc(m[3]) + '</small></span></label>'; }).join('') + '</div></div>'; }).join('');
  }
  var CONFIRM_WORD = 'DELETE';
  function typeToConfirm(w, btn) { var i = $('#confirm-word', w); btn.disabled = true; i.oninput = function () { btn.disabled = i.value.trim().toUpperCase() !== CONFIRM_WORD; }; }
  async function clearPersonData(u) {
    var c; try { c = await API.get('users/' + u.id + '/data'); } catch (e) { fail(e); return; }
    modal('Clear ' + u.name + '\'s data', '<div class="modal__body stack"><p>Choose what to remove for <b>' + esc(u.name) + '</b>. Their account stays.</p>' +
      ['personal', 'training', 'care'].map(function (g) { return '<label class="check check--box"><input type="checkbox" name="grp" value="' + g + '"' + (g !== 'care' ? ' checked' : '') + '><span><b>' + esc({ personal: 'Personal', training: 'Training & application', care: 'Patient-care records' }[g]) + ' <span class="badge badge--muted">' + c[g].count + '</span></b><small>' + esc(c[g].label) + '</small></span></label>'; }).join('') +
      '<div class="alert alert--warn small">Duty sheets, case notes and call logs are care records. New York requires agencies to keep them for at least 6 years, so leave that box unticked unless they were entered by mistake.</div>' +
      '<label class="field"><span>Type <b>' + CONFIRM_WORD + '</b> to confirm</span><input class="input" id="confirm-word" autocomplete="off"></label></div><div class="modal__foot"><button class="btn btn--ghost" data-close>Cancel</button><button class="btn btn--red" id="clear-go">' + ico('trash') + 'Clear data</button></div>', {
      mount: function (w, close) {
        var go = $('#clear-go', w); typeToConfirm(w, go);
        go.onclick = async function () { var groups = $$('input[name=grp]:checked', w).map(function (i) { return i.value; }); if (!groups.length) { toast('Tick at least one box.'); return; } try { var r = await API.post('users/' + u.id + '/clear', { groups: groups }); close(); toast(r.deleted + ' record' + (r.deleted === 1 ? '' : 's') + ' cleared for ' + u.name + '.', 'ok'); refreshCounts(); render(); } catch (e) { fail(e); } };
      }
    });
  }
  function deletePerson(u) {
    modal('Delete ' + u.name, '<div class="modal__body stack"><p>This permanently deletes <b>' + esc(u.name) + '</b> (' + esc(u.email) + ') and their personal and training data: clock punches, leave, chats, tasks, notifications, in-services and job application. They can\'t sign in again.</p>' +
      '<label class="check check--box"><input type="checkbox" id="del-care"><span><b>Also delete their patient-care records</b><small>Duty sheets, case notes and calls they logged. Usually keep these: New York requires 6 years.</small></span></label>' +
      '<p class="small muted">To keep their history instead, set their status to <b>suspended</b>.</p><label class="field"><span>Type <b>' + CONFIRM_WORD + '</b> to confirm</span><input class="input" id="confirm-word" autocomplete="off"></label></div><div class="modal__foot"><button class="btn btn--ghost" data-close>Cancel</button><button class="btn btn--red" id="del-go">' + ico('trash') + 'Delete user</button></div>', {
      mount: function (w, close) {
        var go = $('#del-go', w); typeToConfirm(w, go);
        go.onclick = async function () { try { await API.del('users/' + u.id, { includeCare: $('#del-care', w).checked }); close(); toast(u.name + ' was deleted.', 'ok'); refreshCounts(); render(); } catch (e) { fail(e); } };
      }
    });
  }
  function userEditor(u, des) {
    var isAdmin = u.type === 'admin';
    var canPw = state.user.type === 'admin', lockAdmin = isAdmin && state.user.type !== 'admin' && u.id !== state.user.id;
    modal('Manage ' + u.name, '<form class="modal__body stack" id="ue">' +
      '<div class="ue-sec"><h3>Profile</h3><div class="grid-3"><label class="field"><span>Full name</span><input class="input" name="name" value="' + esc(u.name) + '" required' + (lockAdmin ? ' disabled' : '') + '></label><label class="field"><span>Email <span class="muted small">(they sign in with it)</span></span><input class="input" type="email" name="email" value="' + esc(u.email) + '" required' + (lockAdmin ? ' disabled' : '') + '></label><label class="field"><span>Phone</span><input class="input" type="tel" name="phone" value="' + esc(u.phone || '') + '"' + (lockAdmin ? ' disabled' : '') + '></label></div></div>' +
      '<div class="ue-sec"><h3>Password</h3>' + (lockAdmin ? '<p class="small muted">Only an administrator can change another administrator\'s password.</p>' :
        (canPw ? pwField('ue-pass', 'New password <span class="muted small">(leave empty to keep the current one)</span>', 'Saving signs them out on every device. They get an email that it changed; the password itself is never emailed.') : '<p class="small muted">Only administrators can type a new password. You can email them a link to set one.</p>') +
        '<button type="button" class="btn btn--ghost btn--sm" id="ue-reset" style="align-self:flex-start">' + ico('mail') + 'Email a reset link instead</button>') + '</div>' +
      '<h3 class="ue-h">Access</h3><div class="grid-3"><label class="field"><span>Status</span><select class="input" name="status">' + ['active', 'pending', 'suspended', 'rejected'].map(function (s) { return '<option' + (u.status === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') + (u.status === 'unverified' ? '<option selected disabled>unverified</option>' : '') + '</select></label><label class="field"><span>Type</span><select class="input" name="type" id="ue-type">' + ['office', 'field', 'applicant'].concat(state.user.type === 'admin' ? ['admin'] : []).map(function (t) { return '<option value="' + t + '"' + (u.type === t ? ' selected' : '') + '>' + typeLabel({ type: t }) + '</option>'; }).join('') + '</select></label><label class="field"><span>Designation</span><select class="input" name="designation" id="ue-des"></select></label></div>' +
      '<label class="field" style="max-width:300px"><span>Caregiver code</span><input class="input" name="caregiverCode" value="' + esc(u.caregiverCode || '') + '" placeholder="e.g. CG1001" autocomplete="off"><small class="muted">Matches timesheets imported in the Timesheet Center to this person.</small></label>' +
      '<label class="check" style="margin:-4px 0 12px"><input type="checkbox" id="ue-rn"' + (u.isRn ? ' checked' : '') + '> Registered nurse (RN) <span class="muted small">— can be chosen as the nurse for in-services and sign reviews, whatever the account type (an administrator can be an RN too)</span></label>' +
      '<div class="field"><span class="label">Module access</span><label class="check" style="margin:6px 0 12px"><input type="checkbox" id="ue-custom"' + (u.customPermissions ? ' checked' : '') + (isAdmin ? ' disabled' : '') + '> Customize for this person <span class="muted small">(otherwise uses the designation\'s defaults)</span></label><div id="ue-perms"></div></div><div class="field" id="ue-sched-wrap"><span class="label">Work schedule <span class="muted small">(office time inside it is approved automatically)</span></span><label class="check" style="margin:6px 0 10px"><input type="checkbox" id="ue-sched-own"' + (u.schedule ? ' checked' : '') + '> Different from the office schedule</label><div id="ue-sched"' + (u.schedule ? '' : ' hidden') + '>' + schedFields(u.schedule, 'u') + '</div></div><p class="small muted">Account created ' + esc(H.fmtDate(u.createdAt)) + ' · Email ' + (u.emailVerified ? 'verified' : 'not verified') + '</p>' +
      (can('delete_records') && (!isAdmin || state.user.type === 'admin') && u.id !== state.user.id ? '<div class="danger-zone"><div><b>Clear data or delete this person</b><div class="small muted">Removes what they entered. The audit log is always kept.</div></div><div class="row"><button type="button" class="btn btn--ghost btn--sm btn--danger" id="ue-clear">' + ico('trash') + 'Clear data…</button><button type="button" class="btn btn--sm btn--red" id="ue-delete">' + ico('trash') + 'Delete user…</button></div></div>' : '') + '</form><div class="modal__foot"><button class="btn btn--ghost" data-close>Cancel</button><button class="btn" id="ue-save">Save changes</button></div>', {
      wide: true, mount: function (w, close) {
        var type = $('#ue-type', w), dsel = $('#ue-des', w), custom = $('#ue-custom', w);
        function syncDes() { var t = type.value; dsel.innerHTML = t === 'admin' ? '<option>Administrator</option>' : t === 'applicant' ? '<option value="">—</option>' : des.filter(function (d) { return d.type === t; }).map(function (d) { return '<option' + (d.name === u.designation ? ' selected' : '') + '>' + esc(d.name) + '</option>'; }).join(''); }
        function syncPerms() {
          var t = type.value, defaults = t === 'admin' ? MODULES.map(function (m) { return m[0]; }) : ((des.find(function (d) { return d.name === dsel.value; }) || {}).permissions || []);
          var sel = custom.checked && t !== 'admin' ? (u.customPermissions ? u.permissions : defaults) : defaults;
          $('#ue-perms', w).innerHTML = permMatrix(sel, !custom.checked || t === 'admin' || t === 'applicant');
        }
        function syncSched() { $('#ue-sched-wrap', w).hidden = type.value !== 'office'; }
        $('#ue-sched-own', w).onchange = function () { $('#ue-sched', w).hidden = !this.checked; };
        type.onchange = function () { syncDes(); syncPerms(); syncSched(); }; dsel.onchange = syncPerms; custom.onchange = syncPerms; syncDes(); syncPerms(); syncSched();
        bindPw(w);
        var ur = $('#ue-reset', w); if (ur) ur.onclick = async function () { ur.disabled = true; try { var r = await API.post('users/' + u.id + '/reset-link'); toast('A link to set a new password was emailed to ' + r.email + '.', 'ok'); } catch (e) { fail(e); } ur.disabled = false; };
        var uc = $('#ue-clear', w); if (uc) uc.onclick = function () { close(); clearPersonData(u); };
        var ud = $('#ue-delete', w); if (ud) ud.onclick = function () { close(); deletePerson(u); };
        $('#ue-save', w).onclick = async function () {
          var d = H.formData($('#ue', w)); delete d.perm; ['uday', 'ustart', 'uend'].forEach(function (k) { delete d[k]; });
          d.isRn = $('#ue-rn', w).checked;
          d.schedule = type.value === 'office' && $('#ue-sched-own', w).checked ? readSched(w, 'u') : null;
          if (d.schedule && !d.schedule.days.length) { toast('Pick at least one work day.'); return; }
          d.permissions = custom.checked && type.value !== 'admin' ? $$('input[name=perm]:checked', w).map(function (i) { return i.value; }) : null;
          var np = $('#ue-pass', w); if (np && np.value) { if (np.value.length < 8) { toast('The new password must be at least 8 characters.', 'bad'); np.focus(); return; } d.password = np.value; }
          if (lockAdmin) { delete d.name; delete d.email; delete d.phone; }
          else if (!String(d.name || '').trim() || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email || '')) { toast('Enter a name and a valid email.', 'bad'); return; }
          try { await API.patch('users/' + u.id, d); close(); toast(d.password ? 'Saved. The new password works now; give it to ' + u.name + ' in person.' : 'Saved.', 'ok'); if (u.id === state.user.id) state.user = (await API.get('me')).user; refreshCounts(); render(); } catch (e) { fail(e); }
        };
      }
    });
  }

  /* ================================================================ admin: designations */
  route('admin/designations', { title: 'Designations', nav: 'admin-designations', perm: 'users', render: async function () {
    var des = await API.get('designations');
    return '<div class="page-head"><div><h1>Designations</h1><p>Job titles and the access each one gets by default. You can still customize individual users.</p></div><button class="btn" id="new-des">' + ico('plus') + 'New designation</button></div>' + ['office', 'field'].map(function (t) {
      return '<section class="card" style="margin-bottom:18px"><div class="card__head"><h2>' + (t === 'office' ? 'Office designations' : 'Field designations') + '</h2></div><ul class="list">' + des.filter(function (d) { return d.type === t; }).map(function (d) { return '<li><div class="course__icon">' + ico('tag') + '</div><div class="grow"><b>' + esc(d.name) + '</b><div class="small muted">' + d.permissions.map(function (p) { var m = MODULES.find(function (x) { return x[0] === p; }); return m ? m[1] : p; }).join(' · ') + '</div></div><button class="btn btn--ghost btn--sm" data-des="' + d.id + '">Edit</button></li>'; }).join('') + '</ul></section>';
    }).join('') + '<script type="application/json" id="des-json">' + JSON.stringify(des).replace(/</g, '\\u003c') + '</script>';
  }, mount: function (root) {
    var des = JSON.parse($('#des-json').textContent);
    function editor(d) {
      d = d || { name: '', type: 'office', permissions: ['chat', 'calendar'] };
      modal(d.id ? 'Edit ' + d.name : 'New designation', '<form class="modal__body stack" id="de"><div class="grid-2"><label class="field"><span>Name</span><input class="input" name="name" value="' + esc(d.name) + '" required></label><label class="field"><span>Type</span><select class="input" name="type"><option value="office">Office</option><option value="field"' + (d.type === 'field' ? ' selected' : '') + '>Field</option></select></label></div><div class="field"><span class="label">Default access</span>' + permMatrix(d.permissions) + '</div></form><div class="modal__foot">' + (d.id ? '<button class="btn btn--ghost" id="de-del" style="margin-right:auto">Delete</button>' : '') + '<button class="btn btn--ghost" data-close>Cancel</button><button class="btn" id="de-save">Save</button></div>', {
        wide: true, mount: function (w, close) {
          $('#de-save', w).onclick = async function () { var f = H.formData($('#de', w)); var body = { name: f.name, type: f.type, permissions: $$('input[name=perm]:checked', w).map(function (i) { return i.value; }) }; try { if (d.id) await API.patch('designations/' + d.id, body); else await API.post('designations', body); close(); toast('Saved.', 'ok'); render(); } catch (e) { fail(e); } };
          var del = $('#de-del', w); if (del) del.onclick = async function () { try { await API.del('designations/' + d.id); close(); render(); } catch (e) { fail(e); } };
        }
      });
    }
    $('#new-des').onclick = function () { editor(); };
    on(root, 'click', '[data-des]', function (e, b) { editor(des.find(function (d) { return d.id === +b.dataset.des; })); });
  } });

  /* ================================================================ admin: email & API */
  var TEMPLATES = [['verify', 'Email verification', 'Sent when someone creates an account (required for sign-up to work)'], ['password_reset', 'Password reset', 'Forgot-password links and invitations'], ['signup_admin', 'New account alert (to admin)', 'When a verified account is waiting for approval'], ['account_decision', 'Account approved / rejected', 'Tells the user the outcome'], ['application_received', 'Application received', 'Confirmation to applicant + alert to admin'], ['application_decision', 'Application decision', 'Hire or reject message'], ['time_decision', 'Time approved / rejected', 'When a manager decides on hours'], ['shift_assigned', 'Shift scheduled', 'When a shift is added for an employee'], ['inservice_assigned', 'In-service assigned', 'When training is published or a nurse assigns it'], ['leave_request', 'Leave request (to managers)', 'When an office employee requests time off'], ['leave_decision', 'Leave approved / rejected', 'Tells the employee the outcome'], ['call_assigned', 'Call assigned', 'When a logged call is assigned to someone'], ['task_assigned', 'Task assigned', 'When someone assigns you a task'], ['task_reminder', 'Task reminders', 'Daily reminder for tasks due tomorrow or overdue (WordPress)'], ['credential_reminder', 'Credential reminders', 'Staff licenses and certificates expiring in 30, 14, 7 and 1 day(s) (WordPress)'], ['timesheet_assigned', 'Timesheet assigned', 'When the office prepares a duty sheet for you to sign'], ['note_assigned', 'Visit note assigned', 'When the office assigns you a visit note or template to complete'], ['new_post', 'New staff post', 'Emails every staff member when a staff post is published']];
  route('admin/email', { title: 'Email & API', nav: 'admin-email', perm: 'settings', render: async function () {
    var s = await API.get('settings/email'), log = await API.get('emails');
    return '<div class="page-head"><div><h1>Email &amp; API</h1><p>Choose how the portal sends emails (your mail server, Resend or the web server), and which emails are sent.</p></div></div><form id="em" class="stack"><section class="card"><div class="card__head"><h2>Delivery</h2>' + (s.provider === 'resend' && s.resendKeySet ? '<span class="badge badge--ok">Resend connected</span>' : '') + '</div><div class="card__body stack">' +
      '<div class="acct-types" style="grid-template-columns:repeat(auto-fit,minmax(220px,1fr));display:grid"><label class="acct-type"><input type="radio" name="provider" value="smtp"' + (s.provider === 'smtp' ? ' checked' : '') + '><span><b>Your mail server (SMTP)</b><span class="small muted">Sends through your real mailbox (Google Workspace, Microsoft 365, GoDaddy…). Fixes mail to @chcsny.com addresses</span></span></label><label class="acct-type"><input type="radio" name="provider" value="resend"' + (s.provider === 'resend' ? ' checked' : '') + '><span><b>Resend API</b><span class="small muted">Reliable delivery service with your own domain</span></span></label><label class="acct-type"><input type="radio" name="provider" value="wordpress"' + (s.provider !== 'resend' && s.provider !== 'smtp' ? ' checked' : '') + '><span><b>WordPress mail</b><span class="small muted">The web server sends it; often lost for addresses on the site\'s own domain</span></span></label></div>' +
      '<fieldset class="smtp-box" id="smtp-box"' + (s.provider === 'smtp' ? '' : ' hidden') + '><legend>Mail server (SMTP)</legend><div class="grid-2"><label class="field"><span>Server</span><input class="input" name="smtpHost" value="' + esc(s.smtpHost || '') + '" placeholder="smtp.gmail.com / smtp.office365.com / smtpout.secureserver.net"></label><label class="field"><span>Port and security</span><div class="row" style="gap:6px;flex-wrap:nowrap"><input class="input" name="smtpPort" inputmode="numeric" value="' + esc(s.smtpPort || 587) + '" style="max-width:100px"><select class="input" name="smtpSecure"><option value="tls"' + (s.smtpSecure === 'tls' ? ' selected' : '') + '>TLS (port 587)</option><option value="ssl"' + (s.smtpSecure === 'ssl' ? ' selected' : '') + '>SSL (port 465)</option><option value="none"' + (s.smtpSecure === 'none' ? ' selected' : '') + '>None</option></select></div></label>' +
      '<label class="field"><span>Username (the full mailbox address)</span><input class="input" name="smtpUser" autocomplete="off" value="' + esc(s.smtpUser || '') + '" placeholder="portal@chcsny.com"></label><label class="field"><span>Password</span><input class="input" name="smtpPass" type="password" autocomplete="new-password" placeholder="' + (s.smtpPassSet ? '•••••••• (saved — type to replace)' : 'Mailbox or app password') + '"' + (s.smtpPassInConfig ? ' disabled' : '') + '></label></div>' +
      '<p class="small muted">Google Workspace: smtp.gmail.com, 587 TLS, with an <b>app password</b>. Microsoft 365: smtp.office365.com, 587 TLS. GoDaddy email: smtpout.secureserver.net, 465 SSL. Set <b>From email</b> below to the same mailbox. The password is stored on the server and never shown again' + (s.smtpPassInConfig ? '; it is set in wp-config.php' : ' (or put it in wp-config.php as CHCS_SMTP_PASSWORD)') + '.</p></fieldset>' +
      '<div class="grid-2"><label class="field full"><span>Resend API key</span><input class="input" name="resendKey" type="password" autocomplete="off" placeholder="' + (s.resendKeySet ? esc(s.resendKey) + ' (saved — type to replace)' : 're_…') + '"><span class="small muted">Create one at resend.com → API Keys, and verify your sending domain (e.g. chcsny.com) there first. The key is stored on the server and never shown again.</span></label>' +
      '<label class="field"><span>From name</span><input class="input" name="fromName" value="' + esc(s.fromName) + '"></label><label class="field"><span>From email</span><input class="input" name="fromEmail" type="email" value="' + esc(s.fromEmail) + '"></label><label class="field"><span>Reply-to</span><input class="input" name="replyTo" type="email" value="' + esc(s.replyTo) + '"></label><label class="field"><span>Admin alerts go to</span><input class="input" name="adminEmail" type="email" value="' + esc(s.adminEmail) + '"></label></div>' +
      '<div class="row">' + (s.resendKeySet ? '<button type="button" class="btn btn--ghost btn--sm" id="clear-key">Disconnect Resend key</button>' : '') + '</div></div></section>' +
      '<section class="card"><div class="card__head"><h2>Automatic emails</h2></div><div class="card__body"><div class="perm-grid">' + TEMPLATES.map(function (t) { return '<label class="perm"><input type="checkbox" name="tpl_' + t[0] + '"' + (s.templates[t[0]] !== false ? ' checked' : '') + '><span><b>' + esc(t[1]) + '</b><small>' + esc(t[2]) + '</small></span></label>'; }).join('') + '</div></div></section>' +
      '<div class="row"><button class="btn btn--lg">Save settings</button><input class="input" id="test-to" placeholder="Send a test to…" style="max-width:260px" value="' + esc(state.user.email) + '"><button type="button" class="btn btn--ghost" id="test">Send test email</button></div></form>' +
      '<section class="card" style="margin-top:18px"><div class="card__head"><h2>Recent emails</h2><span class="small muted">Last 200</span></div>' + (log.length ? '<div class="table-wrap"><table class="table table--cards"><thead><tr><th>When</th><th>To</th><th>Subject</th><th>Via</th><th>Status</th></tr></thead><tbody>' + log.slice(0, 50).map(function (e) { return '<tr><td data-label="When">' + esc(H.ago(e.createdAt)) + '</td><td data-label="To">' + esc(e.to) + '</td><td data-label="Subject">' + esc(e.subject) + '</td><td data-label="Via" class="small">' + esc(e.provider) + '</td><td data-label="Status" class="small">' + esc(e.status) + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<div class="empty">No emails sent yet.</div>') + '</section>';
  }, mount: function () {
    var f = $('#em');
    f.onsubmit = async function (e) { e.preventDefault(); var d = H.formData(f), body = { provider: d.provider, fromName: d.fromName, fromEmail: d.fromEmail, replyTo: d.replyTo, adminEmail: d.adminEmail, smtpHost: d.smtpHost || '', smtpPort: d.smtpPort || 587, smtpSecure: d.smtpSecure || 'tls', smtpUser: d.smtpUser || '', templates: {} }; if (d.resendKey) body.resendKey = d.resendKey; if (d.smtpPass) body.smtpPass = d.smtpPass; TEMPLATES.forEach(function (t) { body.templates[t[0]] = !!d['tpl_' + t[0]]; }); try { await API.put('settings/email', body); toast('Email settings saved.', 'ok'); render(); } catch (err) { fail(err); } };
    $('#test').onclick = async function () { try { var r = await API.post('settings/email/test', { to: $('#test-to').value }); toast(r.message || 'Test email sent.', 'ok'); render(); } catch (err) { fail(err); } };
    var c = $('#clear-key'); if (c) c.onclick = async function () { await API.put('settings/email', { clearResendKey: true, provider: 'wordpress' }); toast('Resend key removed.'); render(); };
    $$('input[name=provider]', f).forEach(function (r) { r.onchange = function () { $('#smtp-box', f).hidden = $('input[name=provider]:checked', f).value !== 'smtp'; }; });
  } });

  /* ================================================================ admin: training setup */
  route('admin/training', { title: 'In-service Center', nav: 'admin-training', perm: 'training_manage', render: async function (p, q) {
    var tab = q.tab || 'assign', head = '<div class="page-head"><div><h1>In-service Center</h1><p>Assign in-services to employees with due dates, build quizzes and orientation, set the nursing supervisor and instructor, and track completion.</p></div></div><div class="tabs">' + [['assign', 'Assign & track'], ['inservices', 'Quizzes'], ['orientation', 'Orientation'], ['names', 'Supervisor & instructor'], ['report', 'Completion report']].map(function (t) { return '<a href="#/admin/training?tab=' + t[0] + '" class="' + (tab === t[0] ? 'is-active' : '') + '">' + t[1] + '</a>'; }).join('') + '</div>';
    if (tab === 'names') {
      var tn = await trainingNames(true), dn = await API.get('nurse').catch(function () { return null; });
      return head + '<section class="card"><div class="card__head"><h2>Nursing supervisor & instructor</h2></div><form class="card__body stack" id="names-form" style="max-width:640px">' +
        '<label class="field"><span>Nursing supervisor name</span><input class="input" name="supervisorName" value="' + esc(tn.supervisorName || '') + '" placeholder="' + esc(nurseFull(dn) || 'e.g. Janette Powell, RN, MS') + '"><small class="muted">Printed as the nursing / RN supervisor on every training record and certificate. Leave blank to use the Nursing Supervisor' + (dn ? ' (' + esc(nurseFull(dn)) + ')' : '') + '.</small></label>' +
        '<label class="field"><span>Instructor name</span><input class="input" name="instructorName" value="' + esc(tn.instructorName || '') + '" placeholder="e.g. Nadia Pierre, RN"><small class="muted">Signs the certificate as the instructor. When an in-service is assigned with a nurse for questions, that nurse is the instructor instead. Leave blank to use the nursing supervisor.</small></label>' +
        '<p class="small muted">Both names can be changed on each submission in In-service review before it is signed.</p>' +
        '<div class="row"><button class="btn">' + ico('check') + 'Save</button></div></form></section>';
    }
    if (tab === 'assign') {
      var asg = await API.get('inservices/assignments'), f = q.f || 'open';
      var shownA = asg.filter(function (a) { return f === 'all' || (f === 'open' ? a.status !== 'completed' : f === 'overdue' ? a.overdue : a.status === 'completed'); });
      return head + '<section class="card" style="margin-bottom:18px"><div class="card__head"><h2>Assign an in-service</h2></div><form class="card__body stack" id="assign-form">' +
        '<div class="grid-3"><label class="field"><span>In-service</span><select class="input" name="what" required><optgroup label="Training Center">' + (window.CHCS_CENTER || []).map(function (c) { return '<option value="c:' + c[0] + '">' + esc(c[1]) + '</option>'; }).join('') + '</optgroup><optgroup label="Portal quizzes" id="quiz-opts"></optgroup></select></label><label class="field"><span>Due date</span><input class="input" type="date" name="dueDate" value="' + H.addDays(H.ymd(), 14) + '" required></label><label class="field"><span>Nurse for questions</span><select class="input" name="nurseId" id="nurse-sel"></select></label></div>' +
        '<div class="grid-2"><label class="field"><span>Instructor <span class="muted small">(signs the certificate)</span></span><select class="input" name="instructorName" id="ins-sel"></select></label><label class="field"><span>Nursing supervisor</span><select class="input" name="supervisorName" id="sup-sel"></select></label></div>' +
        '<div class="field"><span class="label">Employees</span><div class="row" style="margin-bottom:8px"><input class="input" id="emp-q" placeholder="Search name or designation" style="max-width:280px;min-height:38px"><button type="button" class="btn btn--ghost btn--sm" data-pick="field">Select all field staff</button><button type="button" class="btn btn--ghost btn--sm" data-pick="none">Clear</button></div><div class="perm-grid" id="emp-list" style="max-height:280px;overflow:auto"></div></div>' +
        '<div class="row"><button class="btn">' + ico('send') + 'Assign &amp; notify</button><span class="small muted">Each employee gets an email and a notification, and it shows on their calendar.</span></div></form></section>' +
        '<section class="card"><div class="card__head"><h2>Assignments</h2><div class="tabs" style="margin:0;border:0">' + [['open', 'Open'], ['overdue', 'Overdue'], ['completed', 'Completed'], ['all', 'All']].map(function (t) { return '<a href="#/admin/training?tab=assign&f=' + t[0] + '" class="' + (f === t[0] ? 'is-active' : '') + '">' + t[1] + ' (' + asg.filter(function (a) { return t[0] === 'all' || (t[0] === 'open' ? a.status !== 'completed' : t[0] === 'overdue' ? a.overdue : a.status === 'completed'); }).length + ')</a>'; }).join('') + '</div></div>' +
        (shownA.length ? '<div class="table-wrap"><table class="table table--cards"><thead><tr><th>Employee</th><th>In-service</th><th>Due</th><th>Nurse</th><th>Status</th><th></th></tr></thead><tbody>' + shownA.map(function (a) { return '<tr><td data-label="Employee"><b>' + esc(a.userName) + '</b> <span class="small muted">' + esc(a.designation) + '</span></td><td data-label="In-service">' + esc(a.title) + '</td><td data-label="Due" class="nowrap">' + esc(H.fmtDate(a.dueDate)) + '</td><td data-label="Nurse">' + esc(a.nurseName) + (a.instructorName || a.supervisorName ? '<div class="small muted">' + (a.instructorName ? 'Instructor: ' + esc(a.instructorName) : '') + (a.instructorName && a.supervisorName ? '<br>' : '') + (a.supervisorName ? 'Supervisor: ' + esc(a.supervisorName) : '') + '</div>' : '') + '</td><td data-label="Status">' + (a.status === 'completed' ? '<span class="badge badge--ok">Completed</span>' : a.overdue ? '<span class="badge badge--bad">Overdue</span>' : '<span class="badge badge--warn">Assigned</span>') + '</td><td class="nowrap">' + (a.status !== 'completed' ? '<button class="btn btn--ghost btn--sm" data-unassign="' + a.id + '">Remove</button>' : '') + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<div class="empty">Nothing here.</div>') + '</section>';
    }
    if (tab === 'orientation') {
      var mods = await API.get('orientation/modules'), rep = await API.get('orientation/report');
      return head + '<div class="cards cards--2"><section class="card"><div class="card__head"><h2>Sections</h2><button class="btn btn--sm" id="new-mod">' + ico('plus') + 'Add section</button></div><ul class="list">' + mods.map(function (m) { return '<li><div class="course__icon"><b>' + m.order + '</b></div><div class="grow"><b>' + esc(m.title) + '</b></div><button class="btn btn--ghost btn--sm" data-mod="' + m.id + '">Edit</button></li>'; }).join('') + '</ul></section><section class="card"><div class="card__head"><h2>Who can take orientation</h2></div><ul class="list">' + (rep.length ? rep.map(function (r) { return '<li>' + H.avatar(r.name, 'sm') + '<div class="grow"><b>' + esc(r.name) + '</b><div class="progress" style="margin-top:6px"><i style="width:' + (r.total ? r.done / r.total * 100 : 0) + '%"></i></div></div><span class="small">' + r.done + '/' + r.total + '</span></li>'; }).join('') : '<li class="muted">Nobody has orientation access. Grant it in Users &amp; access.</li>') + '</ul></section></div><script type="application/json" id="mods-json">' + JSON.stringify(mods).replace(/</g, '\\u003c') + '</script>';
    }
    if (tab === 'report') {
      var r = await API.get('inservices/report');
      return head + '<section class="card"><div class="card__head"><h2>In-service completions</h2><button class="btn btn--ghost btn--sm" onclick="window.print()">Print</button></div>' + (r.length ? '<div class="table-wrap"><table class="table table--cards"><thead><tr><th>Employee</th><th>In-service</th><th class="right">Hours</th><th class="right">Score</th><th>Result</th><th>Date</th><th>PDF</th></tr></thead><tbody>' + r.map(function (x) { return '<tr><td data-label="Employee"><b>' + esc(x.userName) + '</b> <span class="small muted">' + esc(x.designation) + '</span></td><td data-label="In-service">' + esc(x.title) + '</td><td data-label="Hours" class="right">' + x.hours + '</td><td data-label="Score" class="right">' + x.score + '%</td><td data-label="Result">' + H.badge(x.passed ? 'approved' : 'rejected').replace('approved', 'passed').replace('rejected', 'failed') + '</td><td data-label="Date">' + esc(H.fmtDate(x.completedAt)) + '</td><td data-label="PDF" class="nowrap">' + (x.files && x.files.length ? fileButtons(x.files) : '<span class="muted small">—</span>') + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<div class="empty">No completions yet.</div>') + '</section>';
    }
    var list = await API.get('inservices?manage=1');
    return head + '<section class="card"><div class="card__head"><h2>In-services</h2><button class="btn btn--sm" id="new-is">' + ico('plus') + 'New in-service</button></div>' + list.map(function (i) { return '<div class="course"><div class="course__icon">' + ico('grad') + '</div><div class="grow"><b>' + esc(i.title) + '</b> ' + (i.active ? '' : H.badge('archived')) + '<div class="small muted">' + esc((i.audience || []).join(' + ')) + ' · ' + i.questions.length + ' questions · ' + i.completions + ' completed' + (i.dueDate ? ' · due ' + esc(H.fmtDate(i.dueDate)) : '') + '</div></div><button class="btn btn--ghost btn--sm" data-is="' + i.id + '">Edit</button></div>'; }).join('') + '</section><script type="application/json" id="is-json">' + JSON.stringify(list).replace(/</g, '\\u003c') + '</script>';
  }, mount: async function (root, p, q) {
    var tab = q.tab || 'assign';
    if (tab === 'names') {
      $('#names-form').onsubmit = async function (e) { e.preventDefault(); try { await API.put('settings/training', H.formData(this)); state.trainingNames = null; toast('Saved. New certificates and records use these names.', 'ok'); } catch (err) { fail(err); } };
      return;
    }
    if (tab === 'assign') {
      var staff = await API.get('staff'), quizzes = (await API.get('inservices?manage=1')).filter(function (i) { return i.active && !i.externalUrl; });
      $('#quiz-opts').innerHTML = quizzes.map(function (i) { return '<option value="i:' + i.id + '">' + esc(i.title) + '</option>'; }).join('');
      var nurses = staff.filter(function (s) { return s.type !== 'field' || isNurse(s); }).sort(function (a, b) { return (isNurse(b) ? 1 : 0) - (isNurse(a) ? 1 : 0); });
      var tnA = await trainingNames(), dnA = await API.get('nurse').catch(function () { return null; }), supDef = tnA.supervisorName || nurseFull(dnA), rnOpts = staff.filter(isNurse).map(function (s) { return '<option>' + esc(nurseFull(s)) + '</option>'; }).join('');
      $('#ins-sel').innerHTML = '<option value="">Same as the nurse for questions</option>' + rnOpts;
      $('#sup-sel').innerHTML = '<option value="">Default' + (supDef ? ' (' + esc(supDef) + ')' : '') + '</option>' + rnOpts;
      $('#nurse-sel').innerHTML = nurses.map(function (s) { return '<option value="' + s.id + '"' + (s.id === state.user.id ? ' selected' : '') + '>' + esc(s.name) + ' — ' + esc(s.designation || typeLabel(s)) + (s.isRn && !/\bRN\b/.test(s.designation || '') ? ' · RN' : '') + '</option>'; }).join('');
      var emps = staff.filter(function (s) { return s.id !== state.user.id; });
      $('#emp-list').innerHTML = emps.map(function (s) { return '<label class="perm" data-name="' + esc((s.name + ' ' + s.designation).toLowerCase()) + '" data-type="' + s.type + '"><input type="checkbox" name="emp" value="' + s.id + '"><span><b>' + esc(s.name) + '</b><small>' + esc(s.designation || typeLabel(s)) + '</small></span></label>'; }).join('');
      $('#emp-q').oninput = function () { var v = this.value.toLowerCase(); $$('#emp-list [data-name]').forEach(function (l) { l.classList.toggle('hidden', l.dataset.name.indexOf(v) === -1); }); };
      on(root, 'click', '[data-pick]', function (e, b) { $$('#emp-list [data-type]').forEach(function (l) { l.querySelector('input').checked = b.dataset.pick === 'field' ? l.dataset.type === 'field' : false; }); });
      $('#assign-form').onsubmit = async function (e) {
        e.preventDefault(); var d = H.formData(e.target), ids = $$('#emp-list input:checked').map(function (i) { return +i.value; });
        if (!ids.length) { toast('Choose at least one employee.'); return; }
        var body = { userIds: ids, dueDate: d.dueDate, nurseId: +d.nurseId, instructorName: d.instructorName || '', supervisorName: d.supervisorName || '' }; if (d.what.indexOf('c:') === 0) body.centerId = d.what.slice(2); else body.inserviceId = +d.what.slice(2);
        try { var r2 = await submitting(function () { return API.post('inservices/assign', body); }, 'Assigning…'); toast(r2.assigned + ' assignment' + (r2.assigned === 1 ? '' : 's') + ' created.', 'ok'); render(); } catch (err) { /* shown */ }
      };
      on(root, 'click', '[data-unassign]', async function (e, b) { if (await confirmBox('Remove assignment?', 'The employee will no longer see this in-service as assigned.', 'Remove', true)) { await API.del('inservices/assignments/' + b.dataset.unassign); render(); } });
    }
    if (tab === 'inservices') {
      var list = JSON.parse($('#is-json').textContent);
      var editor = function (i) {
        i = i || { title: '', description: '', body: '', hours: 1, audience: ['field'], passScore: 80, questions: [{ q: '', options: ['', '', ''], answer: 0 }], active: true };
        modal(i.id ? 'Edit in-service' : 'New in-service', '<form class="modal__body stack" id="ise"><div class="grid-2"><label class="field full"><span>Title</span><input class="input" name="title" value="' + esc(i.title) + '" required></label><label class="field full"><span>Short description</span><input class="input" name="description" value="' + esc(i.description) + '"></label><label class="field full"><span>Training goal</span><input class="input" name="goal" value="' + esc(i.goal || '') + '" placeholder="e.g. Prevent falls in the home"></label><label class="field full"><span>Learning objectives <span class="muted">(one per line)</span></span><textarea class="input" name="objectives" rows="3">' + esc((i.objectives || []).join('\n')) + '</textarea></label><label class="field"><span>Credit hours</span><input class="input" type="number" step="0.25" min="0" name="hours" value="' + i.hours + '"></label><label class="field"><span>Due date</span><input class="input" type="date" name="dueDate" value="' + esc(i.dueDate || '') + '"></label><label class="field"><span>Pass score %</span><input class="input" type="number" min="0" max="100" name="passScore" value="' + i.passScore + '"></label><label class="field"><span>External link <span class="muted">(optional)</span></span><input class="input" name="externalUrl" value="' + esc(i.externalUrl || '') + '"></label></div><div class="field"><span class="label">Assigned to</span><div class="chips"><label class="chip"><input type="checkbox" name="aud" value="field"' + (i.audience.indexOf('field') !== -1 ? ' checked' : '') + '>Field staff</label><label class="chip"><input type="checkbox" name="aud" value="office"' + (i.audience.indexOf('office') !== -1 ? ' checked' : '') + '>Office staff</label><label class="chip"><input type="checkbox" name="active"' + (i.active ? ' checked' : '') + '>Active</label></div></div><h3>Lessons</h3><p class="small muted" style="margin-top:-6px">Each lesson is one step, shown just like the Training Center courses. Blank line = new paragraph, "- " = bullet, "## " = heading, **bold**.</p><div id="ls" class="stack"></div><button type="button" class="btn btn--ghost btn--sm" id="add-l">' + ico('plus') + 'Add lesson</button>' +
      '<h3>Final quiz</h3><div id="qs" class="stack"></div><button type="button" class="btn btn--ghost btn--sm" id="add-q">' + ico('plus') + 'Add question</button><label class="field"><span>Certificate acknowledgement <span class="muted">(optional)</span></span><textarea class="input" name="acknowledgement" rows="2">' + esc(i.acknowledgement || '') + '</textarea></label></form><div class="modal__foot">' + (i.id && i.active ? '<button class="btn btn--ghost" id="is-del" style="margin-right:auto">Archive</button>' : '') + '<button class="btn btn--ghost" data-close>Cancel</button><button class="btn" id="is-save">Save</button></div>', {
          wide: true, mount: function (w, close) {
            var qs = i.questions.map(function (x) { return { q: x.q, options: x.options.slice(), answer: x.answer || 0 }; });
            var ls = (i.lessons && i.lessons.length) ? i.lessons.map(function (l) { return { title: l.title, text: l.text }; }) : [{ title: i.body ? i.title : '', text: i.body || '' }];
            function drawL() { $('#ls', w).innerHTML = ls.map(function (l, k) { return '<div class="lesson-ed stack" data-l="' + k + '"><div class="row"><b class="small muted">Lesson ' + (k + 1) + '</b><span class="grow"></span>' + (k ? '<button type="button" class="btn btn--ghost btn--icon btn--sm" data-lup aria-label="Move up">↑</button>' : '') + '<button type="button" class="btn btn--ghost btn--icon btn--sm" data-rml aria-label="Remove lesson">' + ico('x') + '</button></div><input class="input" data-lt placeholder="Lesson title" value="' + esc(l.title) + '"><textarea class="input" data-lx rows="6" placeholder="Lesson text">' + esc(l.text) + '</textarea></div>'; }).join(''); }
            function readL() { $$('[data-l]', w).forEach(function (el) { var k = +el.dataset.l; ls[k] = { title: $('[data-lt]', el).value, text: $('[data-lx]', el).value }; }); }
            drawL();
            $('#add-l', w).onclick = function () { readL(); ls.push({ title: '', text: '' }); drawL(); };
            on(w, 'click', '[data-rml]', function (e, b) { readL(); ls.splice(+b.closest('[data-l]').dataset.l, 1); if (!ls.length) ls.push({ title: '', text: '' }); drawL(); });
            on(w, 'click', '[data-lup]', function (e, b) { readL(); var k = +b.closest('[data-l]').dataset.l, t = ls[k]; ls[k] = ls[k - 1]; ls[k - 1] = t; drawL(); });
            function drawQ() { $('#qs', w).innerHTML = qs.map(function (x, k) { return '<div class="quiz-q stack" data-k="' + k + '"><div class="row"><input class="input grow" data-qq placeholder="Question ' + (k + 1) + '" value="' + esc(x.q) + '"><button type="button" class="btn btn--ghost btn--icon btn--sm" data-rmq aria-label="Remove question">' + ico('x') + '</button></div>' + x.options.map(function (o, j) { return '<div class="row"><input type="radio" name="ans' + k + '" data-ans="' + j + '"' + (x.answer === j ? ' checked' : '') + ' aria-label="Correct answer"><input class="input grow" data-opt="' + j + '" placeholder="Option ' + (j + 1) + '" value="' + esc(o) + '"></div>'; }).join('') + '<span class="small muted">Select the correct answer.</span></div>'; }).join(''); }
            function read() { $$('[data-k]', w).forEach(function (el) { var k = +el.dataset.k; qs[k].q = $('[data-qq]', el).value; $$('[data-opt]', el).forEach(function (o) { qs[k].options[+o.dataset.opt] = o.value; }); var a = $('[data-ans]:checked', el); qs[k].answer = a ? +a.dataset.ans : 0; }); }
            drawQ();
            $('#add-q', w).onclick = function () { read(); qs.push({ q: '', options: ['', '', ''], answer: 0 }); drawQ(); };
            on(w, 'click', '[data-rmq]', function (e, b) { read(); qs.splice(+b.closest('[data-k]').dataset.k, 1); drawQ(); });
            $('#is-save', w).onclick = async function () { read(); readL(); var f = $('#ise', w), d = H.formData(f);
              var lessons = ls.filter(function (l) { return l.title.trim() || l.text.trim(); });
              if (!d.externalUrl && !lessons.length) { toast('Add at least one lesson.'); return; }
              if (!d.externalUrl && !qs.filter(function (q) { return q.q.trim() && q.options.filter(function (o) { return o.trim(); }).length >= 2; }).length) { toast('Add at least one quiz question with two answers.'); return; }
              var body = { title: d.title, description: d.description, body: '', lessons: lessons, goal: d.goal, objectives: String(d.objectives || '').split('\n').map(function (x) { return x.trim(); }).filter(Boolean), acknowledgement: d.acknowledgement, hours: d.hours, dueDate: d.dueDate, passScore: d.passScore, externalUrl: d.externalUrl, audience: $$('input[name=aud]:checked', w).map(function (x) { return x.value; }), active: !!d.active, questions: qs }; try { if (i.id) await API.patch('inservices/' + i.id, body); else await API.post('inservices', body); close(); toast(i.id ? 'Saved.' : 'In-service published. Staff were notified.', 'ok'); render(); } catch (e) { fail(e); } };
            var del = $('#is-del', w); if (del) del.onclick = async function () { await API.del('inservices/' + i.id); close(); render(); };
          }
        });
      };
      $('#new-is').onclick = function () { editor(); };
      on(root, 'click', '[data-is]', function (e, b) { editor(list.find(function (x) { return x.id === +b.dataset.is; })); });
    }
    if (tab === 'orientation') {
      var mods = JSON.parse($('#mods-json').textContent);
      var med = function (m) {
        m = m || { title: '', body: '', order: mods.length + 1 };
        modal(m.id ? 'Edit section' : 'New section', '<form class="modal__body stack" id="me"><div class="grid-2"><label class="field"><span>Title</span><input class="input" name="title" value="' + esc(m.title) + '"></label><label class="field"><span>Order</span><input class="input" type="number" name="order" value="' + m.order + '"></label></div><label class="field"><span>Content</span><textarea class="input" name="body" rows="12">' + esc(m.body) + '</textarea></label></form><div class="modal__foot">' + (m.id ? '<button class="btn btn--ghost" id="me-del" style="margin-right:auto">Delete</button>' : '') + '<button class="btn btn--ghost" data-close>Cancel</button><button class="btn" id="me-save">Save</button></div>', {
          wide: true, mount: function (w, close) {
            $('#me-save', w).onclick = async function () { var d = H.formData($('#me', w)); try { if (m.id) await API.patch('orientation/modules/' + m.id, d); else await API.post('orientation/modules', d); close(); render(); } catch (e) { fail(e); } };
            var del = $('#me-del', w); if (del) del.onclick = async function () { await API.del('orientation/modules/' + m.id); close(); render(); };
          }
        });
      };
      $('#new-mod').onclick = function () { med(); };
      on(root, 'click', '[data-mod]', function (e, b) { med(mods.find(function (x) { return x.id === +b.dataset.mod; })); });
    }
  } });

  /* ================================================================ website & social links */
  var SOCIAL = [['facebook', 'Facebook', 'https://www.facebook.com/…'], ['instagram', 'Instagram', 'https://www.instagram.com/…'], ['youtube', 'YouTube', 'https://www.youtube.com/@…'], ['linkedin', 'LinkedIn', 'https://www.linkedin.com/company/…']];
  var SOCIAL_SVG = {
    facebook: '<path d="M14 9h3V5h-3c-2.8 0-4 1.8-4 4.3V11H7v4h3v8h4v-8h3l1-4h-4V9.5c0-.3.2-.5.5-.5z"/>',
    instagram: '<path d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 8.2a3.2 3.2 0 1 1 0-6.4 3.2 3.2 0 0 1 0 6.4zM17.3 5.5a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4zM12 2c-2.7 0-3 0-4.1.1C4.3 2.2 2.2 4.3 2.1 7.9 2 9 2 9.3 2 12s0 3 .1 4.1c.1 3.6 2.2 5.7 5.8 5.8 1.1.1 1.4.1 4.1.1s3 0 4.1-.1c3.6-.1 5.7-2.2 5.8-5.8.1-1.1.1-1.4.1-4.1s0-3-.1-4.1c-.1-3.6-2.2-5.7-5.8-5.8C15 2 14.7 2 12 2z"/>',
    youtube: '<path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.8 15.1V8.9l5.4 3.1-5.4 3.1z"/>',
    linkedin: '<path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.5h4V21H3zM9.5 9.5h3.8v1.6h.1c.5-1 1.8-2 3.8-2 4 0 4.8 2.6 4.8 6V21h-4v-5.2c0-1.3 0-2.9-1.8-2.9s-2 1.4-2 2.8V21h-4z"/>'
  };
  function socialIcons(links, cls) { return SOCIAL.filter(function (s) { return links && links[s[0]]; }).map(function (s) { return '<a class="' + cls + '" href="' + esc(links[s[0]]) + '" target="_blank" rel="noopener" aria-label="CHCS on ' + s[1] + '"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' + SOCIAL_SVG[s[0]] + '</svg></a>'; }).join(''); }
  async function loadSocial() { if (state.social) return state.social; try { state.social = await API.get('settings/social'); } catch (e) { state.social = {}; } return state.social; }
  route('admin/website', { title: 'Website & social', nav: 'admin-website', perm: ['settings', 'news_manage'], render: async function () {
    var s = await API.get('settings/social');
    return '<div class="page-head"><div><h1>Website &amp; social media</h1><p>These links show as icons on the website (top bar and footer) and in the portal. Leave one blank to hide it.</p></div></div>' +
      '<form id="soc-form" class="card"><div class="card__body stack">' + SOCIAL.map(function (x) { return '<label class="field soc-field"><span><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' + SOCIAL_SVG[x[0]] + '</svg>' + x[1] + '</span><input class="input" type="url" name="' + x[0] + '" value="' + esc(s[x[0]] || '') + '" placeholder="' + esc(x[2]) + '" inputmode="url"></label>'; }).join('') +
      '<div class="row"><button class="btn btn--lg">Save links</button><span class="small muted">Preview: </span><span class="row" id="soc-preview">' + socialIcons(s, 'soc') + '</span></div></div></form>' +
      '<section class="card" style="margin-top:18px"><div class="card__body small muted">Links must start with <code>https://</code>. On WordPress, these replace the social links in <i>Appearance → Customize → CHCS Settings</i>, so you only need to manage them here.</div></section>';
  }, mount: function () {
    var f = $('#soc-form');
    f.oninput = function () { $('#soc-preview').innerHTML = socialIcons(H.formData(f), 'soc'); };
    f.onsubmit = async function (e) { e.preventDefault(); try { state.social = await API.put('settings/social', H.formData(f)); toast('Links saved. The website shows them now.', 'ok'); renderShell('admin-website'); } catch (err) { fail(err); } };
  } });

  /* ================================================================ admin: audit */
  /* ================================================================ In-service review (nurse) */
  function b64ToBytes(b64) { var bin = atob(b64), a = new Uint8Array(bin.length); for (var k = 0; k < bin.length; k++) a[k] = bin.charCodeAt(k); return a; }
  function bytesToB64(bytes) { var s = '', CH = 0x8000; for (var k = 0; k < bytes.length; k += CH) s += String.fromCharCode.apply(null, bytes.subarray(k, k + CH)); return btoa(s); }
  function saveBlob(bytes, mime, name) { var url = URL.createObjectURL(new Blob([bytes], { type: mime })), a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.parentNode.removeChild(a); setTimeout(function () { URL.revokeObjectURL(url); }, 60000); }


  /* ================================================================ download many PDFs at once (one ZIP file) */
  function crc32(b) {
    var t = crc32.t || (crc32.t = (function () { var x = new Uint32Array(256); for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; x[n] = c >>> 0; } return x; })());
    var c = 0xFFFFFFFF; for (var i = 0; i < b.length; i++) c = t[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0;
  }
  function makeZip(files) {   // [{ name, bytes }] -> a ZIP Blob (stored; PDFs are already compressed)
    var enc = new TextEncoder(), parts = [], central = [], off = 0, used = {}, now = new Date();
    var dosT = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1), dosD = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
    files.forEach(function (f) {
      var nmS = f.name, k = 2; while (used[nmS.toLowerCase()]) nmS = f.name.replace(/(\.[^.]+)?$/, '_' + (k++) + '$1'); used[nmS.toLowerCase()] = 1;
      var nm = enc.encode(nmS), d = f.bytes, crc = crc32(d), h = new DataView(new ArrayBuffer(30)), c = new DataView(new ArrayBuffer(46));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(10, dosT, true); h.setUint16(12, dosD, true); h.setUint32(14, crc, true); h.setUint32(18, d.length, true); h.setUint32(22, d.length, true); h.setUint16(26, nm.length, true);
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(12, dosT, true); c.setUint16(14, dosD, true); c.setUint32(16, crc, true); c.setUint32(20, d.length, true); c.setUint32(24, d.length, true); c.setUint16(28, nm.length, true); c.setUint32(42, off, true);
      parts.push(new Uint8Array(h.buffer), nm, d); central.push(new Uint8Array(c.buffer), nm); off += 30 + nm.length + d.length;
    });
    var size = central.reduce(function (a, x) { return a + x.length; }, 0), e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, size, true); e.setUint32(16, off, true);
    return new Blob(parts.concat(central, [new Uint8Array(e.buffer)]), { type: 'application/zip' });
  }
  /* Tick boxes on a list's rows plus "Download selected" / "Download all" (one ZIP).
     cfg: { btn: the row button that carries the id (e.g. '[data-notepdf]'), id(button) -> id, files(id) -> [{name, bytes}], zip: file name, what: 'notes' } */
  function bulkDownload(root, cfg) {
    var btns = $$(cfg.btn, root); if (!btns.length) return;
    var table = btns[0].closest('table'); if (!table) return;
    var rows = []; btns.forEach(function (b) { var tr = b.closest('tr'); if (tr && rows.every(function (r) { return r.tr !== tr; })) rows.push({ tr: tr, id: cfg.id(b) }); });
    var th = $('thead tr', table); if (th) th.insertAdjacentHTML('afterbegin', '<th class="bulk-col"><input type="checkbox" class="bulk-all" aria-label="Select all"></th>');
    rows.forEach(function (r) { r.tr.insertAdjacentHTML('afterbegin', '<td class="bulk-col" data-label="Select"><input type="checkbox" class="bulk-one" value="' + esc(r.id) + '" aria-label="Select"></td>'); });
    var bar = document.createElement('div'); bar.className = 'bulk-bar';
    bar.innerHTML = '<span class="small muted" id="bulk-n">' + ico('dl') + ' Download as one ZIP file:</span><button type="button" class="btn btn--ghost btn--sm" data-bulk="sel" disabled>Selected (0)</button><button type="button" class="btn btn--ghost btn--sm" data-bulk="all">All ' + rows.length + ' ' + esc(cfg.what) + ' on this page</button>';
    (table.closest('.table-wrap') || table).insertAdjacentElement('beforebegin', bar);
    (cfg.actions || []).forEach(function (a, ai) { bar.insertAdjacentHTML('beforeend', (ai ? '' : '<span class="grow"></span>') + '<button type="button" class="btn btn--sm' + (a.danger ? ' btn--ghost btn--danger' : '') + '" data-bulkact="' + ai + '" disabled>' + ico(a.icon) + esc(a.label) + ' (0)</button>'); });
    function picked() { return $$('.bulk-one:checked', table).map(function (c) { return c.value; }); }
    function sync() { var n = picked().length, b = $('[data-bulk=sel]', bar); b.disabled = !n; b.textContent = 'Selected (' + n + ')'; $$('[data-bulkact]', bar).forEach(function (x) { var a = cfg.actions[+x.dataset.bulkact]; x.disabled = !n; x.innerHTML = ico(a.icon) + esc(a.label) + ' (' + n + ')'; }); }
    $$('[data-bulkact]', bar).forEach(function (x) { x.onclick = function () { var ids = picked(); if (ids.length) cfg.actions[+x.dataset.bulkact].run(ids); }; });
    table.addEventListener('click', function (e) { if (e.target.classList && e.target.classList.contains('bulk-one')) e.stopPropagation(); }, true);   // ticking a box doesn't open the row
    table.addEventListener('change', function (e) { if (e.target.classList.contains('bulk-all')) $$('.bulk-one', table).forEach(function (c) { c.checked = e.target.checked; }); sync(); });
    $$('[data-bulk]', bar).forEach(function (b) {
      b.onclick = async function () {
        var ids = b.dataset.bulk === 'all' ? rows.map(function (r) { return String(r.id); }) : picked(), out = [], missed = 0;
        if (!ids.length) return;
        busy('Preparing 0 of ' + ids.length + '…');
        try {
          for (var i = 0; i < ids.length; i++) {
            busy('Preparing ' + (i + 1) + ' of ' + ids.length + '…');
            try { (await cfg.files(ids[i])).forEach(function (f) { out.push(f); }); } catch (e) { missed++; }
          }
          if (!out.length) throw new Error('None of the PDFs could be read.');
          saveBlob(makeZip(out), 'application/zip', cfg.zip.replace(/\.zip$/, '') + '_' + H.ymd() + '.zip');
          busyDone(out.length + ' PDF' + (out.length === 1 ? '' : 's') + ' downloaded' + (missed ? ' (' + missed + ' could not be read)' : ''));
        } catch (e) { busyClose(); fail(e); }
      };
    });
  }
  function b64File(name, b64) { return { name: name, bytes: b64ToBytes(b64) }; }
  /* Stamp the RN signature and date on the sign-off lines of a training record PDF.
     The Training Center writes where those lines are into the PDF keywords: "rnsig=x,y rndate=x,y" (points from the top-left). */
  async function stampRecord(pdfB64, sigPng, rnName, when, supName, insName) {
    await loadScript(ASSET + 'vendor/pdf-lib.min.js');
    var L = window.PDFLib, doc = await L.PDFDocument.load(b64ToBytes(pdfB64)), kw = doc.getKeywords() || '';
    var ms = /rnsig=([\d.]+),([\d.]+)/.exec(kw), md = /rndate=([\d.]+),([\d.]+)/.exec(kw);
    if (!ms) return null; // not a training record (e.g. an uploaded outside certificate)
    var page = doc.getPages()[0], h = page.getHeight(), png = await doc.embedPng(sigPng), font = await doc.embedFont(L.StandardFonts.TimesRoman);
    var w = 150, hh = w * png.height / png.width;
    page.drawImage(png, { x: +ms[1] + 6, y: h - +ms[2] + 1, width: w, height: hh });
    if (md) page.drawText(when, { x: +md[1] + 6, y: h - +md[2] + 4, size: 10, font: font, color: L.rgb(0.05, 0.1, 0.3) });
    page.drawText('Signed electronically by ' + rnName + ' in the CHCS Portal', { x: +ms[1], y: h - +ms[2] - 20, size: 6.5, font: font, color: L.rgb(0.35, 0.37, 0.5) });
    if (supName || insName) page.drawText('Nursing supervisor: ' + (supName || '-') + '     Instructor: ' + (insName || '-'), { x: +ms[1], y: h - +ms[2] - 28, size: 6.5, font: font, color: L.rgb(0.35, 0.37, 0.5) });
    return bytesToB64(await doc.save());
  }

  /* Portal quizzes have no stored PDF: build a one-page record (with the RN signature once signed). */
  async function quizRecordPdf(r) {
    await loadScript(ASSET + 'vendor/jspdf.umd.min.js');
    var pdf = new window.jspdf.jsPDF({ unit: 'pt', format: 'letter', compress: true }), M = 50, y = 60;
    pdf.setFont('times', 'bold'); pdf.setFontSize(10); pdf.setTextColor(13, 85, 102); pdf.text('IN-SERVICE TRAINING RECORD', 306, y, { align: 'center' });
    y += 22; pdf.setFontSize(17); pdf.text(r.title, 306, y, { align: 'center' }); pdf.setTextColor(0);
    y += 16; pdf.setFont('times', 'normal'); pdf.setFontSize(10); pdf.text('Complete Home Care Services, Inc.', 306, y, { align: 'center' });
    y += 14; pdf.line(M, y, 612 - M, y); y += 22; pdf.setFontSize(11);
    [['Employee', r.userName + (r.designation ? ' (' + r.designation + ')' : '')], ['Completed', new Date(r.completedAt).toLocaleString()], ['Length', r.hours ? r.hours + ' hour(s)' : '—'], ['Score', r.score + '%  ' + (r.passed ? '(passed)' : '(not passed)')], ['Employee signature', r.signature || '—']].forEach(function (x) { pdf.setFont('times', 'bold'); pdf.text(x[0] + ':', M, y); pdf.setFont('times', 'normal'); pdf.text(String(x[1]), M + 130, y); y += 18; });
    y = 792 - 140; pdf.setDrawColor(13, 85, 102); pdf.line(M, y, 612 - M, y); pdf.setDrawColor(0);
    pdf.setFont('times', 'bold'); pdf.setFontSize(10); pdf.setTextColor(13, 85, 102); pdf.text('RN SUPERVISORY OVERSIGHT & SIGN-OFF', M, y + 14); pdf.setTextColor(0);
    if (r.rnSignature) { try { pdf.addImage(r.rnSignature, 'PNG', M + 4, y + 26, 150, 45, undefined, 'FAST'); } catch (e) { /* unreadable */ } }
    pdf.line(M, y + 74, M + 260, y + 74); pdf.line(M + 300, y + 74, M + 440, y + 74);
    pdf.setFont('times', 'normal'); pdf.setFontSize(10); if (r.signedAt) pdf.text(new Date(r.signedAt).toLocaleDateString(), M + 304, y + 70);
    pdf.setFontSize(8); pdf.text('RN supervisor signature' + (r.rnName ? '  -  ' + r.rnName : ''), M, y + 84); pdf.text('Date', M + 300, y + 84);
    if (r.supervisorName || r.instructorName) pdf.text('Nursing supervisor: ' + (r.supervisorName || '-') + '     Instructor: ' + (r.instructorName || '-'), M, y + 98);
    return pdf;
  }

  async function downloadReview(r) {
    var rec = (r.files || []).find(function (f) { return f.kind === 'record'; }) || (r.files || [])[0];
    if (rec) { var f = await API.get('inservices/files/' + rec.id); saveBlob(b64ToBytes(f.data), f.mime, f.name); return; }
    var full = await API.get('inservices/review/' + r.id), pdf = await quizRecordPdf(full);
    pdf.save(String(full.title).replace(/[^A-Za-z0-9]+/g, '_') + '_Training_Record_' + String(full.userName).replace(/[^A-Za-z0-9]+/g, '_') + '.pdf');
  }

  /* Nurses: anyone marked RN (admins too) or with a nursing designation. */
  function isNurse(s) { return !!(s && (s.isRn || /\b(RN|LPN)\b|Nurs/i.test(s.designation || ''))); }
  function nurseFull(s) {
    if (!s || !s.name) return '';
    if (/,/.test(s.name)) return s.name;   // credentials already in the name ("Rita Okafor, RN")
    var c = /\bLPN\b/.test(s.designation || '') ? 'LPN' : (s.isRn || /\bRN\b|Nurs/i.test(s.designation || '')) ? 'RN' : '';
    return s.name + (c ? ', ' + c : '');
  }
  /* A signature made from a name, in handwriting: the reviewing nurse does not draw one. */
  async function autoSignature(name) {
    try { if (document.fonts && document.fonts.load) await document.fonts.load('600 60px "Dancing Script"'); } catch (e) { /* offline: device cursive */ }
    var cv = document.createElement('canvas'); cv.width = 600; cv.height = 180; var x = cv.getContext('2d'), size = 120;
    x.fillStyle = '#141a4d'; x.textBaseline = 'middle';
    do { x.font = '600 ' + size + 'px "Dancing Script", "Segoe Script", "Brush Script MT", "Snell Roundhand", cursive'; size -= 4; } while (x.measureText(name).width > cv.width - 24 && size > 28);
    x.fillText(name, 12, cv.height / 2 + 8);
    return cv.toDataURL('image/png');
  }
  /* Put the current nursing supervisor / instructor names into a certificate or training record made earlier.
     The old names are found in the PDF text (by their labels, or the names saved with the submission), covered, and rewritten. */
  async function renamePdf(b64, sup, ins, hints) {
    await loadScript(ASSET + 'vendor/pdfjs.min.js'); await loadScript(ASSET + 'vendor/pdf-lib.min.js');
    var J = window.pdfjsLib, L = window.PDFLib; if (!J.GlobalWorkerOptions.workerSrc) J.GlobalWorkerOptions.workerSrc = ASSET + 'vendor/pdfjs.worker.min.js';
    var bytes = b64ToBytes(b64), src = await J.getDocument({ data: bytes.slice(0) }).promise, pages = [];
    for (var i = 1; i <= src.numPages; i++) {
      var pg = await src.getPage(i), vp = pg.getViewport({ scale: 1 }), tc = await pg.getTextContent();
      pages.push({ land: vp.width > vp.height, items: tc.items.filter(function (it) { return it.str && it.str.trim(); }).map(function (it) { return { s: it.str.trim(), x: it.transform[4], y: it.transform[5], size: Math.abs(it.transform[3]) || Math.hypot(it.transform[2], it.transform[3]) || 10, w: it.width }; }) });
    }
    function after(label) { var hit = null; pages.forEach(function (pg, pi) { pg.items.forEach(function (it) { if (hit || it.s !== label) return; var v = pg.items.filter(function (o) { return o !== it && Math.abs(o.y - it.y) < 1.5 && o.x > it.x; }).sort(function (a, b) { return a.x - b.x; })[0]; if (v) hit = { item: v, page: pi }; }); }); return hit; }
    var comb = after('Instructor / RN supervisor:'), vi = after('Instructor:'), vs = after('Nursing supervisor:');
    var oldIns = (vi && vi.item.s) || (comb && comb.item.s) || (hints && hints.ins) || '', oldSup = (vs && vs.item.s) || (comb && comb.item.s) || (hints && hints.sup) || '';
    var doc = await L.PDFDocument.load(bytes), roman = await doc.embedFont(L.StandardFonts.TimesRoman), italic = await doc.embedFont(L.StandardFonts.TimesRomanItalic), n = 0;
    pages.forEach(function (pg, pi) {
      var page = doc.getPages()[pi];
      pg.items.forEach(function (it) {
        var to = null;
        if (comb && it === comb.item) to = ins + '   (Nursing supervisor: ' + sup + ')';
        else if (vi && it === vi.item) to = ins;
        else if (vs && it === vs.item) to = sup;
        else if (/^RN supervisor signature/.test(it.s)) to = 'RN supervisor signature  -  ' + sup;
        else if (/^Nursing supervisor: .*Instructor:/.test(it.s)) to = 'Nursing supervisor: ' + sup + '     Instructor: ' + ins;
        else if (oldIns && it.s === oldIns) to = ins;
        else if (oldSup && it.s === oldSup) to = sup;
        if (to == null || to === it.s) return;
        var f = pg.land && it.size >= 12 ? italic : roman, size = it.size, w = f.widthOfTextAtSize(to, size);
        if (w > Math.max(it.w * 1.6, 260)) { size = size * Math.max(it.w * 1.6, 260) / w; w = f.widthOfTextAtSize(to, size); }
        var x = pg.land ? it.x + it.w / 2 - w / 2 : it.x;   // the certificate centres the instructor's name
        page.drawRectangle({ x: Math.min(it.x, x) + (pg.land ? -1.5 : 0.3), y: it.y - it.size * 0.3, width: Math.max(it.w, w) + 2, height: it.size * 1.25, color: L.rgb(1, 1, 1) });
        page.drawText(to, { x: x, y: it.y, size: size, font: f, color: L.rgb(0.08, 0.08, 0.15) });
        n++;
      });
    });
    return n ? bytesToB64(await doc.save()) : null;
  }
  async function trainingNames(fresh) {
    if (!fresh && state.trainingNames && Date.now() - state.trainingNames._at < 60000) return state.trainingNames;
    var t = await API.get('settings/training').catch(function () { return {}; }); t._at = Date.now(); state.trainingNames = t; return t;
  }
  async function reviewModal(r) {
    var signed = r.reviewStatus === 'signed', admin = state.user.type === 'admin';
    var other = r.nurseId && r.nurseId !== state.user.id, canSign = !signed && (!other || admin);
    var names = await trainingNames(), def = await API.get('nurse').catch(function () { return null; });
    var sup = r.supervisorName || names.supervisorName || nurseFull(def);
    var ins = r.instructorName || (r.nurseId ? nurseFull({ name: r.nurseName, designation: r.nurseTitle, isRn: r.nurseIsRn }) : '') || names.instructorName || sup;
    var nurses = [];
    if (admin && canSign) {
      nurses = (await API.get('staff').catch(function () { return []; })).filter(function (s) { return isNurse(s) || s.id === state.user.id; });
      if (r.nurseId && !nurses.some(function (s) { return s.id === r.nurseId; })) nurses.unshift({ id: r.nurseId, name: r.nurseName, designation: r.nurseTitle });
    }
    var asDefault = r.nurseId || state.user.id, pdfs = (r.files || []).filter(function (f) { return f.mime === 'application/pdf' && f.kind === 'record'; }).length;
    modal('Review: ' + r.title, '<div class="modal__body stack">' +
      '<div class="grid-2"><div><div class="small muted">Employee</div><b>' + esc(r.userName) + '</b> <span class="small muted">' + esc(r.designation) + '</span></div><div><div class="small muted">Completed</div><b>' + esc(new Date(r.completedAt).toLocaleString()) + '</b></div>' +
      '<div><div class="small muted">Result</div><b>' + (r.passed ? 'Passed' : 'Not passed') + ' · ' + r.score + '%</b></div><div><div class="small muted">Time / role</div><b>' + (r.minutes ? r.minutes + ' min' : (r.hours ? r.hours + ' h' : '—')) + (r.role ? ' · ' + esc(r.role) : '') + '</b></div></div>' +
      ((r.files || []).length ? '<div><div class="small muted" style="margin-bottom:6px">Submitted files</div><div class="row" style="gap:6px">' + fileButtons(r.files) + '</div></div>' : '<p class="small muted">Portal quiz: the PDF record is created when you download it.</p>') +
      (signed ? '<div class="alert alert--ok">' + ico('check') + ' Signed by ' + esc(r.rnName || r.signedByName) + ' on ' + esc(new Date(r.signedAt).toLocaleString()) + (r.signedByName && r.rnName && r.signedByName !== r.rnName ? ' (signed in by ' + esc(r.signedByName) + ')' : '') + '.</div>' +
          '<div class="grid-2"><label class="field"><span>Nursing supervisor name</span><input class="input" id="rv-sup" value="' + esc(sup) + '"></label><label class="field"><span>Instructor name</span><input class="input" id="rv-ins" value="' + esc(ins) + '"></label></div>' +
          (pdfs ? '<p class="small muted" style="margin-top:-6px">Changed a name? <b>Regenerate PDF</b> rewrites the certificate and training record with the names above.</p>' : '')
        : !canSign ? '<div class="alert alert--info">' + ico('clock') + ' Waiting for <b>' + esc(r.nurseName) + '</b>' + (r.nurseTitle ? ' (' + esc(r.nurseTitle) + ')' : '') + ' to sign. Only the nurse assigned with this in-service (or an administrator) signs it.</div>'
        : '<div class="grid-2"><label class="field"><span>Nursing supervisor name</span><input class="input" id="rv-sup" value="' + esc(sup) + '" placeholder="e.g. Janette Powell, RN, MS"></label>' +
          '<label class="field"><span>Instructor name</span><input class="input" id="rv-ins" value="' + esc(ins) + '" placeholder="e.g. Nadia Pierre, RN"></label></div>' +
          (admin ? '<label class="field"><span>Sign as</span><select class="input" id="rv-as">' + nurses.map(function (s) { return '<option value="' + s.id + '"' + (s.id === asDefault ? ' selected' : '') + '>' + esc(nurseFull(s) || s.name) + (s.id === r.nurseId ? ' (assigned nurse)' : s.id === state.user.id ? ' (me)' : '') + '</option>'; }).join('') + '</select><small class="muted">As an administrator you can sign for any nurse. The record shows that nurse as the signer.</small></label>'
            : '<div><div class="small muted">Signing as</div><b>' + esc(state.user.name) + '</b>' + (r.nurseId ? ' <span class="small muted">· nurse assigned with this in-service</span>' : '') + '</div>') +
          '<div class="field"><span class="label">RN signature <span class="muted small">(made automatically from the name)</span></span><div class="sig-auto"><img id="rv-sigimg" alt="Signature"></div><small class="muted">The signature, today\'s date and the names above are stamped on the sign-off line of the training record.</small></div>') +
      '</div><div class="modal__foot">' + (can('training_manage') ? '<button class="btn btn--ghost btn--danger" id="rv-del">' + ico('trash') + 'Delete</button>' : '') + '<span class="grow"></span>' + (pdfs && (signed || canSign) ? '<button class="btn btn--ghost" id="rv-regen">' + ico('sheet') + 'Regenerate PDF</button>' : '') + '<button class="btn btn--ghost" id="rv-dl">' + ico('dl') + 'Download PDF</button>' + (canSign ? '<button class="btn btn--ok" id="rv-sign">' + ico('check') + 'Sign</button>' : '') + '</div>', {
      wide: true, mount: function (w, close) {
        var sigPng = '', asSel = $('#rv-as', w);
        async function drawSig() { var who = asSel ? (nurses.find(function (s) { return s.id === +asSel.value; }) || {}).name : state.user.name; sigPng = await autoSignature(who || state.user.name); var im = $('#rv-sigimg', w); if (im) im.src = sigPng; }
        if (canSign) { drawSig(); if (asSel) asSel.onchange = drawSig; }
        async function rewritten(files) {   // the record PDFs with the names now in the boxes
          var supN = $('#rv-sup', w).value.trim(), insN = $('#rv-ins', w).value.trim(), out = [];
          for (var k = 0; k < (r.files || []).length; k++) {
            var f = r.files[k]; if (f.mime !== 'application/pdf' || f.kind !== 'record') continue;
            var raw = await API.get('inservices/files/' + f.id), b = await renamePdf(raw.data, supN, insN, { sup: r.supervisorName, ins: r.instructorName });
            out.push({ id: f.id, data: b || raw.data, changed: !!b });
          }
          return { supN: supN, insN: insN, files: out };
        }
        var rg = $('#rv-regen', w); if (rg) rg.onclick = async function () {
          try {
            await submitting(async function () {
              var x = await rewritten(), up = [];
              for (var k = 0; k < x.files.length; k++) if (x.files[k].changed) up.push({ id: x.files[k].id, upload: await API.upload(x.files[k].data) });
              return API.post('inservices/review/' + r.id + '/regenerate', { supervisorName: x.supN, instructorName: x.insN, files: up });
            }, 'Regenerating…');
            toast('PDF regenerated with the new names.', 'ok'); close(); render();
          } catch (e) { /* shown */ }
        };
        $('#rv-dl', w).onclick = async function () { this.disabled = true; try { await downloadReview(r); } catch (e) { fail(e); } this.disabled = false; };
        if ($('#rv-del', w)) $('#rv-del', w).onclick = async function () {
          close();
          if (!(await confirmBox('Delete this submission?', r.userName + '\'s "' + r.title + '" submission and its PDFs are removed for good, and the in-service is marked not done again.', 'Delete', true))) return;
          try { await API.del('inservices/review/' + r.id); toast('Submission deleted.', 'ok'); refreshCounts(); render(); } catch (e) { fail(e); }
        };
        var sb = $('#rv-sign', w); if (sb) sb.onclick = async function () {
          var asId = asSel ? +asSel.value : 0, asNurse = asSel ? nurses.find(function (s) { return s.id === asId; }) : null;
          var rn = asNurse ? asNurse.name : state.user.name, when = new Date().toLocaleDateString('en-US');
          try {
            await submitting(async function () {
              if (!sigPng) await drawSig();
              var x = await rewritten(), files = [];   // names first, then the signature on the sign-off line
              for (var k = 0; k < x.files.length; k++) {
                var stamped = await stampRecord(x.files[k].data, sigPng, rn, when, x.supN, x.insN) || (x.files[k].changed ? x.files[k].data : null);
                if (stamped) files.push({ id: x.files[k].id, upload: await API.upload(stamped) });
              }
              return API.post('inservices/review/' + r.id + '/sign', { signature: API.safeImage(sigPng), signAsId: asId || undefined, supervisorName: x.supN, instructorName: x.insN, files: files });
            }, 'Signing…');
            close(); refreshCounts(); render();
          } catch (e) { /* shown */ }
        };
      }
    });
  }

  route('admin/inservice-review', { title: 'In-service review', nav: 'admin-review', render: async function (p, q) {
    var tab = q.tab || 'pending', all = await API.get('inservices/review'), list = all.filter(function (r) { return tab === 'all' || r.reviewStatus === tab; });
    state.reviewList = all;
    return '<div class="page-head"><div><h1>In-service review</h1><p>' + (can('training_manage') ? 'Every in-service completed in the portal comes here. The nurse assigned with the in-service signs it' + (state.user.type === 'admin' ? '; as an administrator you can also sign as any nurse' : '') + '. The nursing supervisor and instructor names can be edited before signing.' : 'In-services assigned with you as the nurse. Review each one, check the nursing supervisor and instructor names, and sign.') + '</p></div></div>' +
      '<div class="tabs">' + [['pending', 'To review'], ['signed', 'Signed'], ['all', 'All']].map(function (t) { return '<a href="#/admin/inservice-review?tab=' + t[0] + '" class="' + (tab === t[0] ? 'is-active' : '') + '">' + t[1] + ' (' + all.filter(function (r) { return t[0] === 'all' || r.reviewStatus === t[0]; }).length + ')</a>'; }).join('') + '</div>' +
      '<section class="card">' + (list.length ? '<div class="table-wrap"><table class="table table--cards"><thead><tr><th>Employee</th><th>In-service</th><th class="right">Score</th><th>Completed</th><th>Status</th><th></th></tr></thead><tbody>' + list.map(function (r) {
        return '<tr class="is-click" data-review="' + r.id + '"><td data-label="Employee"><b>' + esc(r.userName) + '</b><div class="small muted">' + esc(r.designation) + '</div></td><td data-label="In-service">' + esc(r.title) + '<div class="small muted">' + ((r.files || []).length || r.kind === 'center' ? 'Training Center' : 'Portal quiz') + ((r.files || []).length ? ' · ' + r.files.length + ' file' + (r.files.length > 1 ? 's' : '') : '') + '</div></td><td data-label="Score" class="right">' + r.score + '%</td><td data-label="Completed" class="nowrap">' + esc(H.fmtDate(r.completedAt, { month: 'short', day: 'numeric', year: 'numeric' })) + '</td><td data-label="Status">' + (r.reviewStatus === 'signed' ? '<span class="badge badge--ok">Signed</span><div class="small muted">' + esc(r.rnName || r.signedByName) + '</div>' : '<span class="badge badge--warn">To review</span>') + '</td><td class="nowrap"><button class="btn btn--sm' + (r.reviewStatus === 'signed' ? ' btn--ghost' : '') + '" data-review="' + r.id + '">' + (r.reviewStatus === 'signed' ? 'Open' : 'Review & sign') + '</button></td></tr>';
      }).join('') + '</tbody></table></div>' : '<div class="empty">' + ico('grad') + '<div>' + (tab === 'pending' ? 'Nothing waiting for review.' : 'Nothing here yet.') + '</div></div>') + '</section>';
  }, mount: function (root) {
    bulkDownload(root, { btn: 'button[data-review]', id: function (b) { return b.dataset.review; }, what: 'in-services', zip: 'Inservice_Certificates', files: async function (id) {
      var r = (state.reviewList || []).find(function (x) { return x.id === +id; }); if (!r) return [];
      var who = String(r.userName).replace(/[^A-Za-z0-9]+/g, '_');
      if ((r.files || []).length) { var out = []; for (var k = 0; k < r.files.length; k++) { var f = await API.get('inservices/files/' + r.files[k].id); out.push(b64File(who + '_' + (f.name || r.files[k].name), f.data)); } return out; }
      var full = await API.get('inservices/review/' + r.id), pdf = await quizRecordPdf(full);
      return [{ name: String(r.title).replace(/[^A-Za-z0-9]+/g, '_') + '_Training_Record_' + who + '.pdf', bytes: new Uint8Array(pdf.output('arraybuffer')) }];
    } });
    on(root, 'click', '[data-review]', function (e, b) { if (e.target.closest('[data-isfile]') || e.target.classList.contains('bulk-one')) return; var r = (state.reviewList || []).find(function (x) { return x.id === +b.dataset.review; }); if (r) reviewModal(r).catch(fail); });
  } });

  route('admin/audit', { title: 'Audit log', nav: 'admin-audit', perm: 'audit', render: async function () {
    var log = await API.get('audit'), admin = state.user.type === 'admin';
    return '<div class="page-head"><div><h1>Audit log</h1><p>Sign-ins, approvals and changes. Kept for compliance review.' + (admin ? ' Administrators can delete entries; each deletion is itself logged.' : '') + '</p></div></div>' +
      (admin ? '<section class="card" style="margin-bottom:18px"><div class="card__body row" style="justify-content:space-between;gap:12px"><div class="row" style="gap:8px"><button class="btn btn--ghost btn--sm btn--danger" id="aud-sel" disabled>' + ico('trash') + 'Delete selected</button><label class="row small" style="gap:6px">Older than <input class="input" type="date" id="aud-before" style="min-height:34px;width:auto"></label><button class="btn btn--ghost btn--sm btn--danger" id="aud-old">' + ico('trash') + 'Delete older</button></div><button class="btn btn--sm btn--red" id="aud-all">' + ico('trash') + 'Delete all</button></div></section>' : '') +
      '<section class="card">' + (log.length ? '<div class="table-wrap"><table class="table table--cards"><thead><tr>' + (admin ? '<th><input type="checkbox" id="aud-all-box" aria-label="Select all"></th>' : '') + '<th>When</th><th>Who</th><th>Action</th><th>Detail</th></tr></thead><tbody>' + log.map(function (a) { return '<tr>' + (admin ? '<td><input type="checkbox" class="aud-box" value="' + a.id + '" aria-label="Select entry"></td>' : '') + '<td data-label="When" class="nowrap">' + esc(new Date(a.createdAt).toLocaleString()) + '</td><td data-label="Who">' + esc(a.userName) + '</td><td data-label="Action"><code>' + esc(a.action) + '</code></td><td data-label="Detail">' + esc(a.detail) + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<div class="empty">Nothing logged yet.</div>') + '</section>';
  }, mount: function (root) {
    if (state.user.type !== 'admin') return;
    var boxes = function () { return $$('.aud-box', root); }, sel = $('#aud-sel', root);
    function sync() { var n = boxes().filter(function (b) { return b.checked; }).length; sel.disabled = !n; sel.lastChild.textContent = n ? 'Delete selected (' + n + ')' : 'Delete selected'; }
    root.addEventListener('change', function (e) { if (e.target.id === 'aud-all-box') boxes().forEach(function (b) { b.checked = e.target.checked; }); sync(); });
    async function go(body, title, text) { if (!(await confirmBox(title, text, 'Delete', true))) return; try { var r = await API.post('audit/delete', body); toast(r.deleted + ' entr' + (r.deleted === 1 ? 'y' : 'ies') + ' deleted.', 'ok'); render(); } catch (e) { fail(e); } }
    sel.onclick = function () { var ids = boxes().filter(function (b) { return b.checked; }).map(function (b) { return +b.value; }); go({ ids: ids }, 'Delete ' + ids.length + ' entr' + (ids.length === 1 ? 'y' : 'ies') + '?', 'They are removed for good. A note that you deleted them is added to the log.'); };
    $('#aud-old', root).onclick = function () { var d = $('#aud-before', root).value; if (!d) { toast('Pick a date first.'); return; } go({ before: d }, 'Delete entries before ' + H.fmtDate(d) + '?', 'Everything logged before that date is removed for good. A note that you deleted it is added to the log.'); };
    $('#aud-all', root).onclick = function () { go({ all: true }, 'Delete the whole audit log?', 'Every entry is removed for good. Many agencies must keep access logs for HIPAA (6 years is common), so download or print it first if you may need it. A note that you deleted it is added to the log.'); };
  } });

  /* ================================================================ demo inbox */
  async function demoInbox() {
    var mails = await API.get('demo/inbox');
    modal('Demo inbox', '<div class="modal__body"><div class="alert alert--info" style="margin-bottom:14px">In demo mode, emails aren\'t really sent. They appear here so you can test verification and reset links. On WordPress they go out through Resend or WordPress mail.</div>' + (mails.length ? mails.map(function (m) { return '<div class="email"><div class="row row--between"><b>' + esc(m.subject) + '</b><span class="small muted">' + esc(H.ago(m.createdAt)) + '</span></div><div class="small muted">To: ' + esc(m.to) + '</div><pre>' + esc(m.body).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" data-inbox-link>$1</a>') + '</pre></div>'; }).join('') : '<div class="empty">No emails yet.</div>') + '</div>', {
      wide: true, mount: function (w, close) { on(w, 'click', '[data-inbox-link]', function (e, a) { e.preventDefault(); close(); var h = a.getAttribute('href'); location.hash = h.slice(h.indexOf('#')); }); }
    });
  }

  /* ================================================================ install (PWA) */
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); window.__installPrompt = e; var l = $('#install-link'); if (l) l.classList.remove('hidden'); });
  function installApp() {
    if (window.__installPrompt) { window.__installPrompt.prompt(); window.__installPrompt.userChoice.finally(function () { window.__installPrompt = null; }); return; }
    var ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    modal('Install the CHCS Portal', '<div class="modal__body stack"><div class="row"><img src="' + ASSET + 'assets/icon-192.png" width="56" height="56" alt="" style="border-radius:14px;border:1px solid var(--line)"><div><b>CHCS Portal</b><div class="small muted">Works like an app — one tap from your home screen.</div></div></div>' + (ios ? '<ol><li>Tap the <b>Share</b> button in Safari.</li><li>Choose <b>Add to Home Screen</b>.</li><li>Tap <b>Add</b>.</li></ol>' : '<ol><li>Open the browser menu (⋮).</li><li>Tap <b>Install app</b> or <b>Add to Home screen</b>.</li></ol>') + (window.matchMedia('(display-mode: standalone)').matches ? '<div class="alert alert--ok">You\'re already using the installed app.</div>' : '') + '</div>');
  }

  /* ================================================================ boot */
  window.addEventListener('hashchange', render);
  if ('serviceWorker' in navigator && CFG.sw) navigator.serviceWorker.register(CFG.sw, CFG.swScope ? { scope: CFG.swScope } : undefined).catch(function () {});
  render();
})();
