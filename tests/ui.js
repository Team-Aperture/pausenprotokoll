#!/usr/bin/env node
/**
 * PAUSENPROTOKOLL — the game in a real browser
 *
 *   node tests/ui.js              every case, four at a time (about a minute)
 *   node tests/ui.js finale       only the cases with that word in the name
 *   PP_ALL=1 node tests/ui.js durchlauf
 *                                 the playthrough in four more windows
 *
 * Needs Playwright with a Chromium (`npm i playwright`), nothing else: the
 * files are served from here. Two complete playthroughs, and one case for
 * every bug that was once in the game and must not come back. Each case
 * starts from its own save, so they can run in any order and side by side.
 */
'use strict';
const fs = require('fs'), http = require('http'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..');
const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', png: 'image/png', webp: 'image/webp', jpg: 'image/jpeg', woff2: 'font/woff2' };

/* ─── SAVES ─────────────────────────────────────────────────── */
const SAID = ['terminal', 'tisch', 'fundkiste', 'schrank', 'kaffee_open', 'plan_open', 'anzeige_open', 'maschine_locked', 'anzeige_locked', 'tuer', 'radio', 'radio_normal', 'gaeste', 'bw', 'pflanze_m'];
const ALL = { antrag: true, kaffee: true, dienstplan: true, anzeige: true, cup: true, tee: true };
const OVER = { ...ALL, fertig: true };
const record = resets => ({ resets, hints: 2, playMs: 1380000, antragSubmits: 2, planSubmits: 1, kaffeeSteps: 9, teaMadeByPlayer: true, discoveries: { found: 22, total: 29 }, at: 1 });
const save = (flags, more) => ({
  v: 2, settings: { muted: true, music: true },
  progress: { started: true, startedAt: 1, playMs: 1, flags: { ...Object.fromEntries(SAID.map(k => ['said_' + k, true])), ...flags }, seen: {}, notes: [], puzzles: (more || {}).puzzles || {}, hints: {}, counters: {} },
  awards: [], finished: (more || {}).finished || null, completions: (more || {}).finished ? 1 : 0, migrated: true,
});

/* ─── HANDS ─────────────────────────────────────────────────── */
let base = '';
async function open(browser, W, H, state, opts) {
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, ...(opts || {}) });
  const p = await ctx.newPage();
  p.errors = [];
  p.on('console', m => { if (m.type() === 'error' && !/404/.test(m.text())) p.errors.push(m.text()); });
  p.on('pageerror', e => p.errors.push(e.message));
  if (state) await p.addInitScript(s => { if (!sessionStorage.i) { sessionStorage.i = 1; localStorage.setItem('pp_state_v2', s); } }, JSON.stringify(state));
  await p.goto(base + '/index.html');
  await p.waitForTimeout(700);
  p.zz = ms => p.waitForTimeout(ms);
  p.has = (sel, cls) => p.$eval(sel, (e, c) => e.classList.contains(c), cls);
  p.shown = async sel => !!(await p.$(sel)) && p.isVisible(sel);
  p.flag = k => p.evaluate(k => !!PPState.flag(k), k);
  p.quiet = async () => { for (let i = 0; i < 60 && await p.evaluate(() => PPDialogue.isBusy()); i++) { await p.click('#dlgBox', { timeout: 900 }).catch(() => {}); await p.zz(50); } };
  p.enter = async () => { await p.click('#cafActions .caf-btn.primary'); await p.zz(1000); await p.quiet(); };
  // Until the room has stopped turning, however long that takes here.
  p.still = () => p.evaluate(() => new Promise(done => {
    const w = document.getElementById('cafWorld'), t0 = performance.now(); let last = null, same = 0;
    const look = () => { const x = w.getBoundingClientRect().left; same = x === last ? same + 1 : 0; last = x; same > 5 || performance.now() - t0 > 4000 ? done() : requestAnimationFrame(look); };
    setTimeout(look, 80);
  }));
  p.use = async id => { await p.focus(`.hotspot[data-id="${id}"]`); await p.still(); await p.click(`.hotspot[data-id="${id}"]`); await p.zz(220); };
  p.terminal = async () => { await p.use('terminal'); await p.zz(2150); await p.quiet(); };
  return p;
}
const cases = [];
const test = (name, fn) => cases.push({ name, fn });
const is = (cond, what, got) => { if (!cond) throw new Error(what + (got === undefined ? '' : ' — ' + JSON.stringify(got))); };

/* ─── FROM START TO FINISH ──────────────────────────────────── */
async function playthrough(b, W, H, opts) {
  const p = await open(b, W, H, null, opts);
  await p.click('#cafActions .caf-btn.primary'); await p.zz(500);
  is(await p.shown('#endSkip'), 'the introduction can be skipped');
  await p.click('#endSkip'); await p.zz(1100);
  for (const id of ['brett', 'tuer', 'pflanze', 'maschine']) {
    await p.use(id);
    const n = await p.$$eval('.sheet-doctab', t => t.length);
    for (let i = 0; i < n; i++) await p.click(`.sheet-doctab[data-i="${i}"]`);
    await p.quiet(); await p.click('#inspectClose'); await p.zz(120);
  }
  await p.terminal(); await p.click('#hubAntrag'); await p.zz(200);
  const words = { '1d': 'TEE', '2d': 'Wasser', '3a': 'ruhepause', '3d': 'RUHEZONE', '4d': 'ERHOLUNG', '5a': 'ZWEI', '6a': 'NICHTSTUN' };
  const put = async (id, w) => { await p.click(`.pa-field[data-id="${id}"]`); await p.fill('#paInput', w); await p.press('#paInput', 'Enter'); };
  for (const [id, w] of Object.entries(words)) await put(id, w);
  await p.click('#paSubmit'); await p.zz(200);
  is(/BEANSTANDET: 1 Feld \(2↓\)/.test(await p.textContent('#paStamp')), 'exactly the wrong field is rejected', await p.textContent('#paStamp'));
  await p.quiet(); await put('2d', 'KAFFEE'); await p.click('#paSubmit'); await p.zz(300); await p.quiet();
  is(await p.flag('antrag'), 'form approved');
  await p.click('#termBack'); await p.zz(1300);
  await p.use('geschirr'); await p.quiet(); await p.click('#inspectActions .caf-btn'); await p.zz(200); await p.quiet();
  await p.use('maschine'); await p.quiet();
  for (const op of ['fillB', 'bToA', 'emptyA', 'bToA', 'emptyA', 'bToA', 'fillB', 'bToA', 'brewB']) await p.click(`.km-op[data-op="${op}"]`);
  await p.zz(1900); await p.quiet(); is(await p.flag('kaffee'), 'coffee brewed'); await p.click('#closeupBack');
  await p.use('dienstplan'); await p.quiet();
  await p.click('.dp-slot[data-u="0"][data-t="3"]'); await p.click('.dp-slot[data-u="1"][data-t="3"]');
  await p.click('.dp-unit[data-u="2"]'); await p.click('#dpRight'); await p.click('#dpSubmit'); await p.zz(200); await p.quiet();
  is(await p.flag('dienstplan'), 'roster approved'); await p.click('#closeupBack');
  await p.use('anzeige'); await p.quiet();
  for (const i of await p.evaluate(() => PPAnzeige.SOL.flat().map((v, i) => v ? i : -1).filter(i => i >= 0))) await (opts && opts.hasTouch ? p.tap(`.ra-cell[data-i="${i}"]`) : p.click(`.ra-cell[data-i="${i}"]`));
  await p.zz(200); await p.quiet(); is(await p.flag('anzeige'), 'display repaired'); await p.click('#closeupBack');
  is(!(await p.content()).includes('000° 00.000'), 'no Zieldaten anywhere before the end');
  await p.terminal(); await p.click('#hubBegin'); await p.zz(1900); await p.quiet();
  await p.waitForSelector('#results:not(.hidden)', { timeout: 25000 }); await p.zz(300);
  is((await p.textContent('.res-rank-letter')) === 'A', 'rank A for ten quiet seconds');
  is(await p.evaluate(() => { const r = document.getElementById('resContinue').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; }), '[ WEITER ] is on the screen without scrolling');
  await p.click('#resContinue'); await p.zz(300); await p.click('#endSkip'); await p.zz(300);
  is(await p.shown('.ec-value'), 'Zieldaten released');
  await p.click('#endBack'); await p.zz(400);
  is(await p.evaluate(() => PPCafeteria.getMode() === 'explore' && document.body.classList.contains('break-on')), 'and back into the room, where they sit');
  is(!(await p.flag('radio_piep')), 'the radio kept quiet all the way through');
  is(await p.evaluate(() => PPCanon.logged().length === 0), 'nothing out of canon was said');
  return p;
}
test('durchlauf am rechner', b => playthrough(b, 1366, 768));
test('durchlauf am telefon', b => playthrough(b, 390, 844, { hasTouch: true, isMobile: true }));
/* The same walk through more windows, when asked for:  PP_ALL=1 node tests/ui.js durchlauf */
if (process.env.PP_ALL) {
  test('durchlauf in full hd', b => playthrough(b, 1920, 1080));
  test('durchlauf am kleinen telefon', b => playthrough(b, 360, 640, { hasTouch: true, isMobile: true }));
  test('durchlauf am telefon, quer', b => playthrough(b, 740, 360, { hasTouch: true, isMobile: true }));
  test('durchlauf mit weniger bewegung', b => playthrough(b, 1280, 720, { reducedMotion: 'reduce' }));
}

/* ─── BUGS THAT WERE HERE ONCE ──────────────────────────────── */
test('kaffee: weggehen während des brühens verliert nichts', async b => {
  const p = await open(b, 1280, 720, save({ antrag: true, cup: true }, { puzzles: { kaffee: { a: 4, b: 6, history: [] } } }));
  await p.enter(); await p.use('maschine'); await p.click('.km-op[data-op="brewB"]'); await p.zz(250);
  await p.keyboard.press('Escape'); await p.zz(300);
  is(await p.flag('kaffee'), 'the brew counts');
  return p;
});
test('terminal: escape im flug lässt keinen toten bildschirm stehen', async b => {
  const p = await open(b, 1280, 720, save({}));
  await p.enter(); await p.focus('.hotspot[data-id="terminal"]'); await p.zz(600); await p.keyboard.press('Enter'); await p.zz(900);
  await p.keyboard.press('Escape'); await p.zz(3000);
  is(!(await p.has('#deck', 'on')) && await p.evaluate(() => PPCafeteria.getMode()) === 'explore', 'back in the room');
  return p;
});
test('tastatur: jeder gegenstand kommt ganz ins bild', async b => {
  const p = await open(b, 1280, 720, save({}));
  await p.enter(); await p.focus('.hotspot');
  const n = await p.$$eval('.hotspot', h => h.length);
  for (let i = 0; i < n; i++) {
    await p.still();
    const r = await p.evaluate(() => { const e = document.activeElement, b = e.getBoundingClientRect(); return { id: e.dataset.id, l: Math.round(b.left), r: Math.round(b.right), scroll: document.getElementById('cafStage').scrollLeft }; });
    is(r.l >= -1 && r.r <= 1281 && r.scroll === 0, 'in view, and nothing scrolled by the browser', r);
    await p.keyboard.press('Tab');
  }
  return p;
});
test('tastatur: die kamera trifft den bildschirm auch aus der drehung', async b => {
  const p = await open(b, 390, 844, save({}));
  await p.enter(); await p.evaluate(() => PPCafeteria.panBy(99999)); await p.zz(650);
  await p.focus('.hotspot[data-id="terminal"]'); await p.keyboard.press('Enter'); await p.zz(2450);
  const off = await p.evaluate(() => { const r = document.getElementById('cafTermScreen').getBoundingClientRect(); return Math.round(r.left + r.width / 2 - innerWidth / 2); });
  is(Math.abs(off) < 12, 'centred', off);
  return p;
});
test('raum: drücken verschiebt nichts', async b => {
  const p = await open(b, 390, 844, save({}));
  await p.enter(); await p.evaluate(() => PPCafeteria.panBy(99999)); await p.zz(650);
  const o = await p.evaluate(() => { const h = [...document.querySelectorAll('.hotspot')].map(h => ({ id: h.dataset.id, r: h.getBoundingClientRect() })).find(o => o.r.left < innerWidth - 24 && o.r.right > innerWidth + 10 && o.r.top > 90); return { id: h.id, x: h.r.left + 14, y: h.r.top + h.r.height / 2, l: h.r.left }; });
  await p.mouse.move(o.x, o.y); await p.mouse.down(); await p.zz(400);
  const l = await p.$eval(`.hotspot[data-id="${o.id}"]`, e => e.getBoundingClientRect().left); await p.mouse.up(); await p.zz(300);
  is(Math.abs(l - o.l) < 2, 'the pressed object stays where it is', l - o.l);
  is(await p.shown('#inspect'), 'and the press arrives');
  return p;
});
test('raum: nach dem wischen zählt gleich das nächste tippen', async b => {
  const p = await open(b, 1280, 720, save({}));
  await p.enter(); await p.evaluate(() => PPCafeteria.look(document.getElementById('cafTable'), false)); await p.zz(100);
  const r = await (await p.$('.hotspot[data-id="tisch"]')).boundingBox(), x = r.x + r.width / 2, y = r.y + r.height * 0.4;
  await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x - 120, y, { steps: 5 }); await p.mouse.up();
  is(!await p.shown('#inspect'), 'letting go of the room opens nothing');
  await p.mouse.down(); await p.mouse.up(); await p.zz(100);
  is(await p.shown('#inspect'), 'the press right after it does');
  return p;
});
test('raum: angesehenes verliert seine markierung', async b => {
  const p = await open(b, 1280, 720, save({}));
  await p.enter(); is(await p.has('.hotspot[data-id="brett"]', 'fresh'), 'marked at first');
  await p.use('brett'); is(!(await p.has('.hotspot[data-id="brett"]', 'fresh')), 'not any more');
  return p;
});
test('radio: piept von allein und ist danach ganz normal', async b => {
  const p = await open(b, 1280, 720, save({ said_radio: false, said_radio_normal: false, radio_next: 1 }));
  const text = () => p.textContent('#inspectBody');
  await p.enter(); await p.evaluate(() => {
    window.tones = 0; const tone = PPAudio.tone; PPAudio.tone = o => { if (o && o.freq === PPSignal.TONE) window.tones++; return tone(o); };
    PPCafeteria.look(document.getElementById('cafRadio'), false);
  });
  await p.waitForFunction(() => document.body.classList.contains('radio-an'), null, { timeout: 9000 });
  await p.zz(500); is(await p.evaluate(() => getComputedStyle(document.querySelector('.radio-dial')).fill) === 'rgb(255, 214, 148)', 'the dial lights up, plug or no plug');
  await p.waitForFunction(() => !document.body.classList.contains('radio-an'), null, { timeout: 9000 });
  is(await p.evaluate(() => window.tones) === 6, 'six tones', await p.evaluate(() => window.tones));
  const f = await p.evaluate(() => { const g = PPState.progress(); return [g.flags.radio_piep, Math.round((g.flags.radio_next - g.playMs) / 60000)]; });
  is(f[0] === 1 && f[1] === 20, 'once, and the next in twenty minutes', f);
  await p.use('radio'); is(/ganz normales Radio/.test(await text()) && /GEPRÜFT\. NORMAL\./.test(await text()), 'and it is a completely normal radio', await text());
  is(await p.$$eval('#inspectActions button', x => x.length) === 0, 'with nothing on it to press');
  await p.zz(1700); is(/gepiept/.test(await p.textContent('#dlgText')), 'somebody noticed', await p.textContent('#dlgText'));
  return p;
});
test('radio: nur, wenn man es sieht und sonst nichts los ist', async b => {
  const p = await open(b, 390, 844, save({ ...ALL, radio_next: 1 }), { hasTouch: true, isMobile: true });
  await p.enter(); await p.evaluate(() => PPCafeteria.panBy(99999)); await p.zz(6500);
  is(!(await p.flag('radio_piep')), 'not while it is out of sight');
  await p.use('radio'); is(/läuft nicht/.test(await p.textContent('#inspectBody')), 'until then it is just a radio that is off', await p.textContent('#inspectBody'));
  await p.zz(6000); is(!(await p.flag('radio_piep')), 'not behind a sheet either'); await p.quiet(); await p.click('#inspectClose');
  await p.waitForFunction(() => document.body.classList.contains('radio-an'), null, { timeout: 9000 });
  await p.evaluate(() => PPStory.beginBreak()); is(!(await p.has('body', 'radio-an')), 'and the break shuts it up at once');
  return p;
});
test('ruheanzeige: scrollen mit dem finger schaltet nichts ein', async b => {
  const p = await open(b, 390, 844, save({ antrag: true, cup: true, kaffee: true, dienstplan: true }), { hasTouch: true, isMobile: true });
  await p.enter(); await p.evaluate(() => PPStory.use('anzeige')); await p.zz(300);
  const c = await p.context().newCDPSession(p), r = await (await p.$('.ra-cell[data-i="40"]')).boundingBox(), x = r.x + 9, y = r.y + 9;
  const t = (type, pts) => c.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
  await t('touchStart', [{ x, y }]); for (let k = 1; k < 8; k++) { await t('touchMove', [{ x, y: y - k * 18 }]); await p.zz(16); } await t('touchEnd', []); await p.zz(200);
  is(await p.$$eval('.ra-cell.on', e => e.length) === 0, 'no lamp');
  await p.tap('.ra-cell[data-i="40"]'); is(await p.$$eval('.ra-cell.on', e => e.length) === 1, 'a tap is one lamp');
  return p;
});
test('ruheanzeige: weggehen mit gedrückter maus verliert die lampe nicht', async b => {
  const almost = { antrag: true, cup: true, kaffee: true, dienstplan: true };
  const p = await open(b, 1280, 720, save(almost));
  await p.enter();
  const last = await p.evaluate(() => { const s = PPAnzeige.SOL.flat(), last = s.lastIndexOf(1); PPState.puzzle('anzeige', { cells: s.map((v, i) => i === last ? 0 : v), wrong: false }); return last; });
  await p.use('anzeige'); await p.quiet();
  const r = await (await p.$(`.ra-cell[data-i="${last}"]`)).boundingBox();
  await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await p.mouse.down(); await p.keyboard.press('Escape'); await p.zz(200); await p.mouse.up();
  is(await p.flag('anzeige'), 'the last lamp counts although the panel closed under it');
  // and a finished picture that was never filed is filed when somebody looks
  await p.quiet(); await p.evaluate(() => { PPState.flag('anzeige', false); PPStory.refresh(); }); await p.use('anzeige'); await p.zz(200);
  is(await p.flag('anzeige'), 'a complete picture repairs the display on sight');
  return p;
});
test('dienstplan: antippen und schieben', async b => {
  const p = await open(b, 1280, 720, save({ antrag: true }));
  await p.enter(); await p.use('dienstplan');
  const at = async (u, t) => { const r = await (await p.$(`.dp-slot[data-u="${u}"][data-t="${t}"]`)).boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2]; };
  const starts = () => p.evaluate(() => PPState.puzzle('dienstplan').starts);
  await p.click('.dp-slot[data-u="1"][data-t="3"]'); is((await starts())[1] === 3, 'one tap in another row is enough', await starts());
  const [x, y] = await at(0, 0), [x3] = await at(0, 3);
  await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x3, y, { steps: 6 }); await p.mouse.up(); await p.zz(60);
  is((await starts())[0] === 3, 'a break can be pushed', await starts());
  await p.click('.dp-slot[data-u="2"][data-t="1"]'); is(/gesperrt/.test(await p.textContent('#dpResult')), 'a blocked time says so');
  return p;
});
test('dienstplan: die beanstandung ist zu lesen, auch wenn die beiden antworten', async b => {
  const p = await open(b, 1366, 768, save({ antrag: true }));
  await p.enter(); await p.use('dienstplan'); await p.quiet(); await p.click('#dpSubmit'); await p.zz(500);
  const o = await p.evaluate(() => { const r = document.getElementById('dpResult').getBoundingClientRect(), box = document.querySelector('#closeup .closeup-body').getBoundingClientRect(); return { talk: PPDialogue.isBusy(), top: Math.round(r.top), bottom: Math.round(r.bottom), from: Math.round(box.top), to: Math.round(box.bottom) }; });
  is(o.talk && o.top >= o.from && o.bottom <= o.to + 1, 'the whole objection is in the part of the board that can be seen', o);
  return p;
});
test('terminal: die erste zeile steht unter der leiste, auch auf der seite', async b => {
  const p = await open(b, 740, 360, save({}), { hasTouch: true, isMobile: true });
  await p.enter(); await p.terminal();
  const gap = () => p.evaluate(() => Math.round(document.querySelector('#termHub .hub-kicker').getBoundingClientRect().top - document.querySelector('.sys-bar').getBoundingClientRect().bottom));
  is(await gap() >= 0, 'at 740×360', await gap());
  await p.setViewportSize({ width: 568, height: 320 }); await p.zz(400); is(await gap() >= 0, 'at 568×320, where the bar wrapped', await gap());
  await p.setViewportSize({ width: 360, height: 640 }); await p.zz(400); is(await gap() >= 0, 'and upright', await gap());
  return p;
});
test('erfolge: die karte ist auch am terminal zu sehen', async b => {
  const p = await open(b, 1280, 720, save({}));
  await p.enter(); await p.terminal();
  await p.evaluate(() => { PPDialogue.say([{ speaker: 'SYSTEM', text: 'EINEN MOMENT.' }]); PPStory.award('tee'); }); await p.zz(700);
  is(!(await p.$('.award-toast')), 'never over a conversation');
  await p.quiet(); await p.zz(900); is(await p.$eval('.award-toast.on', e => e.getBoundingClientRect().width > 100), 'visible afterwards');
  return p;
});
test('erfolge: die karte liegt am telefon nicht auf den knöpfen', async b => {
  const p = await open(b, 360, 640, save({ antrag: true, cup: true }), { hasTouch: true, isMobile: true });
  const free = () => p.evaluate(() => { const t = document.querySelector('.award-toast.on').getBoundingClientRect(); return [...document.querySelectorAll('#roomHud button, #closeup button')].filter(b => b.offsetParent).every(b => { const q = b.getBoundingClientRect(); return q.bottom <= t.top || q.top >= t.bottom || q.right <= t.left || q.left >= t.right; }); });
  await p.enter(); await p.evaluate(() => PPStory.award('tee')); await p.waitForSelector('.award-toast.on'); is(await free(), 'under the two rows at the top of the room');
  await p.waitForSelector('.award-toast', { state: 'detached', timeout: 9000 }); await p.evaluate(() => PPStory.use('maschine')); await p.zz(300); await p.quiet();
  await p.evaluate(() => PPStory.award('kaffee9')); await p.waitForSelector('.award-toast.on'); is(await free(), 'and under the head of a close-up');
  return p;
});
test('dialoge: daneben tippen schließt, erfolge führen ins menü zurück', async b => {
  const p = await open(b, 1280, 720, save({}));
  await p.enter(); await p.click('#hudNotes'); await p.zz(100); await p.mouse.click(20, 400); await p.zz(100); is(!(await p.shown('#notebook')), 'closed');
  await p.click('#hudMenu'); await p.zz(100); await p.click('#pmAwards'); await p.zz(100); await p.click('#awardsClose'); await p.zz(100); is(await p.shown('#pauseMenu'), 'back in the menu');
  return p;
});
test('finale: beide sitzen, alles ist still, nichts dreht sich weg', async b => {
  const p = await open(b, 1280, 720, save(ALL));
  await p.enter(); await p.terminal(); await p.click('#hubBegin'); await p.zz(700); await p.keyboard.press('Escape');
  is(!(await p.shown('#pauseMenu')), 'no menu on the way to the table');
  await p.zz(1500); is(await p.has('body', 'break-on'), 'sitting before the ten seconds'); await p.quiet(); await p.waitForSelector('#finale:not(.hidden)');
  is(await p.evaluate(() => PPMusic.status().hushed), 'no music'); const x =() => p.evaluate(() => getComputedStyle(document.getElementById('cafWorld')).transform); const a = await x();
  await p.keyboard.press('ArrowRight'); await p.mouse.wheel(300, 0); await p.zz(600); is(a === await x(), 'the room holds still');
  await p.waitForSelector('.final-bait:not(.hidden)'); await p.click('.final-bait'); is(await p.flag('anzeige'), 'pressing it undoes nothing');
  return p;
});
test('finale: der knopf steht still und verdeckt die beiden nicht', async b => {
  const p = await open(b, 360, 640, save(ALL), { hasTouch: true, isMobile: true });
  await p.enter(); await p.evaluate(() => PPStory.beginBreak()); await p.zz(1900); await p.quiet();
  await p.waitForSelector('.final-bait:not(.hidden)', { timeout: 15000 });
  const look = () => p.evaluate(() => {
    const r = e => e.getBoundingClientRect(), box = e => e ? (q => [q.left, q.top, q.width, q.height].map(Math.round).join())(r(e)) : '';
    const heads = [...document.querySelectorAll('.caf-crew .crew-sit svg *')].map(r).filter(q => q.width && q.height).map(q => q.top);
    return { slot: box(document.getElementById('finalSlot')), bait: box(document.querySelector('.final-bait')), foot: Math.round(r(document.querySelector('.final-foot')).bottom), crew: Math.round(Math.min(...heads)) };
  });
  const a = await look(); is(a.foot <= a.crew, 'the count stands above the two, not in front of them', a);
  await p.waitForFunction(() => PPDialogue.isBusy(), null, { timeout: 9000 }); await p.zz(600);
  const c = await look(); is(c.bait === a.bait && c.slot === a.slot, 'the button is where it was once they start talking, longer label and all', [a.bait, c.bait]);
  await p.setViewportSize({ width: 740, height: 360 }); await p.zz(500);
  const d = await look(); is(d.foot <= d.crew, 'the same on a phone lying on its side', d);
  return p;
});
test('finale: wer mittendrin geht, findet keinen tee vor, den niemand gekocht hat', async b => {
  const p = await open(b, 1280, 720, save({ antrag: true, kaffee: true, dienstplan: true, anzeige: true, cup: true }));
  await p.enter(); await p.evaluate(() => PPStory.beginBreak()); await p.zz(600);
  is(await p.has('body', 'tee-done') && !(await p.flag('tee')), 'his mug is on the table, and nothing is filed yet');
  await p.reload(); await p.zz(700); await p.enter();
  is(!(await p.flag('tee')) && !(await p.has('#crewR3mi', 'has-cup')), 'after leaving in the middle R-3MI still has no tea');
  await p.click('#hudNotes'); await p.zz(150); is(!(await p.has('.nb-steps:last-of-type li', 'done')), 'and the notebook does not claim one was made');
  return p;
});
test('finale: die nachkalibrierung zählt nur, wenn sie besser ist', async b => {
  const p = await open(b, 1280, 720, save(OVER, { finished: record(3) }));
  await p.enter(); await p.terminal(); is(/NACHKALIBRIERUNG/.test(await p.textContent('#hubBegin')), 'offered at the terminal');
  const o = await p.evaluate(() => { const r = document.getElementById('hubBegin').getBoundingClientRect(), s = document.getElementById('deckScreen').getBoundingClientRect(); return { seen: r.top >= s.top && r.bottom <= s.bottom, focus: document.activeElement.id }; });
  is(o.seen && o.focus === 'hubBegin', 'above the list, in view and in focus', o);
  await p.click('#hubBegin'); await p.zz(1900); await p.quiet(); await p.waitForSelector('#results:not(.hidden)', { timeout: 25000 });
  const r = await p.evaluate(() => [PPState.finished().resets, PPState.finished().hints, PPState.completions(), PPState.hasAward('selbst')]); is(JSON.stringify(r) === '[0,2,1,true]', 'better attempt filed, nothing else touched', r);
  return p;
});
test('dialog: eine angetippte zeile bleibt lesbar', async b => {
  const p = await open(b, 1280, 720, save({ antrag: true, kaffee: true }));
  await p.enter(); await p.evaluate(() => PPDialogue.say([{ speaker: 'R-3MI', text: '„' + 'Fünf Einheiten, zwei Stühle. '.repeat(3) + '“' }], { auto: true }));
  await p.zz(200); await p.click('#dlgBox'); await p.zz(3000);
  is(await p.evaluate(() => PPDialogue.isBusy()), 'ninety letters take longer than two seconds'); await p.click('#dlgBox'); await p.zz(100);
  is(!await p.evaluate(() => PPDialogue.isBusy()), 'a second tap moves on at once');
  return p;
});
test('menü: der abspann lässt sich noch einmal ansehen', async b => {
  const p = await open(b, 360, 640, save(OVER, { finished: record(1) }));
  is(await p.$$eval('#cafActions .caf-btn', bs => bs.every(e => e.scrollWidth <= e.clientWidth && e.offsetHeight < 60)), 'every button fits');
  await p.click('#cafActions .caf-btn:has-text("ABSPANN")'); await p.zz(400); await p.click('#endSkip'); await p.zz(300);
  is(await p.shown('.ec-value'), 'with the Zieldaten at the end'); await p.click('#endBack'); await p.zz(500);
  is(!(await p.has('#cafMenu', 'leaving')) && !(await p.evaluate(() => PPMusic.status().hushed)), 'and back to the menu it came from');
  return p;
});
test('menü: zieldaten führen dahin zurück, wo es draufsteht', async b => {
  const p = await open(b, 1280, 720, save(OVER, { finished: record(1) }));
  await p.click('#cafActions .caf-btn:has-text("ZIELDATEN")'); await p.zz(300); is(/HAUPTMENÜ/.test(await p.textContent('#endBack')), 'labelled');
  await p.click('#endBack'); await p.zz(300); is(!(await p.has('#cafMenu', 'leaving')), 'menu');
  return p;
});
test('neu beginnen: auch der raum fängt von vorn an', async b => {
  const p = await open(b, 1280, 720, save({ ...OVER, radio_piep: 2 }, { finished: record(1) }));
  await p.click('#cafActions .caf-btn:has-text("NEU BEGINNEN")'); await p.zz(100); await p.click('#confirmYes'); await p.zz(300);
  is(!(await p.has('body', 'break-on')) && !(await p.$('.ra-mini.lit')) && !(await p.flag('radio_piep')), 'standing, noise, and a radio nobody has heard');
  is(await p.shown('#cafActions .caf-btn:has-text("ZIELDATEN")'), 'what was earned stays');
  return p;
});
test('geheimes ende: fortschritt bleibt, keine zieldaten', async b => {
  const p = await open(b, 1280, 720, save({ antrag: true }));
  await p.enter(); await p.terminal(); const r = await (await p.$('#deckPower')).boundingBox();
  await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await p.mouse.down(); await p.zz(400); await p.mouse.up(); is(!(await p.evaluate(() => PPPower.isOff())), 'a short press does nothing');
  await p.mouse.down(); await p.zz(1500); await p.mouse.up(); await p.zz(900); await p.click('#endSkip'); await p.zz(200);
  is(/BITTE NICHT STÖREN/.test(await p.textContent('#endingLines')) && !(await p.$('.ec-value')), 'rank S without Zieldaten');
  await p.click('#secretBack'); await p.zz(1300); is(await p.flag('antrag') && !(await p.flag('fertig')), 'progress kept');
  return p;
});
test('fenster: gedreht im menü, auch mit weniger bewegung', async b => {
  const p = await open(b, 390, 844, save({}), { reducedMotion: 'reduce' });
  await p.setViewportSize({ width: 844, height: 390 }); await p.zz(300);
  is(await p.evaluate(() => { const r = document.getElementById('cafWorld').getBoundingClientRect(); return r.left <= 0 && r.right >= innerWidth; }), 'the room fills the window');
  return p;
});
test('ton: eingebaute musik, ein schalter, stille beim verlassen', async b => {
  const s = save({}); s.settings.muted = false; const p = await open(b, 1280, 720, s); const st = () => p.evaluate(() => PPMusic.status());
  await p.enter(); await p.zz(900); const m = await st(); is(m.started && m.target > 0, 'plays', m); await p.click('#hudMenu'); await p.zz(120); await p.click('#pmMusic'); is((await st()).target === 0 && !(await p.evaluate(() => PPState.setting('music'))), 'the menu switches it off');
  await p.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true }); document.dispatchEvent(new Event('visibilitychange')); }); await p.zz(300); is(await p.evaluate(() => PPAudio.ensureCtx().state) === 'suspended', 'silent out of sight');
  return p;
});
test('ton: das summen der anlage kommt auch, wenn der ton erst später angeht', async b => {
  const p = await open(b, 1280, 720, save({}));
  await p.evaluate(() => { window.osc = []; const P = AudioContext.prototype, make = P.createOscillator; P.createOscillator = function () { const o = make.call(this), go = o.start.bind(o), halt = o.stop.bind(o); o.start = t => { window.osc.push(o); return go(t); }; o.stop = t => { o.halted = true; return halt(t); }; return o; }; });
  await p.enter(); const low = () => p.evaluate(() => window.osc.filter(o => !o.halted && o.frequency.value < 60).length);
  is(await low() === 0, 'nothing while the sound is off', await low());
  await p.click('#hudMenu'); await p.zz(120); await p.click('#pauseMenu .js-audio'); await p.zz(400);
  is(await low() === 2, 'both low voices of the hum once it is on', await low());
  return p;
});

/* ─── RUN ───────────────────────────────────────────────────── */
(async () => {
  const server = http.createServer((q, r) => {
    const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
    if (!f.startsWith(ROOT + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); r.end(); return; }
    r.writeHead(200, { 'Content-Type': TYPES[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
  });
  await new Promise(ok => server.listen(0, '127.0.0.1', ok));
  base = 'http://127.0.0.1:' + server.address().port;
  const want = process.argv.slice(2).join(' ').toLowerCase();
  const todo = cases.filter(c => c.name.includes(want)), total = todo.length;
  let bad = 0;
  await Promise.all(Array.from({ length: Math.min(4, total) }, async () => {
    const browser = await chromium.launch();
    while (todo.length) {
      const c = todo.shift(); let p = null, why = '';
      try { p = await c.fn(browser); if (p.errors.length) why = 'script error: ' + p.errors[0]; } catch (e) { why = e.message.split('\n')[0]; }
      if (why) bad++;
      console.log(`  ${why ? '✗' : '✓'} ${c.name}${why ? '\n      ' + why : ''}`);
      for (const x of browser.contexts()) await x.close();
    }
    await browser.close();
  }));
  server.close();
  console.log(bad ? `\n${bad} OF ${total} CASES FAILED` : `\nALL ${total} CASES PASSED`);
  process.exit(bad ? 1 : 0);
})();
