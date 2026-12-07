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
      b.setAttribute('aria-label', o.label);
      b.innerHTML = `<span class="hs-ring" aria-hidden="true"></span>`
        + `<span class="hs-label" aria-hidden="true">${o.label}</span>`
        + `<span class="hs-dot" aria-hidden="true"></span>`;
      b.addEventListener('click', () => {
        if (PPCafeteria.justDragged()) return;
        if (onUse) onUse(id, b);
      });
      b.addEventListener('focus', () => PPCafeteria.reveal(b));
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
    sheetCtx = { ...opts, docIndex: 0 };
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
        ${PPNotebook.docBodyHTML(d)}
        <div class="doc-filed">Im Notizbuch abgelegt.</div>
      </article>`;
      if (c.onRead) c.onRead(id);
    }
    body.innerHTML = html;
    body.scrollTop = 0;
    body.querySelectorAll('.sheet-doctab').forEach(b => b.addEventListener('click', () => {
      sheetCtx.docIndex = +b.dataset.i;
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

  /* ─── THE UNITS ─────────────────────────────────────────────────
     Mugs appear when there is something in them; at the end both sit
     down at Tisch 2. */
  function paintCrew(f) {
    const r = document.getElementById('crewR3mi'), v = document.getElementById('crewVtgm');
    r.classList.toggle('has-cup', !!f.tee);
    v.classList.toggle('has-cup', !!f.kaffee);
    document.body.classList.toggle('kaffee-done', !!f.kaffee);
    const seated = !!f.fertig;
    document.body.classList.toggle('break-on', seated);
    document.querySelector('.kettle-steam')?.classList.toggle('on', !!f.tee && !f.fertig);
    const idle = document.getElementById('cafTermIdleSub');
    if (idle) idle.textContent = f.fertig ? 'PAUSE LÄUFT' : f.antrag ? 'ANTRAG GENEHMIGT' : 'ANTRAG ERFORDERLICH';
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
    paintAnzeige, paintCrew, setMood,
    sheetOpen: () => !!sheetCtx,
  };
})();

if (typeof window !== 'undefined') window.PPRoom = PPRoom;
