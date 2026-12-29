const { chromium } = require('playwright'); const fs = require('fs'); const { execSync } = require('child_process');
const { SP, ANON: ENV_ANON } = require('./env'); const OUT = SP + '/audit/msg'; fs.mkdirSync(OUT, { recursive: true });
const ANON = ENV_ANON; const URL_ = 'http://127.0.0.1:54321'; const N = Date.now() % 100000;
const FIRM = `Fjällservice ${N} AB`, P_EMAIL = `chef${N}@fs.test`, PW = 'Husora!2026';
const sql = (q) => execSync(`psql postgresql://postgres:postgres@127.0.0.1:54322/postgres -At -c "${q.replace(/"/g, '\\"')}"`).toString().trim();
(async () => {
  const b = await chromium.launch(); const res = []; const errs = [];
  const step = async (name, fn) => { try { const r = await fn(); res.push(`OK   ${name}${r ? ' – ' + r : ''}`); } catch (e) { res.push(`FEHL ${name} – ${e.message.split('\n')[0].slice(0, 900)}`); } };
  const device = async (label) => {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(`${label}: ${e.message}`)); p.on('dialog', (d) => d.accept());
    await p.route(/unpkg|cdnjs|openstreetmap|nominatim|paypal|open-meteo|frankfurter|er-api|allorigins|cors\.lol|google|jsdelivr/, (r) => r.abort());
    await p.goto('http://127.0.0.1:8081/index.html');
    await p.evaluate(({ url, key }) => { localStorage.clear(); localStorage.setItem('stugliv-onboarding', '{"status":"done"}'); localStorage.setItem('husora-cloud', JSON.stringify({ url, key })); }, { url: URL_, key: ANON });
    await p.reload(); await p.waitForTimeout(400); return p;
  };
  const H = await device('H');
  await step('Hausbesitzer: Menüpunkt „Partner-Portal“ öffnet Anmeldung', async () => {
    await H.evaluate(() => document.querySelector('.nav [data-page="partnerHub"]').click()); await H.waitForTimeout(300);
    const t = await H.evaluate(() => [currentPage, document.querySelector('#page-content h1')?.textContent, !!document.querySelector('[data-cloud-form=signin]')].join(' · '));
    await H.screenshot({ path: OUT + '/1-anmelden.png' }); return t;
  });
  await step('Hausbesitzer: anmelden direkt im Partner-Portal', async () => {
    await H.fill('[data-cloud-form=signin] [name=email]', 'admin@husora.test'); await H.fill('[data-cloud-form=signin] [name=password]', PW);
    await H.$eval('[data-cloud-form=signin] button[type=submit]', (e) => e.click());
    await H.waitForFunction(() => cloudReady() && !cloudState.busy && ownerSide.partners !== null && !ownerSide.busy, null, { timeout: 20000 });
    return `${await H.evaluate(() => document.querySelectorAll('.hub-tabs button').length)} Reiter · ${await H.evaluate(() => ownerSide.partners.length)} Partner`;
  });
  let CODE = '';
  await step('Hausbesitzer: Einladungscode erzeugen (Kopieren/Teilen/E-Mail/SMS)', async () => {
    await H.evaluate(() => { window.__plog = []; const L = (m) => window.__plog.push(Math.round(performance.now()) + ' ' + m); const oR = ownerRun; ownerRun = function (l) { L('run ' + l + ' busy=' + ownerSide.busy + ' loading=' + ownerSide.loading); return oR.apply(this, arguments); }; document.addEventListener('submit', (e) => L('submit ' + (e.target.dataset.ownerForm || '?') + ' busy=' + ownerSide.busy), true); document.addEventListener('click', (e) => { if (e.target.closest?.('[data-owner-form=partner]')) L('click ' + e.target.tagName + ' prevented=' + e.defaultPrevented); }); window.addEventListener('click', (e) => L('cap-click ' + (e.target.tagName || '?') + ' ' + (e.target.closest?.('[data-owner-form]')?.dataset.ownerForm || '-') + ' conn=' + e.target.isConnected), true); window.addEventListener('invalid', (e) => L('invalid ' + e.target.name), true); let bz = ownerSide.busy; Object.defineProperty(ownerSide, 'busy', { configurable: true, get: () => bz, set: (v) => { if (v !== bz) L('busy ' + JSON.stringify(v)); bz = v; } }); let c = ownerSide.code; Object.defineProperty(ownerSide, 'code', { configurable: true, get: () => c, set: (v) => { L('code ' + JSON.stringify(v)); c = v; } }); }); await H.fill('[data-owner-form=partner] [name=company_name]', FIRM); await H.fill('[data-owner-form=partner] [name=email]', P_EMAIL);
    await H.evaluate(() => window.__plog?.push(Math.round(performance.now()) + " vor Klick busy=" + ownerSide.busy + " disabled=" + document.querySelector("[data-owner-form=partner] button[type=submit]")?.disabled)); await H.waitForSelector('[data-owner-form=partner] button[type=submit]:not([disabled])', { timeout: 20000 }); await H.click('[data-owner-form=partner] button[type=submit]', { timeout: 20000 }); await H.waitForFunction(() => !ownerSide.busy, null, { timeout: 20000 }); await H.waitForTimeout(300);
    CODE = await H.evaluate(() => ownerSide.code?.code || ownerSide.error);
    const box = await H.evaluate(() => [...document.querySelectorAll('.hub-code-actions > *')].map((e) => e.textContent.trim()).join('/'));
    if (!/^HUS-/.test(CODE)) throw new Error(CODE || await H.evaluate(() => JSON.stringify({ log: window.__plog, busy: ownerSide.busy, err: ownerSide.error, page: currentPage, tab: hub.tab, name: document.querySelector('[data-owner-form=partner] [name=company_name]')?.value, disabled: document.querySelector('[data-owner-form=partner] button[type=submit]')?.disabled, docs: documents.length, imp: ownerReportsImporting, toast: document.getElementById('toast')?.textContent?.slice(0, 60), partners: (ownerSide.partners || []).length })));
    const card = await H.$$('.hub-partner'); for (const c of card) { if ((await c.textContent().catch(() => '')).includes(FIRM)) { await c.screenshot({ path: OUT + '/2-code.png' }).catch(() => {}); } }
    await H.screenshot({ path: OUT + '/2-partner-tab.png' });
    return `${CODE} · ${box} · Status: ${await H.evaluate((f) => [...document.querySelectorAll('.hub-partner')].find((c) => c.textContent.includes(f))?.querySelector('.pp-badge')?.textContent, FIRM)}`;
  });
  // Partner richtet Betrieb ein und verbindet sich
  const P = await device('P');
  await step('Partner: Betrieb anlegen und Code eingeben', async () => {
    await P.evaluate(() => ppOpen('dashboard')); await P.waitForTimeout(200);
    await P.fill('[data-pp-form=login] [name=email]', P_EMAIL); await P.fill('[data-pp-form=login] [name=password]', PW);
    await P.$eval('[data-pp-action=signup]', (e) => e.click()); await P.waitForFunction(() => !pp.busy && document.querySelector('[data-pp-form=company]'), null, { timeout: 20000 });
    await P.fill('[data-pp-form=company] [name=name]', FIRM); await P.$eval('[data-pp-form=company] button[type=submit]', (e) => e.click()); await P.waitForFunction(() => !pp.busy && ppOrg(), null, { timeout: 20000 });
    await P.evaluate(() => { pp.view = 'customers'; ppRender(); });
    await P.fill('[data-pp-form=invite-code] [name=code]', CODE); await P.$eval('[data-pp-form=invite-code] button[type=submit]', (e) => e.click()); await P.waitForFunction(() => !pp.busy, null, { timeout: 20000 });
    return await P.evaluate(() => pp.ctx.links.map((l) => l.organization_name).join(', '));
  });

  await step('Hausbesitzer auf der Übersicht: Nachrichten-Knopf oben rechts, noch ohne Zähler', async () => {
    sql(`update messages set read_at = now() where read_at is null`);
    await H.evaluate(() => { currentPage = 'dashboard'; render(); }); await H.evaluate(() => msgPoll()); await H.waitForTimeout(300);
    const st = await H.evaluate(() => [!document.getElementById('msg-wrap').hidden, document.getElementById('msg-count').hidden].join('/'));
    if (st !== 'true/true') throw new Error(st); return 'sichtbar, kein Zähler';
  });
  await step('Partner schreibt → Zähler + Hinweis oben rechts (ohne Partner-Portal zu öffnen)', async () => {
    await P.evaluate(() => { pp.view = 'customers'; ppRender(); }); await P.waitForTimeout(200);
    const link = await P.evaluate(() => pp.ctx.links[0]);
    await P.evaluate(async (l) => { await cloudFetch('/rest/v1/messages', { method: 'POST', body: { organization_id: l.organization_id, service_partner_id: l.service_partner_id, message: 'Hallo, ich war heute am Haus – alles in Ordnung, nur die Dachrinne ist voll Laub.' }, headers: { Prefer: 'return=minimal' } }); }, link);
    await H.evaluate(() => msgPoll()); await H.waitForTimeout(400);
    const count = await H.evaluate(() => document.getElementById('msg-count').hidden ? '–' : document.getElementById('msg-count').textContent);
    const toast = await H.evaluate(() => document.querySelector('.toast, #toast')?.textContent || '');
    await H.screenshot({ path: OUT + '/1-zaehler.png', clip: { x: 0, y: 0, width: 390, height: 120 } });
    if (count !== '1') throw new Error('Zähler ' + count); return `Zähler ${count} · Hinweis: ${toast.trim().slice(0, 60)}`;
  });
  await step('Panel öffnen: Absender, Vorschau, Uhrzeit', async () => {
    await H.click('#msg-toggle'); await H.waitForTimeout(200);
    const item = await H.evaluate(() => document.querySelector('#msg-panel.open [data-msg-open]')?.innerText.replace(/\s+/g, ' '));
    await H.screenshot({ path: OUT + '/2-panel.png' });
    if (!item) throw new Error('kein Eintrag'); return item.slice(0, 120);
  });
  await step('Klick außerhalb schließt das Panel', async () => {
    // Wirklich außerhalb klicken: unterhalb des Panels (bei vielen Gesprächen reicht es bis weit nach unten)
    const y = await H.evaluate(() => Math.min(Math.round(document.getElementById('msg-panel').getBoundingClientRect().bottom) + 40, innerHeight - 120));
    await H.mouse.click(200, y); await H.waitForTimeout(100);
    if (await H.evaluate(() => document.getElementById('msg-panel').classList.contains('open'))) throw new Error('noch offen'); return 'geschlossen';
  });
  await step('Eintrag antippen → Gespräch öffnet, gelesen, Zähler weg', async () => {
    await H.click('#msg-toggle'); await H.waitForTimeout(150); await H.click('#msg-panel [data-msg-open]'); await H.waitForTimeout(1200);
    const st = await H.evaluate(() => [currentPage, hub.tab, hub.thread?.kind, document.querySelectorAll('#hub-messages .pp-bubble').length, document.getElementById('msg-count').hidden].join(' · '));
    const read = sql(`select count(*) from messages m join service_partners sp on sp.id=m.service_partner_id where sp.company_name='${FIRM}' and m.read_at is not null`);
    await H.screenshot({ path: OUT + '/3-gespraech.png' });
    if (read !== '1' || !st.endsWith('true')) throw new Error(st + ' gelesen ' + read); return `${st} · gelesen in DB: ${read}`;
  });
  await step('Computer-Ansicht: Knopf neben der Glocke', async () => {
    await H.setViewportSize({ width: 1280, height: 800 }); await H.evaluate(() => { currentPage = 'dashboard'; render(); });
    await P.evaluate(async (l) => { await cloudFetch('/rest/v1/messages', { method: 'POST', body: { organization_id: l.organization_id, service_partner_id: l.service_partner_id, message: 'Soll ich die Dachrinne gleich mit reinigen? Kosten ca. 600 SEK.' }, headers: { Prefer: 'return=minimal' } }); }, await P.evaluate(() => pp.ctx.links[0]));
    await H.evaluate(() => msgPoll()); await H.waitForTimeout(300); await H.click('#msg-toggle'); await H.waitForTimeout(200);
    await H.screenshot({ path: OUT + '/4-desktop.png', clip: { x: 500, y: 0, width: 780, height: 420 } });
    const r = await H.evaluate(() => { const a = document.getElementById('msg-toggle').getBoundingClientRect(), b = document.getElementById('notify-toggle').getBoundingClientRect(); return `${Math.round(a.x)}→${Math.round(b.x)}`; });
    return `Position Nachrichten→Glocke: ${r} · Zähler ${await H.evaluate(() => document.getElementById('msg-count').textContent)}`;
  });
  await step('Abmelden: Knopf verschwindet', async () => {
    await H.evaluate(() => { cloud.session = null; render(); });
    return `versteckt: ${await H.evaluate(() => document.getElementById('msg-wrap').hidden)}`;
  });
  console.log(res.join('\n')); console.log(errs.length ? 'JS-Fehler:\n' + [...new Set(errs)].join('\n') : 'keine JS-Fehler'); await b.close();
})();
