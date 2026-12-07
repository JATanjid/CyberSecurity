// Screenshots for the administrator guide (demo portal, sample data).
const { chromium, devices } = require('playwright');
const fs = require('fs');
const OUT = '/tmp/claude-0/s/238687865606/scratchpad/guide/img/';
fs.mkdirSync(OUT, { recursive: true });
const BASE = 'http://localhost:8090/';
const HIDE = '.demo-banner,#inbox-fab,.toasts{display:none!important}';
const wait = (p, ms) => p.waitForTimeout(ms || 700);

async function login(p, email) {
  await p.goto(BASE + '#/login'); await p.waitForSelector('#login-form');
  await p.fill('#login-form [name=email]', email); await p.fill('#login-form [name=password]', 'demo1234');
  await p.click('#login-form button[type=submit]'); await wait(p, 1300);
  await p.addStyleTag({ content: HIDE });
}
async function shot(p, name, sel) {
  await p.addStyleTag({ content: HIDE });
  await wait(p, 350);
  const o = { path: OUT + name + '.jpg', type: 'jpeg', quality: 78 };
  if (sel) { const el = p.locator(sel).first(); await el.screenshot(o); } else await p.screenshot(o);
  console.log('shot', name);
}
async function go(p, hash, sel) { await p.goto(BASE + hash); if (sel) await p.waitForSelector(sel, { timeout: 30000 }).catch(() => {}); await wait(p, 900); }
async function closeModal(p) { const c = p.locator('.modal [data-close]').first(); if (await c.count()) await c.click(); await wait(p, 300); }

(async () => {
  const b = await chromium.launch();
  const tinyPdf = fs.readFileSync('/tmp/claude-0/s/238687865606/scratchpad/shots/inf-out.pdf').toString('base64');
  // ---- sample activity: the RN submits two notes, clocks a visit
  const ctxRn = await b.newContext({ viewport: { width: 1280, height: 800 } }), rn = await ctxRn.newPage();
  await login(rn, 'rn@chcs.demo');
  const state = await rn.evaluate(async (pdf) => {
    for (const [n, k, t] of [['Dorothy Williams', 'infusion', 'Infusion'], ['Rosa Martinez', 'soc', 'Start of Care']]) {
      await API.post('notes', { patientName: n, visitDate: new Date().toISOString().slice(0, 10), noteKey: k, noteType: t, pages: 5, data: {}, files: [{ name: t.replace(/ /g, '_') + '_' + n.replace(/ /g, '_') + '.pdf', data: pdf }] });
    }
    var db = JSON.parse(localStorage.getItem('chcs_portal_demo_v1')); db.session = null; return JSON.stringify(db);
  }, tinyPdf);
  await ctxRn.close();

  // ---- administrator, desktop
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } }), p = await ctx.newPage();
  await p.goto(BASE); await p.evaluate((s) => localStorage.setItem('chcs_portal_demo_v1', s), state);
  await p.goto(BASE + '#/login'); await wait(p, 600);
  await shot(p, '00-login');
  await login(p, 'admin@chcs.demo');
  await go(p, '#/dashboard', '.stats'); await shot(p, '01-dashboard');
  await go(p, '#/admin/users?tab=active', '#invite'); await shot(p, '02-users');
  await p.click('#invite'); await p.waitForSelector('#inv'); await p.check('input[name=how][value=pw]'); await p.click('[data-pw-gen="inv-pass"]'); await shot(p, '03-add-user', '.modal__card'); await closeModal(p);
  const uid = await p.evaluate(async () => (await API.get('users')).find(u => u.email === 'rn@chcs.demo').id);
  await p.click('[data-user="' + uid + '"]'); await p.waitForSelector('#ue'); await shot(p, '04-manage-user'); await closeModal(p);
  await go(p, '#/admin/designations', '#new-des'); await shot(p, '05-designations');
  await p.click('[data-des]'); await wait(p, 500); await shot(p, '06-designation-edit'); await closeModal(p);
  await go(p, '#/clock'); await shot(p, '07-clock');
  await go(p, '#/worked'); await shot(p, '08-worked');
  await go(p, '#/approvals'); await shot(p, '09-approvals');
  await go(p, '#/payroll'); await shot(p, '10-payroll');
  await go(p, '#/leave'); await shot(p, '11-leave');
  await go(p, '#/dutysheets?tab=assigned'); await shot(p, '12-dutysheets');
  const asb = p.locator('button:has-text("Assign")').first(); if (await asb.count()) { await asb.click(); await wait(p, 700); await shot(p, '13-assign-timesheet', '.modal__card'); await closeModal(p); }
  await go(p, '#/cases'); await shot(p, '14-cases');
  const c1 = p.locator('a[href^="#/cases/"]').first(); if (await c1.count()) { await c1.click(); await wait(p, 900); await shot(p, '15-case'); }
  await go(p, '#/calls'); await shot(p, '16-calls');
  await go(p, '#/tasks'); await shot(p, '17-tasks');
  await go(p, '#/calendar'); await shot(p, '18-calendar');
  await go(p, '#/chat'); const conv = p.locator('a[href^="#/chat/"]').first(); if (await conv.count()) { await conv.click(); await wait(p, 900); } await shot(p, '19-chat');
  await go(p, '#/assessment', '.note-cards'); await shot(p, '20-visit-note');
  await go(p, '#/assessment?view=templates', '.vn-toolbar'); await shot(p, '21-templates');
  await p.click('#tp-assign'); await p.waitForSelector('#an-form'); await shot(p, '22-assign-note', '.modal__card'); await closeModal(p);
  await p.click('#tp-upload'); await p.waitForSelector('#uf-drop'); await shot(p, '23-upload-form', '.modal__card'); await closeModal(p);
  await go(p, '#/notes?tab=submitted'); await shot(p, '24-submitted-notes');
  const rv = p.locator('[data-note-review]').first(); if (await rv.count()) { await rv.click(); await wait(p, 600); await shot(p, '25-note-review', '.modal__card'); await closeModal(p); }
  await go(p, '#/assessment?type=soc', '#vn .vn-step'); await wait(p, 900); await shot(p, '26-soc-desktop');
  await go(p, '#/inservices'); await shot(p, '27-inservices');
  await go(p, '#/admin/training'); await shot(p, '28-training-setup');
  await go(p, '#/admin/inservice-review'); await shot(p, '29-inservice-review');
  await go(p, '#/orientation'); await shot(p, '30-orientation');
  await go(p, '#/credentials'); await shot(p, '31-credentials');
  await go(p, '#/directory'); await shot(p, '32-directory');
  await go(p, '#/applications'); await shot(p, '33-applications');
  await go(p, '#/news'); await shot(p, '34-news');
  await go(p, '#/forms'); await shot(p, '35-forms');
  await go(p, '#/admin/email', '#em'); await p.check('input[name=provider][value=smtp]'); await wait(p, 300); await shot(p, '36-email');
  await go(p, '#/admin/website'); await shot(p, '37-website');
  await go(p, '#/admin/audit'); await shot(p, '38-audit');
  await go(p, '#/profile'); await shot(p, '39-profile');
  await ctx.close();

  // ---- phones: the nurse's day
  const ph = await b.newContext({ ...devices['iPhone 13'] }), m = await ph.newPage();
  await m.goto(BASE); await m.evaluate((s) => localStorage.setItem('chcs_portal_demo_v1', s), state);
  await login(m, 'rn@chcs.demo');
  await go(m, '#/dashboard'); await shot(m, '50-phone-dashboard');
  await go(m, '#/assessment', '.note-cards'); await shot(m, '51-phone-visit-note');
  await go(m, '#/assessment?type=soc', '#vn .vn-step'); await wait(m, 800); await shot(m, '52-phone-soc');
  await go(m, '#/assessment?type=infusion', '#vn .vn-step'); await wait(m, 800); await shot(m, '53-phone-infusion');
  await m.evaluate(() => API.post('auth/logout')); await login(m, 'hha@chcs.demo');
  await go(m, '#/timesheet'); await shot(m, '54-phone-timesheet');
  await go(m, '#/inservices'); await shot(m, '55-phone-inservices');
  await ph.close();
  await b.close();
})().catch(e => { console.error('FAILED', e); process.exit(1); });
