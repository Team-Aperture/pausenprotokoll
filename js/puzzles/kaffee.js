/**
 * ═══════════════════════════════════════════════════════════════
 * PUZZLE 2 — KOFFEINKALIBRIERUNG
 * Team_Aperture
 *
 * The coffee machine KM-7 is in calibration mode. It will brew once it
 * has brewed exactly one cupful for the unit asking — and it only
 * measures with two unmarked chambers.
 *
 * Mechanic: reversible liquid transfer. The player sees and changes
 * the machine's state directly — fill, empty, pour across, pour into
 * the brewing chamber — and has to plan a sequence of transfers that
 * leaves an exact amount in one chamber. Nothing is typed in; there is
 * no setting to find. The amount itself comes from the canteen:
 * V-TGM's cup has a fill line in ml, the manual converts KE to ml.
 *
 *   chambers  A = 4 KE, B = 9 KE, both unmarked, reservoir unlimited
 *   target    one cupful: 240 ml / 40 ml per KE = 6 KE
 *   brewing   the chamber's WHOLE content goes in, one filling per
 *             brew — so 6 has to be measured, not assembled
 *
 * Any sequence that gets there is accepted (verified reachable; the
 * shortest takes 9 steps, the pour into the brewer included). Undo is
 * unlimited, reset is free, water costs nothing, a wrong brew is
 * simply poured away.
 * ═══════════════════════════════════════════════════════════════
 */

const PPKaffee = (() => {
  'use strict';

  const CAP = { a: 4, b: 9 };
  const ML_PER_KE = 40;
  const CUP_ML = 240;
  const TARGET = CUP_ML / ML_PER_KE;          // 6

  /* ── pure model ─────────────────────────────────────────────── */
  const OPS = {
    fillA:  s => ({ ...s, a: CAP.a }),
    fillB:  s => ({ ...s, b: CAP.b }),
    emptyA: s => ({ ...s, a: 0 }),
    emptyB: s => ({ ...s, b: 0 }),
    aToB:   s => { const p = Math.min(s.a, CAP.b - s.b); return { ...s, a: s.a - p, b: s.b + p }; },
    bToA:   s => { const p = Math.min(s.b, CAP.a - s.a); return { ...s, a: s.a + p, b: s.b - p }; },
    brewA:  s => ({ ...s, a: 0, brewed: s.a }),
    brewB:  s => ({ ...s, b: 0, brewed: s.b }),
  };

  /* Would this step change anything? A step that does nothing is not
     offered — the button says why instead. */
  function possible(s, op) {
    switch (op) {
      case 'fillA':  return s.a < CAP.a;
      case 'fillB':  return s.b < CAP.b;
      case 'emptyA': return s.a > 0;
      case 'emptyB': return s.b > 0;
      case 'aToB':   return s.a > 0 && s.b < CAP.b;
      case 'bToA':   return s.b > 0 && s.a < CAP.a;
      case 'brewA':  return s.a > 0;
      case 'brewB':  return s.b > 0;
    }
    return false;
  }

  function apply(s, op) { return OPS[op]({ a: s.a, b: s.b, brewed: null }); }

  /* Shortest number of steps to a successful brew, by search. */
  function shortest() {
    const seen = new Map([['0,0', 0]]), q = [[0, 0]];
    while (q.length) {
      const [a, b] = q.shift();
      const d = seen.get(a + ',' + b);
      if (a === TARGET || b === TARGET) return d + 1;
      for (const op of ['fillA', 'fillB', 'emptyA', 'emptyB', 'aToB', 'bToA']) {
        const n = OPS[op]({ a, b });
        const k = n.a + ',' + n.b;
        if (!seen.has(k)) { seen.set(k, d + 1); q.push([n.a, n.b]); }
      }
    }
    return null;
  }
  const SHORTEST = shortest();

  function describe(s, op) {
    const n = apply(s, op);
    switch (op) {
      case 'fillA':  return `FÜLLEN: Kammer A aus dem Vorrat auf ${CAP.a} KE.`;
      case 'fillB':  return `FÜLLEN: Kammer B aus dem Vorrat auf ${CAP.b} KE.`;
      case 'emptyA': return `LEEREN: ${s.a} KE aus Kammer A in den Ablauf.`;
      case 'emptyB': return `LEEREN: ${s.b} KE aus Kammer B in den Ablauf.`;
      case 'aToB':   return `UMFÜLLEN: ${s.a - n.a} KE von A nach B.`;
      case 'bToA':   return `UMFÜLLEN: ${s.b - n.b} KE von B nach A.`;
      case 'brewA':  return `BRÜHEN: die ganzen ${s.a} KE aus Kammer A in die Brühkammer.`;
      case 'brewB':  return `BRÜHEN: die ganzen ${s.b} KE aus Kammer B in die Brühkammer.`;
    }
    return '';
  }
  function whyNot(s, op) {
    if (op.startsWith('fill')) return 'Kammer ist bereits voll.';
    if (op.startsWith('empty') || op.startsWith('brew')) return 'Kammer ist leer.';
    if (op === 'aToB') return s.a === 0 ? 'Kammer A ist leer.' : 'Kammer B ist voll.';
    if (op === 'bToA') return s.b === 0 ? 'Kammer B ist leer.' : 'Kammer A ist voll.';
    return '';
  }

  /* ── UI ─────────────────────────────────────────────────────── */
  let host = null, api = null;
  let st = { a: 0, b: 0 }, history = [], done = false, busy = false;
  let brewing = null;            // { timer, settle } while the machine runs

  function mount(container, apiIn) {
    host = container; api = apiIn;
    const saved = api.load() || {};
    st = { a: clampInt(saved.a, CAP.a), b: clampInt(saved.b, CAP.b) };
    history = Array.isArray(saved.history) ? saved.history.filter(h => h && typeof h.op === 'string' && OPS[h.op]) : [];
    done = !!api.solved();
    busy = false;
    render();
  }
  function clampInt(v, max) { v = Math.round(Number(v) || 0); return Math.max(0, Math.min(max, v)); }
  function persist() { api.save({ a: st.a, b: st.b, history }); }

  function chamberHTML(id, cap, label) {
    let ticks = '';
    for (let i = cap; i >= 0; i--) ticks += `<span class="km-tick" style="bottom:${(i / cap) * 100}%"><i>${i}</i></span>`;
    return `
      <div class="km-chamber" data-ch="${id}">
        <div class="km-chlabel">${label}<small>${cap} KE · UNMARKIERT</small></div>
        <div class="km-glass" style="--cap:${cap}">
          <div class="km-liquid" id="kmLq${id}"></div>
          <div class="km-ticks" aria-hidden="true">${ticks}</div>
        </div>
        <div class="km-level" id="kmLv${id}" aria-live="polite"></div>
      </div>`;
  }

  function render() {
    host.innerHTML = `
      <div class="km">
        <div class="km-display" id="kmDisplay" role="status" aria-live="polite"></div>
        <div class="km-machine">
          <div class="km-reservoir" aria-hidden="true">
            <div class="km-chlabel">VORRAT<small>WASSER · UNBEGRENZT</small></div>
            <div class="km-tank"><div class="km-tankwater"></div></div>
          </div>
          ${chamberHTML('A', CAP.a, 'MESSKAMMER A')}
          ${chamberHTML('B', CAP.b, 'MESSKAMMER B')}
          <div class="km-brewer">
            <div class="km-chlabel">BRÜHKAMMER<small>EINE FÜLLUNG JE VORGANG</small></div>
            <div class="km-spout" aria-hidden="true"><div class="km-stream" id="kmStream"></div></div>
            <div class="km-cupslot" id="kmCup"></div>
          </div>
        </div>
        <div class="km-controls">
          <div class="km-group" role="group" aria-label="Kammer A">
            <span class="km-glabel">KAMMER A</span>
            <button type="button" class="ka-btn small km-op" data-op="fillA">[ FÜLLEN ]</button>
            <button type="button" class="ka-btn small km-op" data-op="emptyA">[ LEEREN ]</button>
            <button type="button" class="ka-btn small km-op" data-op="aToB">[ A → B ]</button>
            <button type="button" class="ka-btn small km-op km-brew" data-op="brewA">[ A → BRÜHEN ]</button>
          </div>
          <div class="km-group" role="group" aria-label="Kammer B">
            <span class="km-glabel">KAMMER B</span>
            <button type="button" class="ka-btn small km-op" data-op="fillB">[ FÜLLEN ]</button>
            <button type="button" class="ka-btn small km-op" data-op="emptyB">[ LEEREN ]</button>
            <button type="button" class="ka-btn small km-op" data-op="bToA">[ B → A ]</button>
            <button type="button" class="ka-btn small km-op km-brew" data-op="brewB">[ B → BRÜHEN ]</button>
          </div>
        </div>
        <div class="km-preview" id="kmPreview" aria-hidden="true">&nbsp;</div>
        <div class="km-foot">
          <span class="km-steps" id="kmSteps"></span>
          <span class="km-footbtns">
            <button type="button" class="ka-btn small" id="kmUndo">[ RÜCKGÄNGIG ]</button>
            <button type="button" class="ka-btn small" id="kmReset">[ ZURÜCKSETZEN ]</button>
          </span>
        </div>
      </div>`;
    host.querySelectorAll('.km-op').forEach(b => {
      b.addEventListener('click', () => doOp(b.dataset.op));
      const show = () => { if (!busy) host.querySelector('#kmPreview').textContent = possible(st, b.dataset.op) ? describe(st, b.dataset.op) : whyNot(st, b.dataset.op); };
      b.addEventListener('pointerenter', show);
      b.addEventListener('focus', show);
    });
    host.querySelector('#kmUndo').addEventListener('click', undo);
    host.querySelector('#kmReset').addEventListener('click', reset);
    paint(true);
  }

  function paint(instant) {
    if (!host) return;
    ['A', 'B'].forEach(ch => {
      const v = ch === 'A' ? st.a : st.b, cap = CAP[ch.toLowerCase()];
      const lq = host.querySelector('#kmLq' + ch);
      if (instant) lq.style.transition = 'none';
      lq.style.height = (v / cap * 100) + '%';
      if (instant) { void lq.offsetHeight; lq.style.transition = ''; }
      host.querySelector('#kmLv' + ch).textContent = `${v} KE`;
    });
    // The step being described is the one the button would do NOW.
    host.querySelectorAll('.km-op').forEach(b => {
      const op = b.dataset.op;
      const can = possible(st, op);
      b.disabled = done || busy;
      b.classList.toggle('idle', !can);
      b.setAttribute('aria-label', can ? describe(st, op) : `${b.textContent.replace(/[\[\]]/g, '').trim()}: nicht möglich. ${whyNot(st, op)}`);
    });
    host.querySelector('#kmUndo').disabled = !history.length || done || busy;
    host.querySelector('#kmReset').disabled = (!history.length && !st.a && !st.b) || done || busy;
    host.querySelector('#kmSteps').textContent = `ARBEITSSCHRITTE: ${history.length}`;
    const hasCup = api.hasCup();
    host.querySelector('#kmCup').innerHTML = hasCup
      ? `<div class="km-cup${done ? ' full' : ''}" aria-hidden="true"><i class="km-cupfill"></i><i class="km-line"></i><span class="km-steam"><i></i><i></i><i></i></span></div>
         <div class="km-cuplabel">V-TGMS TASSE<small>FÜLLSTRICH 240 ML</small></div>`
      : `<div class="km-cup empty" aria-hidden="true"></div><div class="km-cuplabel">KEINE TASSE<small>IM GESCHIRRSCHRANK</small></div>`;
    const disp = host.querySelector('#kmDisplay');
    if (done) disp.innerHTML = '<b>KALIBRIERT.</b> KAFFEEAUSGABE FREIGEGEBEN.';
    else if (!disp.dataset.msg) disp.innerHTML = '<b>KALIBRIERMODUS.</b> Ziel: genau eine Tassenfüllung der anfordernden Einheit.';
    else disp.innerHTML = disp.dataset.msg;
  }

  function say(html) {
    const d = host.querySelector('#kmDisplay');
    d.dataset.msg = html;
    d.innerHTML = html;
  }

  function doOp(op) {
    if (done || busy) return;
    if (!possible(st, op)) {
      host.querySelector('#kmPreview').textContent = 'NICHT MÖGLICH: ' + whyNot(st, op);
      try { PPAudio.deny(); } catch (_) {}
      return;
    }
    if (op.startsWith('brew')) { brew(op); return; }
    const before = { ...st };
    st = apply(st, op);
    history.push({ op, a: before.a, b: before.b });
    persist();
    host.querySelector('#kmDisplay').dataset.msg = '';
    try {
      if (op.startsWith('fill')) PPAudio.pour(0.5);
      else if (op.startsWith('empty')) PPAudio.drain();
      else PPAudio.pour(0.35);
    } catch (_) {}
    paint();
    host.querySelector('#kmPreview').textContent = describe(before, op);
  }

  function brew(op) {
    if (!api.hasCup()) {
      say('<b>KEINE TASSE ERKANNT.</b> Bitte die Tasse der anfordernden Einheit unter den Auslauf stellen.');
      try { PPAudio.deny(); } catch (_) {}
      api.noCup();
      return;
    }
    const before = { ...st };
    const amount = op === 'brewA' ? st.a : st.b;
    st = apply(st, op);
    history.push({ op, a: before.a, b: before.b });
    persist();
    busy = true;
    paint();
    const stream = host.querySelector('#kmStream');
    stream.classList.add('on');
    try { PPAudio.brew(); } catch (_) {}
    const ml = amount * ML_PER_KE;
    /* What went into the brewing chamber is brewed, whether anybody stays
       to watch or not: somebody who walks away from a correct brew has
       still calibrated the machine. */
    const settle = watched => {
      brewing = null;
      busy = false;
      if (amount === TARGET) {
        done = true;
        if (watched) {
          stream.classList.remove('on');
          say(`<b>BRÜHVORGANG: ${amount} KE = ${ml} ML.</b> Füllstrich erreicht. Kalibrierung abgeschlossen.`);
          paint();
        }
        api.onSolved({ steps: history.length, shortest: SHORTEST });
      } else if (watched) {
        stream.classList.remove('on');
        const res = amount < TARGET
          ? 'Der Kaffee erreicht den Füllstrich nicht.'
          : 'Die Tasse läuft über.';
        say(`<b>BRÜHVORGANG: ${amount} KE = ${ml} ML.</b> ${res} Probe verworfen — die Kammern bleiben, wie sie sind.`);
        paint();
        api.onWrongBrew(amount < TARGET ? 'low' : 'high');
      }
    };
    brewing = { settle, timer: setTimeout(() => settle(true), reduced() ? 150 : 1700) };
  }

  function undo() {
    if (done || busy || !history.length) return;
    const last = history.pop();
    st = { a: last.a, b: last.b };
    persist();
    host.querySelector('#kmDisplay').dataset.msg = '';
    try { PPAudio.click(); } catch (_) {}
    paint();
    host.querySelector('#kmPreview').textContent = 'RÜCKGÄNGIG: letzter Arbeitsschritt zurückgenommen.';
  }

  function reset() {
    if (done || busy) return;
    st = { a: 0, b: 0 };
    history = [];
    persist();
    host.querySelector('#kmDisplay').dataset.msg = '';
    try { PPAudio.drain(); } catch (_) {}
    paint();
    host.querySelector('#kmPreview').textContent = 'ZURÜCKGESETZT: beide Kammern leer.';
  }

  function reduced() {
    try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (_) { return false; }
  }

  function refresh() { if (host) paint(); }
  function unmount() {
    if (brewing) { clearTimeout(brewing.timer); brewing.settle(false); }
    host = null; api = null;
  }

  return {
    id: 'kaffee', CAP, TARGET, ML_PER_KE, CUP_ML, SHORTEST,
    possible, apply, describe,
    mount, unmount, refresh,
  };
})();

if (typeof window !== 'undefined') window.PPKaffee = PPKaffee;
if (typeof module !== 'undefined') module.exports = PPKaffee;
