/**
 * ═══════════════════════════════════════════════════════════════
 * PUZZLE 3 — DER DIENSTPLAN
 * Team_Aperture
 *
 * The facility will not authorise a joint break unless the canteen's
 * workstations stay covered the whole time. Five units, one break
 * each, a 105-minute window, and the player moves the breaks.
 *
 * Mechanic: overlapping intervals and continuous coverage. Not an
 * ordering — breaks overlap, and what matters is who is ABSENT AT THE
 * SAME TIME:
 *   - LEITSTAND and WARTUNG each need a qualified unit present in
 *     every slot (WARTUNG needs two during the 13:00 delivery);
 *   - the rest zone has two chairs: at most two units off at once;
 *   - W-04 is calibrating the Leitstand until 13:00;
 *   - R-3MI and V-TGM want 30 minutes off together.
 *
 * Verified by exhaustive search (tests/verify.js): exactly one of the
 * 1 800 possible plans satisfies everything, and dropping any single
 * rule opens more than one — so every rule matters, and none is there
 * only to make it harder. The checker accepts any plan that satisfies
 * the rules; it never compares against a stored answer.
 * ═══════════════════════════════════════════════════════════════
 */

const PPDienstplan = (() => {
  'use strict';

  const SLOTS = 7, START = 12 * 60, STEP = 15;

  const UNITS = [
    { id: 'R-3MI', q: ['W'],      len: 2, w: [0, 7], note: 'Wartung. Möchte Tee.' },
    { id: 'V-TGM', q: ['L'],      len: 2, w: [0, 7], note: 'Leitstand. Möchte Kaffee.' },
    { id: 'W-04',  q: ['L'],      len: 2, w: [4, 7], note: 'Leitstand. Kalibriert bis 13:00 — Pause frühestens ab 13:00.' },
    { id: 'W-09',  q: ['W'],      len: 3, w: [0, 7], note: 'Wartung. Macht Pause, weil es vorgeschrieben ist.' },
    { id: 'W-13',  q: ['L', 'W'], len: 3, w: [0, 7], note: 'Springer: Leitstand und Wartung.' },
  ];
  const STATIONS = { L: 'LEITSTAND', W: 'WARTUNG' };
  const CHAIRS = 2;
  const TOGETHER = 2;                            // slots = 30 minutes
  const NEED = (stn, t) => (stn === 'W' && t >= 4 && t < 6) ? 2 : 1;   // 13:00–13:30 delivery

  /* The facility's own proposal: everyone at the earliest moment
     allowed. Efficient. Wrong. */
  const PROPOSAL = UNITS.map(u => u.w[0]);

  const time = s => { const m = START + s * STEP; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };

  /* ── pure model ─────────────────────────────────────────────── */
  const off = (starts, i, t) => t >= starts[i] && t < starts[i] + UNITS[i].len;

  function analyse(starts) {
    const slots = [];
    for (let t = 0; t < SLOTS; t++) {
      const away = UNITS.filter((u, i) => off(starts, i, t)).length;
      const cov = {};
      for (const stn of Object.keys(STATIONS)) {
        cov[stn] = UNITS.filter((u, i) => u.q.includes(stn) && !off(starts, i, t)).length;
      }
      slots.push({ away, cov, need: { L: NEED('L', t), W: NEED('W', t) } });
    }
    const joint = Math.max(0, Math.min(starts[0] + UNITS[0].len, starts[1] + UNITS[1].len) - Math.max(starts[0], starts[1]));
    const problems = [];
    slots.forEach((s, t) => {
      for (const stn of Object.keys(STATIONS)) {
        if (s.cov[stn] < s.need[stn]) problems.push({ kind: 'cov', stn, t, text: `${STATIONS[stn]} um ${time(t)}: ${s.cov[stn]} von ${s.need[stn]} besetzt.` });
      }
      if (s.away > CHAIRS) problems.push({ kind: 'chairs', t, text: `Um ${time(t)} sind ${s.away} Einheiten in Pause — es gibt nur zwei Stühle.` });
    });
    if (joint < TOGETHER) problems.push({ kind: 'joint', text: `Gemeinsame Pause R-3MI und V-TGM: ${joint * STEP} Minuten (mindestens ${TOGETHER * STEP}).` });
    const windows = UNITS.every((u, i) => starts[i] >= u.w[0] && starts[i] + u.len <= u.w[1]);
    if (!windows) problems.push({ kind: 'window', text: 'Eine Pause liegt außerhalb ihres Fensters.' });
    return { slots, joint, problems, valid: problems.length === 0 };
  }

  function clampStart(i, s) {
    const u = UNITS[i];
    return Math.max(u.w[0], Math.min(u.w[1] - u.len, s));
  }

  /* Every plan, for the test script. */
  function allPlans() {
    const out = [];
    const rec = (i, acc) => {
      if (i === UNITS.length) { out.push(acc.slice()); return; }
      for (let s = UNITS[i].w[0]; s + UNITS[i].len <= UNITS[i].w[1]; s++) { acc[i] = s; rec(i + 1, acc); }
    };
    rec(0, []);
    return out;
  }

  /* ── UI ───────────────────────────────────────────────────────
     The board is built once and then only repainted: its buttons stay
     the same elements for as long as the puzzle is open. That keeps the
     keyboard focus where it is, and it is what lets a pause be pushed
     along under a finger without the thing being pushed vanishing. */
  let host = null, api = null, starts = PROPOSAL.slice(), sel = 0, done = false, rulesSeen = false;
  let push = null;               // a pause being pushed: { i, x, from, step, id, moved }
  let pushedAt = -1000;

  function mount(container, apiIn) {
    host = container; api = apiIn;
    const saved = api.load() || {};
    if (Array.isArray(saved.starts) && saved.starts.length === UNITS.length) {
      starts = saved.starts.map((s, i) => clampStart(i, Math.round(Number(s) || 0)));
    } else starts = PROPOSAL.slice();
    sel = Number.isInteger(saved.sel) && saved.sel >= 0 && saved.sel < UNITS.length ? saved.sel : 0;
    rulesSeen = !!saved.rulesSeen;
    done = !!api.solved();
    push = null;
    render();
  }
  function persist() { api.save({ starts, sel, rulesSeen }); }

  function render() {
    let head = '<div class="dp-corner">EINHEIT</div>';
    for (let t = 0; t < SLOTS; t++) head += `<div class="dp-time">${time(t)}</div>`;
    const rows = UNITS.map((u, i) => {
      let slots = '';
      for (let t = 0; t < SLOTS; t++) slots += `<button type="button" class="dp-slot" data-u="${i}" data-t="${t}" tabindex="-1"></button>`;
      return `<div class="dp-row" data-row="${i}" role="row">
        <button type="button" class="dp-unit" data-u="${i}">
          <span class="dp-uname">${u.id}</span>
          <span class="dp-quals">${u.q.map(q => `<i class="dp-q dp-q-${q}">${q === 'L' ? 'LEIT' : 'WART'}</i>`).join('')}</span>
          <span class="dp-ulen">${u.len * STEP}′</span>
        </button>${slots}</div>`;
    }).join('');
    host.innerHTML = `
      <div class="dp">
        <div class="dp-top">
          <div>
            <div class="pa-kicker">DIENSTPLAN 7C · PAUSENFENSTER 12:00–13:45</div>
            <p class="dp-lead">Zeitpunkt antippen oder die Pause verschieben, auch mit ◀&nbsp;▶.</p>
          </div>
          <button type="button" class="ka-btn small" id="dpRulesBtn" aria-expanded="false">[ REGELN ]</button>
        </div>
        <ul class="dp-rules hidden" id="dpRules">
          <li><b>BESETZUNG</b> LEITSTAND und WARTUNG jederzeit mit mindestens einer anwesenden, qualifizierten Einheit.</li>
          <li><b>LIEFERUNG</b> 13:00–13:30: WARTUNG mit mindestens zwei Einheiten.</li>
          <li><b>STÜHLE</b> Die Ruhezone hat zwei Stühle: höchstens zwei Einheiten gleichzeitig in Pause.</li>
          <li><b>W-04</b> kalibriert bis 13:00: Pause frühestens ab 13:00.</li>
          <li><b>GEMEINSAM</b> R-3MI und V-TGM: mindestens 30 Minuten gleichzeitig in Pause.</li>
        </ul>
        <div class="dp-board" id="dpBoard" role="grid" aria-label="Dienstplan">
          <div class="dp-row dp-headrow" role="row">${head}</div>
          <div id="dpUnits">${rows}</div>
          <div class="dp-sep" aria-hidden="true"></div>
          <div id="dpCover"></div>
        </div>
        <div class="dp-selbar">
          <span class="dp-selname" id="dpSelName"></span>
          <span class="dp-selnote" id="dpSelNote" role="status" aria-live="polite"></span>
          <span class="dp-selbtns">
            <button type="button" class="ka-btn small" id="dpLeft">[ ◀ ]</button>
            <button type="button" class="ka-btn small" id="dpRight">[ ▶ ]</button>
          </span>
        </div>
        <div class="dp-joint" id="dpJoint" role="status" aria-live="polite"></div>
        <div class="dp-result" id="dpResult" role="status" aria-live="polite"></div>
        <div class="dp-foot">
          <button type="button" class="ka-btn small" id="dpReset">[ VORSCHLAG DER ANLAGE ]</button>
          <button type="button" class="ka-btn go" id="dpSubmit">[ DIENSTPLAN EINREICHEN ]</button>
        </div>
      </div>`;
    host.querySelector('#dpRulesBtn').addEventListener('click', e => {
      const r = host.querySelector('#dpRules');
      const open = r.classList.toggle('hidden') === false;
      e.currentTarget.setAttribute('aria-expanded', String(open));
    });
    host.querySelector('#dpReset').addEventListener('click', () => {
      if (done) return;
      starts = PROPOSAL.slice(); persist(); paint();
      host.querySelector('#dpResult').textContent = 'Vorschlag der Anlage wiederhergestellt: alle Pausen so früh wie erlaubt.';
    });
    host.querySelector('#dpSubmit').addEventListener('click', submit);
    host.querySelector('#dpLeft').addEventListener('click', () => move(sel, starts[sel] - 1, 'arrow'));
    host.querySelector('#dpRight').addEventListener('click', () => move(sel, starts[sel] + 1, 'arrow'));

    const units = host.querySelector('#dpUnits');
    units.querySelectorAll('.dp-unit').forEach(b => b.addEventListener('click', () => select(+b.dataset.u)));
    units.querySelectorAll('.dp-slot').forEach(b => {
      b.addEventListener('click', onSlot);
      b.addEventListener('pointerdown', onGrab);
    });
    units.addEventListener('keydown', onKey);
    window.addEventListener('pointermove', onPush);
    window.addEventListener('pointerup', onLetGo);
    window.addEventListener('pointercancel', onLetGo);

    // Rules open by default the first time they could matter.
    if (!rulesSeen && window.innerHeight > 600) {
      host.querySelector('#dpRules').classList.remove('hidden');
      host.querySelector('#dpRulesBtn').setAttribute('aria-expanded', 'true');
      rulesSeen = true;
      persist();
    } else if (!rulesSeen) {
      host.querySelector('#dpResult').innerHTML = 'Die Regeln stehen unter <b style="color:inherit;letter-spacing:0">[ REGELN ]</b> und im Notizbuch.';
    }
    paint();
  }

  function paint() {
    if (!host) return;
    const a = analyse(starts);

    // who is away when
    host.querySelectorAll('.dp-row[data-row]').forEach(r => r.classList.toggle('sel', +r.dataset.row === sel));
    host.querySelectorAll('.dp-unit').forEach(b => {
      b.setAttribute('aria-pressed', String(+b.dataset.u === sel));
      b.disabled = done;
    });
    host.querySelectorAll('.dp-slot').forEach(b => {
      const i = +b.dataset.u, t = +b.dataset.t, u = UNITS[i];
      const inWin = t >= u.w[0] && t < u.w[1];
      const isOff = off(starts, i, t);
      const first = isOff && t === starts[i];
      b.classList.toggle('locked', !inWin);
      b.classList.toggle('off', isOff);
      b.classList.toggle('first', first);
      b.classList.toggle('last', isOff && t === starts[i] + u.len - 1);
      b.disabled = done;
      b.setAttribute('aria-label', `${u.id}, ${time(t)}: ${isOff ? 'Pause' : inWin ? 'im Dienst' : 'gesperrt'}`);
      const inner = first ? '<span class="dp-pausetxt">PAUSE</span>' : inWin ? '' : '<span class="dp-lock" aria-hidden="true">╱</span>';
      if (b.innerHTML !== inner) b.innerHTML = inner;
    });

    // coverage
    const cell = (text, ok) => `<div class="dp-c${ok ? ' ok' : ' bad'}" role="gridcell"><span>${text}</span><b aria-hidden="true">${ok ? '✓' : '✗'}</b><i class="visually-hidden">${ok ? 'in Ordnung' : 'beanstandet'}</i></div>`;
    const row = (label, fn, cls) => `<div class="dp-row dp-cov ${cls || ''}" role="row"><div class="dp-covlabel">${label}</div>${a.slots.map(fn).join('')}</div>`;
    const cov = stn => s => cell(s.cov[stn] + (s.need[stn] > 1 ? '/' + s.need[stn] : ''), s.cov[stn] >= s.need[stn]);
    host.querySelector('#dpCover').innerHTML =
        row('LEITSTAND', cov('L')) + row('WARTUNG', cov('W'))
      + row('STÜHLE', s => cell(s.away + '/' + CHAIRS, s.away <= CHAIRS), 'dp-chairs');

    // the selected unit
    const u = UNITS[sel];
    host.querySelector('#dpSelName').textContent = u.id;
    host.querySelector('#dpSelNote').textContent = `${u.note} Pause ${u.len * STEP} Minuten: ${time(starts[sel])}–${time(starts[sel] + u.len)}.`;
    // aria-disabled, not disabled: at the end of the row the button would
    // otherwise drop the keyboard focus it is holding.
    const arrow = (id, word, can) => {
      const b = host.querySelector(id);
      b.setAttribute('aria-label', `${u.id} ${word}`);
      b.setAttribute('aria-disabled', String(!can));
    };
    arrow('#dpLeft', 'früher', !done && starts[sel] > u.w[0]);
    arrow('#dpRight', 'später', !done && starts[sel] + u.len < u.w[1]);

    const j = a.joint * STEP;
    host.querySelector('#dpJoint').innerHTML = `GEMEINSAME PAUSE R-3MI + V-TGM: <b>${j} MIN</b> <span class="${j >= 30 ? 'ok' : 'bad'}">${j >= 30 ? '✓ AUSREICHEND' : '✗ MINDESTENS 30'}</span>`;

    if (done) {
      host.querySelector('#dpResult').innerHTML = '<b class="pa-ok">GENEHMIGT.</b> Besetzung lückenlos. Gemeinsame Pause eingetragen.';
      host.querySelector('#dpSubmit').disabled = true;
      host.querySelector('#dpSubmit').textContent = '[ GENEHMIGT ]';
      host.querySelector('#dpReset').disabled = true;
      host.querySelector('.dp').classList.add('approved');
    }
  }

  function select(i) { if (done || i === sel) return; sel = i; persist(); paint(); }

  /* A break moves so that it covers slot t, starting there if it can. */
  function move(i, t, how) {
    if (done) return;
    const u = UNITS[i], s = clampStart(i, t);
    if (how === 'tap' && (t < u.w[0] || t >= u.w[1])) {
      host.querySelector('#dpResult').textContent = `${u.id}: dieser Zeitraum ist gesperrt.`;
      try { PPAudio.deny(); } catch (_) {}
      return;
    }
    if (s === starts[i]) return;
    starts = starts.slice(); starts[i] = s;
    persist();
    try { PPAudio.slide(); } catch (_) {}
    host.querySelector('#dpResult').textContent = '';
    paint();
  }

  /* Tapping a free time puts that row's break there, whichever row was
     selected before. Tapping a break in another row only selects it. */
  function onSlot(e) {
    if (performance.now() - pushedAt < 250) return;      // the end of a push is not a tap (a new press is, see onGrab)
    const i = +e.currentTarget.dataset.u, t = +e.currentTarget.dataset.t;
    const fresh = i !== sel;
    if (fresh) select(i);
    if (fresh && off(starts, i, t)) return;
    move(i, t, 'tap');
  }

  /* Pushing a break along its row. The slots stay where they are; the
     break steps from one to the next as the pointer passes them. */
  function onGrab(e) {
    pushedAt = -1000;
    const i = +e.currentTarget.dataset.u, t = +e.currentTarget.dataset.t;
    if (done || e.button > 0 || !off(starts, i, t)) return;
    const at = k => host.querySelector(`.dp-slot[data-u="${i}"][data-t="${k}"]`).getBoundingClientRect().left;
    push = { i, x: e.clientX, from: starts[i], step: (at(SLOTS - 1) - at(0)) / (SLOTS - 1), id: e.pointerId, moved: false };
  }
  function onPush(e) {
    if (!push || e.pointerId !== push.id || !host) return;
    const dx = e.clientX - push.x;
    if (!push.moved && Math.abs(dx) < 8) return;
    push.moved = true;
    select(push.i);
    move(push.i, push.from + Math.round(dx / push.step), 'push');
  }
  function onLetGo(e) {
    if (!push || (e && e.pointerId !== push.id)) return;
    if (push.moved) pushedAt = performance.now();
    push = null;
  }

  function onKey(ev) {
    const row = ev.target.closest('[data-u]');
    if (!row || done) return;
    const i = +row.dataset.u;
    const go = n => { select(n); host.querySelector(`.dp-unit[data-u="${n}"]`).focus({ preventScroll: true }); };
    if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') {
      ev.preventDefault();
      select(i); move(i, starts[i] + (ev.key === 'ArrowLeft' ? -1 : 1), 'arrow');
    } else if (ev.key === 'ArrowUp' && i > 0) { ev.preventDefault(); go(i - 1); }
    else if (ev.key === 'ArrowDown' && i < UNITS.length - 1) { ev.preventDefault(); go(i + 1); }
  }

  function submit() {
    if (done) return;
    api.count('planSubmits', 1);
    const a = analyse(starts);
    const res = host.querySelector('#dpResult');
    if (a.valid) {
      done = true;
      paint();
      api.onSolved({ firstTry: api.count('planSubmits') === 1, starts: starts.slice() });
      return;
    }
    // Say what is wrong, briefly — never what to do about it.
    const first = a.problems.slice(0, 3).map(p => `<li>${p.text}</li>`).join('');
    const more = a.problems.length > 3 ? `<li>… und ${a.problems.length - 3} weitere Beanstandungen.</li>` : '';
    res.innerHTML = `<b>BEANSTANDET.</b><ul>${first}${more}</ul>`;
    try { PPAudio.stamp(); } catch (_) {}
    api.onRejected(a.problems.length);
    /* The units answer at once, and their strip takes the bottom of the
       window: exactly where the objection has just been written. */
    requestAnimationFrame(() => { try { res.scrollIntoView({ block: 'nearest' }); } catch (_) {} });
  }

  function unmount() {
    window.removeEventListener('pointermove', onPush);
    window.removeEventListener('pointerup', onLetGo);
    window.removeEventListener('pointercancel', onLetGo);
    push = null;
    host = null; api = null;
  }

  return {
    id: 'dienstplan', UNITS, SLOTS, CHAIRS, TOGETHER, PROPOSAL, NEED,
    analyse, allPlans, clampStart, time,
    mount, unmount,
  };
})();

if (typeof window !== 'undefined') window.PPDienstplan = PPDienstplan;
if (typeof module !== 'undefined') module.exports = PPDienstplan;
