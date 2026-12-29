/**
 * ═══════════════════════════════════════════════════════════════
 * PAUSENPROTOKOLL — THE ROOM
 * Team_Aperture
 *
 * Makes Kantine 7C usable: real buttons over the drawn objects, the
 * strip at the top with the current objective, the sheet that shows a
 * document or an object up close, and the close-up view a puzzle runs
 * in. What USING an object means is decided by story.js; this file
 * only provides the places for it to happen.
 *
 * Hotspots follow the series' stable-hitbox rule: the button itself
 * never moves or scales. Its ring, label and "not yet looked at" dot
 * are inner layers and may do what they like.
 * ═══════════════════════════════════════════════════════════════
 */

const PPRoom = (() => {
  'use strict';

  let onUse = null;
  let sheetCtx = null;           // what the inspect sheet is showing
  let closeupCtx = null;         // the puzzle running in the close-up
  let toastTimer = null;
  let noiseTimer = null;

  function reduced() {
    try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (_) { return false; }
  }

  /* ─── HOTSPOTS ──────────────────────────────────────────────── */
  function buildHotspots(useHandler) {
    onUse = useHandler;
    const box = document.getElementById('cafHotspots');
    box.innerHTML = '';
    Object.entries(PPContent.OBJECTS).forEach(([id, o]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'hotspot';
      b.dataset.id = id;
      const [l, t, w, h] = o.pos;
      b.style.cssText = `left:${l}%;top:${t}%;width:${w}%;height:${h}%`;
      // The mark sits on the thing itself, not on the corner of its hit area.
      if (o.dot) { b.style.setProperty('--dot-x', o.dot[0] + '%'); b.style.setProperty('--dot-y', o.dot[1] + '%'); }
      b.setAttribute('aria-label', o.label);
      b.innerHTML = `<span class="hs-ring" aria-hidden="true"></span>`
        + `<span class="hs-label" aria-hidden="true">${o.label}</span>`
        + `<span class="hs-dot" aria-hidden="true"></span>`;
      b.addEventListener('click', () => {
        if (PPCafeteria.justDragged()) return;
        if (onUse) onUse(id, b);
      });
      // For the keyboard: bring whatever has the focus into view. Never
      // while something is being pressed — a mouse press focuses too, and
      // the object would slide away under it.
      b.addEventListener('focus', () => { if (!PPCafeteria.pressing()) PPCafeteria.reveal(b); });
      box.appendChild(b);
    });
    paintHotspots();
  }

  /* The dot marks what has not been looked at yet; "new" objects (an
     unlocked puzzle) get it back so the player notices they changed. */
  function paintHotspots() {
    document.querySelectorAll('.hotspot').forEach(b => {
      const id = b.dataset.id;
      b.classList.toggle('fresh', !!(!PPState.seen('obj:' + id) || PPStory.isNewlyActive(id)));
      b.classList.toggle('done', !!PPStory.isDone(id));
    });
    document.body.classList.toggle('show-labels', !!PPState.setting('labels'));
  }

  function hotspot(id) { return document.querySelector(`.hotspot[data-id="${id}"]`); }

  /* ─── HUD ───────────────────────────────────────────────────── */
  function showHud(on) {
    document.getElementById('roomHud').classList.toggle('hidden', !on);
  }
  function setGoal(lines) {
    const t = document.getElementById('hudGoalText');
    t.innerHTML = lines.map(l => `<span>${l}</span>`).join('');
  }
  function toast(text, ms) {
    const t = document.getElementById('hudToast');
    t.textContent = text;
    t.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('on'), ms || 3200);
  }

  /* ─── THE INSPECT SHEET ─────────────────────────────────────────
     opts: { title, kind, html, docs: [docId], actions: [{label, cls,
             onClick, id}], onRead(docId), onClose } */
  function inspect(opts) {
    sheetCtx = { ...opts, docIndex: 0, turned: false };
    const docs = opts.docs || [];
    if (docs.length) {
      const firstUnread = docs.findIndex(d => !PPState.seen('doc:' + d));
      sheetCtx.docIndex = firstUnread >= 0 ? firstUnread : 0;
    }
    paintSheet();
    PPApp.openLayer('inspect', 'inspectClose');
  }

  function paintSheet() {
    const c = sheetCtx;
    document.getElementById('inspectTitle').textContent = c.title;
    document.getElementById('inspectKind').textContent = c.kind || 'KANTINE 7C';
    const body = document.getElementById('inspectBody');
    let html = c.html ? `<div class="sheet-text">${c.html}</div>` : '';
    const docs = c.docs || [];
    if (docs.length) {
      if (docs.length > 1) {
        html += `<div class="sheet-doctabs" role="tablist" aria-label="Dokumente">${docs.map((d, i) =>
          `<button type="button" role="tab" class="caf-btn small sheet-doctab${i === c.docIndex ? ' on' : ''}" data-i="${i}"
                   aria-selected="${i === c.docIndex}">${PPContent.DOCS[d].title}${PPState.seen('doc:' + d) ? '' : ' •'}</button>`).join('')}</div>`;
      }
      const id = docs[c.docIndex];
      const d = PPContent.DOCS[id];
      html += `<article class="doc-paper" aria-label="${d.title}">
        <div class="doc-kind">${d.kind}</div>
        <h3 class="doc-title">${d.title}</h3>
        ${PPNotebook.docBodyHTML(d, c.turned)}
        ${d.back ? `<button type="button" class="doc-turn" id="docTurn">[ ${c.turned ? 'ZUR VORDERSEITE' : 'UMDREHEN'} ]</button>` : ''}
        <div class="doc-filed">Im Notizbuch abgelegt.</div>
      </article>`;
      if (c.onRead) c.onRead(id);
    }
    body.innerHTML = html;
    body.scrollTop = 0;
    body.querySelector('#docTurn')?.addEventListener('click', () => {
      sheetCtx.turned = !sheetCtx.turned;
      try { PPAudio.paper(); } catch (_) {}
      paintSheet();
      const again = document.getElementById('docTurn');
      if (again) { again.focus({ preventScroll: true }); again.scrollIntoView({ block: 'nearest' }); }
      if (sheetCtx.turned && c.onTurn) c.onTurn(docs[c.docIndex]);
    });
    body.querySelectorAll('.sheet-doctab').forEach(b => b.addEventListener('click', () => {
      sheetCtx.docIndex = +b.dataset.i;
      sheetCtx.turned = false;
      paintSheet();
      document.querySelector(`.sheet-doctab[data-i="${b.dataset.i}"]`)?.focus({ preventScroll: true });
    }));
    const act = document.getElementById('inspectActions');
    act.innerHTML = '';
    (c.actions || []).forEach(a => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'caf-btn ' + (a.cls || '');
      b.textContent = a.label;
      if (a.id) b.id = a.id;
      if (a.disabled) b.disabled = true;
      b.addEventListener('click', () => a.onClick(b));
      act.appendChild(b);
    });
    act.classList.toggle('hidden', !(c.actions || []).length);
  }

  function refreshSheet(patch) {
    if (!sheetCtx) return;
    Object.assign(sheetCtx, patch || {});
    paintSheet();
  }

  function closeSheet() {
    if (!sheetCtx) return;
    const done = sheetCtx.onClose;
    sheetCtx = null;
    PPApp.closeLayer('inspect');
    if (done) done();
  }

  /* ─── THE CLOSE-UP ──────────────────────────────────────────── */
  function closeup(title, module, api, opts) {
    closeupCtx = { module, opts: opts || {} };
    document.getElementById('closeupTitle').textContent = title;
    const host = document.getElementById('closeupHost');
    host.innerHTML = '';
    document.getElementById('closeup').dataset.puzzle = module.id;
    module.mount(host, api);
    PPApp.openLayer('closeup', 'closeupBack');
    host.scrollTop = 0;
  }
  function closeupOpen() { return closeupCtx ? closeupCtx.module.id : null; }
  function closeCloseup() {
    if (!closeupCtx) return;
    const ctx = closeupCtx;
    closeupCtx = null;
    try { ctx.module.unmount(); } catch (_) {}
    PPApp.closeLayer('closeup');
    document.getElementById('closeupHost').innerHTML = '';
    if (ctx.opts.onClose) ctx.opts.onClose();
  }

  /* ─── THE STATUS DISPLAY BY THE DOOR ────────────────────────────
     Noise until repaired, the approved picture afterwards. Drawn here
     so the room shows the repair the moment it happens. */
  function paintAnzeige(repaired) {
    const box = document.getElementById('cafAnzeige');
    if (!box) return;
    const N = PPAnzeige.N, sol = PPAnzeige.SOL;
    const dots = (lit) => {
      let s = '';
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
        s += `<circle cx="${8 + c * 9}" cy="${8 + r * 9}" r="3.2" class="${lit(r, c) ? 'ra-on' : 'ra-off'}"/>`;
      }
      return s;
    };
    const frame = (inner, cls) => `<svg viewBox="0 0 90 100" class="ra-mini ${cls}" preserveAspectRatio="none">
        <rect x="0" y="0" width="90" height="100" rx="4" class="ra-case"/>
        <g transform="translate(1,1)">${inner}</g>
        <rect x="18" y="88" width="54" height="7" rx="1" class="ra-plate"/></svg>`;
    clearInterval(noiseTimer); noiseTimer = null;
    if (repaired) { box.innerHTML = frame(dots((r, c) => sol[r][c] === 1), 'lit'); return; }
    const noise = () => { box.innerHTML = frame(dots(() => Math.random() < 0.22), 'noise'); };
    noise();
    if (!reduced()) noiseTimer = setInterval(noise, 900);
  }

  /* ─── THE ROOM KEEPS UP ─────────────────────────────────────────
     Everything that was changed in a close-up looks changed from across
     the room as well: the breaks on the roster, the water in the two
     little windows, the cups, the plant, the plug. Called on every
     refresh; cheap enough not to be clever about it. */
  const PLAN_COLOURS = ['#2e8a4e', '#a33a2e', '#3a6b8a', '#8a6b22', '#6b5a8a'];
  function paintPlan(approved) {
    const g = document.getElementById('cafPlan');
    if (!g) return;
    const D = PPDienstplan, saved = PPState.puzzle('dienstplan') || {};
    const starts = Array.isArray(saved.starts) && saved.starts.length === D.UNITS.length ? saved.starts : D.PROPOSAL;
    const X = 30, W = 13, Y = 11, H = 16;
    let h = '<g stroke="#b9ae92" stroke-width="1">';
    for (let t = 0; t <= D.SLOTS; t++) h += `<line x1="${X + t * W}" y1="9" x2="${X + t * W}" y2="91"/>`;
    for (let i = 1; i < D.UNITS.length; i++) h += `<line x1="9" y1="${Y + i * H - 1}" x2="121" y2="${Y + i * H - 1}"/>`;
    h += '</g>';
    D.UNITS.forEach((u, i) => {
      h += `<rect fill="#5a4a30" x="10" y="${Y + i * H + 4}" width="15" height="6"/>`
        +  `<rect fill="${PLAN_COLOURS[i]}" x="${X + starts[i] * W + 1}" y="${Y + i * H + 2}" width="${u.len * W - 2}" height="10" rx="1"/>`;
    });
    if (approved) h += '<g class="plan-stempel" transform="rotate(-13 88 74)"><rect x="60" y="64" width="56" height="19" rx="2.5"/><text x="88" y="77.6" text-anchor="middle">GENEHMIGT</text></g>';
    g.innerHTML = h;
  }
  function paintMachine() {
    const k = PPState.puzzle('kaffee') || {}, C = PPKaffee.CAP;
    [['kmWinA', k.a, C.a, 62, 22], ['kmWinB', k.b, C.b, 76, 40]].forEach(([id, v, cap, base, room]) => {
      const r = document.getElementById(id);
      const h = Math.max(0, Math.min(1, (Number(v) || 0) / cap)) * room;
      r.setAttribute('height', h.toFixed(1)); r.setAttribute('y', (base - h).toFixed(1));
    });
  }

  /* `onBreak`: the two of them are at the table already, although the ten
     seconds that make it official are still to come. */
  function paintRoom(f, onBreak) {
    const b = document.body.classList;
    const seated = !!(f.fertig || onBreak);
    b.toggle('break-on', seated);
    b.toggle('kaffee-done', !!f.kaffee);
    b.toggle('tee-done', !!f.tee || seated);          // at the table his mug is on the table, tea or no tea
    b.toggle('cup-set', !!f.cup && !f.kaffee);
    b.toggle('pflanze-gross', !!f.gegossen);
    document.querySelectorAll('.radio-pruef').forEach((g, i) => { g.style.visibility = i < (Number(f.radio_geprueft) || 0) ? 'visible' : 'hidden'; });
    document.getElementById('crewR3mi').classList.toggle('has-cup', !!f.tee);
    document.getElementById('crewVtgm').classList.toggle('has-cup', !!f.kaffee);
    document.getElementById('pflanzeGroesse').textContent = f.gegossen ? 'M' : 'S';
    document.querySelector('.kettle-steam')?.classList.toggle('on', !!f.tee && !seated);
    const idle = document.getElementById('cafTermIdleSub');
    if (idle) idle.textContent = seated ? 'PAUSE LÄUFT'
      : f.antrag && f.kaffee && f.dienstplan && f.anzeige ? 'PAUSE FREIGEGEBEN'
      : f.antrag ? 'ANTRAG GENEHMIGT' : 'ANTRAG ERFORDERLICH';
    paintPlan(!!f.dienstplan);
    paintMachine();
    paintAnzeige(!!f.anzeige);
  }

  /* ─── THE RADIO ─────────────────────────────────────────────────
     A perfectly normal radio, and not plugged in. Once in a long while it
     beeps all the same: the dial lights up, six short tones, dark again.
     story.js decides when. Nobody in the game says a word about it, and
     whoever goes and looks is told that it is a normal radio.

     It only happens while the radio can be seen and nothing else is going
     on, so that it is never just a noise from somewhere. The canteen's
     music steps back for it, the way it does for anybody who talks. */
  const RADIO_MS = 5200;
  let radioOff = null, radioHush = () => {};
  const musicBack = () => { try { if (!PPDialogue.isBusy()) PPMusic.duck(false); } catch (_) {} };
  function radioFree() {
    if (radioOff || PPCafeteria.getMode() !== 'explore' || PPApp.modalOpen() || PPDialogue.isBusy()
        || document.body.classList.contains('layer-open')) return false;
    const r = document.getElementById('cafRadio').getBoundingClientRect();
    return r.left > 0 && r.right < window.innerWidth;
  }
  function radioBeep() {
    radioQuiet();
    const eye = document.getElementById('radioAuge');
    document.body.classList.add('radio-an');
    try { PPMusic.duck(true); PPAudio.radioOn(); PPAudio.air(RADIO_MS / 1000 - 0.5); } catch (_) {}
    PPApp.announce('Das Radio auf dem Wandbrett piept. Zweimal, dreimal, einmal.');
    radioHush = PPSignal.play({ pace: 1, vol: 0.05, wait: 700, onPulse: () => {
      if (!reduced() && eye.animate) eye.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, easing: 'ease-in' });
    } });
    radioOff = setTimeout(() => {
      radioOff = null;
      document.body.classList.remove('radio-an');
      try { PPAudio.click(); } catch (_) {}
      musicBack();
    }, RADIO_MS);
  }
  function radioQuiet() {
    if (radioOff) musicBack();
    clearTimeout(radioOff); radioOff = null;
    radioHush(); radioHush = () => {};
    document.body.classList.remove('radio-an');
  }

  /* ─── THE LAMP BY THE DOOR ──────────────────────────────────────
     A loose contact, according to maintenance. It goes short, short,
     short, short; short, long; and so on, in a very regular way, and
     starts again after a while. Slow and never fully dark, so that it
     bothers nobody's eyes; still for anyone who asked for less motion. */
  const GREETING = ['....', '.-', '.-..', '.-..', '---'];
  let lampTimer = null;
  function startLamp() {
    const lamp = document.getElementById('cafLampe3');
    clearTimeout(lampTimer);
    if (!lamp || reduced()) return;
    const U = 250;                                  // ms per beat
    const beats = [];                               // [on, length]
    GREETING.forEach((letter, i) => {
      if (i) beats.push([false, 3]);
      [...letter].forEach((c, k) => { if (k) beats.push([false, 1]); beats.push([true, c === '-' ? 3 : 1]); });
    });
    beats.push([false, 26]);
    let n = 0;
    const next = () => {
      const [on, len] = beats[n];
      lamp.classList.toggle('an', on);
      n = (n + 1) % beats.length;
      lampTimer = setTimeout(next, len * U);
    };
    next();
  }

  function setMood(unit, mood) {
    const node = document.getElementById(unit === 'R-3MI' ? 'crewR3mi' : 'crewVtgm');
    if (!node) return;
    node.dataset.mood = mood;
    clearTimeout(node._moodT);
    node._moodT = setTimeout(() => { delete node.dataset.mood; }, 1400);
  }

  return {
    buildHotspots, paintHotspots, hotspot,
    showHud, setGoal, toast,
    inspect, refreshSheet, closeSheet,
    closeup, closeupOpen, closeCloseup,
    paintRoom, radioFree, radioBeep, radioQuiet, startLamp, GREETING, setMood,
    sheetOpen: () => !!sheetCtx,
  };
})();

if (typeof window !== 'undefined') window.PPRoom = PPRoom;
