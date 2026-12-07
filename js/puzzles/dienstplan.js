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

  /* ── UI ─────────────────────────────────────────────────────── */
  let host = null, api = null, starts = PROPOSAL.slice(), sel = 0, done = false, rulesSeen = false;

  function mount(container, apiIn) {
    host = container; api = apiIn;
    const saved = api.load() || {};
    if (Array.isArray(saved.starts) && saved.starts.length === UNITS.length) {
      starts = saved.starts.map((s, i) => clampStart(i, Math.round(Number(s) || 0)));
    } else starts = PROPOSAL.slice();
    sel = Number.isInteger(saved.sel) && saved.sel >= 0 && saved.sel < UNITS.length ? saved.sel : 0;
    rulesSeen = !!saved.rulesSeen;
    done = !!api.solved();
    render();
  }
  function persist() { api.save({ starts, sel, rulesSeen }); }

  function render() {
    let head = '<div class="dp-corner">EINHEIT</div>';
    for (let t = 0; t < SLOTS; t++) head += `<div class="dp-time">${time(t)}</div>`;
    host.innerHTML = `
      <div class="dp">
        <div class="dp-top">
          <div>
            <div class="pa-kicker">DIENSTPLAN 7C · PAUSENFENSTER 12:00–13:45</div>
            <p class="dp-lead">Pause antippen, dann einen Zeitpunkt antippen. Oder mit ◀ ▶ verschieben.</p>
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
          <div id="dpUnits"></div>
          <div class="dp-sep" aria-hidden="true"></div>
          <div id="dpCover"></div>
        </div>
        <div class="dp-selbar" id="dpSel"></div>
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
    const a = analyse(starts);
    // units
    const unitsBox = host.querySelector('#dpUnits');
    unitsBox.innerHTML = UNITS.map((u, i) => {
      let cells = '';
      for (let t = 0; t < SLOTS; t++) {
        const inWin = t >= u.w[0] && t < u.w[1];
        const isOff = off(starts, i, t);
        const first = isOff && t === starts[i], last = isOff && t === starts[i] + u.len - 1;
        cells += `<button type="button" class="dp-slot${inWin ? '' : ' locked'}${isOff ? ' off' : ''}${first ? ' first' : ''}${last ? ' last' : ''}"
                    data-u="${i}" data-t="${t}" ${done ? 'disabled' : ''}
                    aria-label="${u.id}, ${time(t)}: ${isOff ? 'Pause' : inWin ? 'im Dienst' : 'gesperrt'}"
                    tabindex="-1">${isOff ? (first ? '<span class="dp-pausetxt">PAUSE</span>' : '') : (inWin ? '' : '<span class="dp-lock" aria-hidden="true">╱</span>')}</button>`;
      }
      return `<div class="dp-row${i === sel ? ' sel' : ''}" role="row">
        <button type="button" class="dp-unit" data-u="${i}" aria-pressed="${i === sel}" ${done ? 'disabled' : ''}>
          <span class="dp-uname">${u.id}</span>
          <span class="dp-quals">${u.q.map(q => `<i class="dp-q dp-q-${q}">${q === 'L' ? 'LEIT' : 'WART'}</i>`).join('')}</span>
          <span class="dp-ulen">${u.len * STEP}′</span>
        </button>${cells}</div>`;
    }).join('');
    unitsBox.querySelectorAll('.dp-unit').forEach(b => b.addEventListener('click', () => select(+b.dataset.u)));
    unitsBox.querySelectorAll('.dp-unit').forEach(b => b.addEventListener('keydown', onUnitKey));
    unitsBox.querySelectorAll('.dp-slot').forEach(b => b.addEventListener('click', () => {
      const i = +b.dataset.u, t = +b.dataset.t;
      if (i !== sel) { select(i); return; }
      move(i, t, 'tap');
    }));

    // coverage
    const row = (label, fn, cls) => {
      let cells = '';
      for (let t = 0; t < SLOTS; t++) cells += fn(a.slots[t], t);
      return `<div class="dp-row dp-cov ${cls}" role="row"><div class="dp-covlabel">${label}</div>${cells}</div>`;
    };
    const covCell = (have, need) => {
      const ok = have >= need;
      return `<div class="dp-c${ok ? ' ok' : ' bad'}" role="gridcell"><span>${have}${need > 1 ? '/' + need : ''}</span><b aria-hidden="true">${ok ? '✓' : '✗'}</b></div>`;
    };
    host.querySelector('#dpCover').innerHTML =
        row('LEITSTAND', s => covCell(s.cov.L, s.need.L), '')
      + row('WARTUNG', s => covCell(s.cov.W, s.need.W), '')
      + row('STÜHLE', s => {
          const ok = s.away <= CHAIRS;
          return `<div class="dp-c${ok ? ' ok' : ' bad'}" role="gridcell"><span>${s.away}/2</span><b aria-hidden="true">${ok ? '✓' : '✗'}</b></div>`;
        }, 'dp-chairs');

    const u = UNITS[sel];
    host.querySelector('#dpSel').innerHTML = `
      <span class="dp-selname">${u.id}</span>
      <span class="dp-selnote">${u.note} Pause ${u.len * STEP} Minuten: ${time(starts[sel])}–${time(starts[sel] + u.len)}.</span>
      <span class="dp-selbtns">
        <button type="button" class="ka-btn small" id="dpLeft" aria-label="${u.id} früher" ${done || starts[sel] <= u.w[0] ? 'disabled' : ''}>[ ◀ ]</button>
        <button type="button" class="ka-btn small" id="dpRight" aria-label="${u.id} später" ${done || starts[sel] + u.len >= u.w[1] ? 'disabled' : ''}>[ ▶ ]</button>
      </span>`;
    host.querySelector('#dpLeft').addEventListener('click', () => move(sel, starts[sel] - 1));
    host.querySelector('#dpRight').addEventListener('click', () => move(sel, starts[sel] + 1));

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

  function select(i) {
    sel = i; persist(); paint();
    host.querySelector(`.dp-unit[data-u="${i}"]`)?.focus({ preventScroll: true });
  }

  /* A tap on a slot moves the break so that it covers that slot,
     starting there if it can. */
  function move(i, t, how) {
    if (done) return;
    const before = starts[i];
    const s = clampStart(i, t);
    if (s === before) {
      if (how === 'tap' && (t < UNITS[i].w[0] || t >= UNITS[i].w[1])) {
        host.querySelector('#dpResult').textContent = `${UNITS[i].id}: dieser Zeitraum ist gesperrt.`;
        try { PPAudio.deny(); } catch (_) {}
      }
      return;
    }
    starts = starts.slice(); starts[i] = s;
    persist();
    try { PPAudio.slide(); } catch (_) {}
    host.querySelector('#dpResult').textContent = '';
    paint();
    host.querySelector(`.dp-unit[data-u="${i}"]`)?.focus({ preventScroll: true });
  }

  function onUnitKey(ev) {
    const i = +ev.currentTarget.dataset.u;
    if (ev.key === 'ArrowLeft')  { ev.preventDefault(); if (i !== sel) select(i); move(i, starts[i] - 1); }
    if (ev.key === 'ArrowRight') { ev.preventDefault(); if (i !== sel) select(i); move(i, starts[i] + 1); }
    if (ev.key === 'ArrowUp' && i > 0)   { ev.preventDefault(); select(i - 1); }
    if (ev.key === 'ArrowDown' && i < UNITS.length - 1) { ev.preventDefault(); select(i + 1); }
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
  }

  function unmount() { host = null; api = null; }

  return {
    id: 'dienstplan', UNITS, SLOTS, CHAIRS, TOGETHER, PROPOSAL, NEED,
    analyse, allPlans, time,
    mount, unmount,
  };
})();

if (typeof window !== 'undefined') window.PPDienstplan = PPDienstplan;
if (typeof module !== 'undefined') module.exports = PPDienstplan;
