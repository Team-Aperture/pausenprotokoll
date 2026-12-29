/**
 * ═══════════════════════════════════════════════════════════════
 * PUZZLE 4 — DIE RUHEANZEIGE
 * Team_Aperture
 *
 * The status display beside the door has lost its picture. The repair
 * folder does not contain the picture — the facility never stores
 * pictures — only, for every row and column, the lengths of the lit
 * groups in order. The player rebuilds the approved PAUSENMODUS
 * pictogram from those numbers.
 *
 * Mechanic: picture logic (a nonogram). New to the series: no
 * observation, no routing, no ordering — pure line deduction, where
 * every row narrows the columns it crosses and back again.
 *
 * The picture is fixed and authored (a cup with rising steam), and
 * tests/verify.js proves it has exactly one solution and that row/
 * column logic alone reaches it with no guessing.
 *
 * Feedback is deliberately quiet: a clue ticks off when the player's
 * OWN lamps in that line match it — which says nothing about the
 * solution. There is no per-cell right/wrong; the display lights up
 * when every line agrees, which (being unique) is exactly the picture.
 * ═══════════════════════════════════════════════════════════════
 */

const PPAnzeige = (() => {
  'use strict';

  const PICTURE = [
    '..#..#...',
    '.#..#....',
    '..#..#...',
    '.........',
    '#######..',
    '##...####',
    '##...##.#',
    '##...####',
    '.#####...',
  ];
  const N = PICTURE.length;
  const SOL = PICTURE.map(row => row.split('').map(ch => ch === '#' ? 1 : 0));

  /* ── pure model ─────────────────────────────────────────────── */
  function runs(line) {
    const out = []; let n = 0;
    for (const v of line) { if (v === 1) n++; else if (n) { out.push(n); n = 0; } }
    if (n) out.push(n);
    return out.length ? out : [0];
  }
  const ROWS = SOL.map(runs);
  const COLS = SOL[0].map((_, c) => runs(SOL.map(r => r[c])));

  /* A line "matches" when its lamps (state 1) form exactly the clue.
     Crosses and blanks both count as dark here. */
  function lineMatches(states, clue) {
    return runs(states.map(v => v === 1 ? 1 : 0)).join(',') === clue.join(',');
  }
  function rowOf(cells, r) { return cells.slice(r * N, r * N + N); }
  function colOf(cells, c) { const o = []; for (let r = 0; r < N; r++) o.push(cells[r * N + c]); return o; }

  function status(cells) {
    const rows = ROWS.map((cl, r) => lineMatches(rowOf(cells, r), cl));
    const cols = COLS.map((cl, c) => lineMatches(colOf(cells, c), cl));
    return { rows, cols, solved: rows.every(Boolean) && cols.every(Boolean) };
  }

  /* Line solver — the test script uses it to prove the puzzle needs no
     guessing; the game uses it for nothing. */
  function placements(clue, len) {
    const res = [], cl = clue[0] === 0 ? [] : clue;
    (function rec(i, pos, acc) {
      if (i === cl.length) { const a = acc.slice(); for (let k = pos; k < len; k++) a[k] = 0; res.push(a); return; }
      const rem = cl.slice(i + 1).reduce((s, x) => s + x + 1, 0);
      for (let s = pos; s + cl[i] + rem <= len; s++) {
        const a = acc.slice();
        for (let k = pos; k < s; k++) a[k] = 0;
        for (let k = s; k < s + cl[i]; k++) a[k] = 1;
        if (s + cl[i] < len) a[s + cl[i]] = 0;
        rec(i + 1, s + cl[i] + 1, a);
      }
    })(0, 0, new Array(len).fill(-1));
    return res;
  }
  function logicSolve() {
    const g = Array.from({ length: N }, () => new Array(N).fill(-1));
    let changed = true, passes = 0;
    const fix = (cells, clue) => {
      const ps = placements(clue, cells.length).filter(p => p.every((v, i) => cells[i] === -1 || cells[i] === v));
      if (!ps.length) return null;
      return cells.map((v, i) => v !== -1 ? v : (ps.every(p => p[i] === ps[0][i]) ? ps[0][i] : -1));
    };
    while (changed) {
      changed = false; passes++;
      for (let r = 0; r < N; r++) { const o = fix(g[r], ROWS[r]); if (!o) return null; o.forEach((v, i) => { if (g[r][i] !== v) { g[r][i] = v; changed = true; } }); }
      for (let c = 0; c < N; c++) { const o = fix(g.map(row => row[c]), COLS[c]); if (!o) return null; o.forEach((v, i) => { if (g[i][c] !== v) { g[i][c] = v; changed = true; } }); }
    }
    return { grid: g, passes, complete: g.every(row => row.every(v => v !== -1)) };
  }
  function countSolutions(limit) {
    limit = limit || 2;
    let n = 0;
    const rowP = ROWS.map(cl => placements(cl, N));
    const colP = COLS.map(cl => placements(cl, N));
    const g = [];
    (function rec(r) {
      if (n >= limit) return;
      if (r === N) { n++; return; }
      for (const p of rowP[r]) {
        g[r] = p;
        let ok = true;
        for (let c = 0; c < N && ok; c++) ok = colP[c].some(q => { for (let i = 0; i <= r; i++) if (q[i] !== g[i][c]) return false; return true; });
        if (ok) rec(r + 1);
      }
    })(0);
    return n;
  }

  /* ── UI ─────────────────────────────────────────────────────── */
  let host = null, api = null;
  let cells = new Array(N * N).fill(0), mode = 1, undoStack = [], wrong = false, done = false, focusIdx = 0;
  let stroke = null, pointer = '';

  function mount(container, apiIn) {
    host = container; api = apiIn;
    const saved = api.load() || {};
    cells = Array.isArray(saved.cells) && saved.cells.length === N * N
      ? saved.cells.map(v => (v === 1 || v === 2) ? v : 0) : new Array(N * N).fill(0);
    wrong = !!saved.wrong;
    done = !!api.solved();
    undoStack = [];
    render();
    check();                       // a finished picture that was never filed as one
  }
  function persist() { api.save({ cells, wrong }); }

  function clueHTML(cl, done, vertical) {
    return `<div class="ra-clue${vertical ? ' v' : ''}${done ? ' done' : ''}">${cl.map(n => `<i>${n}</i>`).join('')}<b class="ra-tick" aria-hidden="true">✓</b></div>`;
  }

  function render() {
    host.innerHTML = `
      <div class="ra">
        <div class="ra-top">
          <div>
            <div class="pa-kicker">RUHEANZEIGE RA-9 · 9 × 9 LAMPEN · PIKTOGRAMM PAUSENMODUS</div>
            <p class="dp-lead">Zahlen = Längen der leuchtenden Gruppen, in Reihenfolge, mit mindestens einer dunklen Lampe dazwischen.</p>
          </div>
          <button type="button" class="ka-btn small" id="raHelpBtn" aria-expanded="false">[ KURZANLEITUNG ]</button>
        </div>
        <div class="ra-main">
          <div class="ra-boardwrap"><div class="ra-board" id="raBoard"></div></div>
          <div class="ra-side">
            <div class="ra-modes" role="radiogroup" aria-label="Werkzeug">
              <button type="button" class="ka-btn small ra-mode" data-mode="1" role="radio">[ ● LAMPE ]</button>
              <button type="button" class="ka-btn small ra-mode" data-mode="2" role="radio">[ × DUNKEL ]</button>
              <button type="button" class="ka-btn small ra-mode" data-mode="0" role="radio">[ ○ LÖSCHEN ]</button>
            </div>
            <div class="ra-status" id="raStatus" role="status" aria-live="polite"></div>
            <div class="dp-foot">
              <button type="button" class="ka-btn small" id="raUndo">[ RÜCKGÄNGIG ]</button>
              <button type="button" class="ka-btn small" id="raClear">[ ALLES LÖSCHEN ]</button>
            </div>
            <div class="ra-help hidden" id="raHelp">
              <p>Jede Zahl ist eine Gruppe leuchtender Lampen am Stück. <b>»3 1«</b> in einer Zeile heißt:
                 erst drei, dann eine Lücke (mindestens eine dunkle Lampe), dann eine einzelne.</p>
              <div class="ra-example" aria-hidden="true">
                <span class="ra-exclue">3 1</span>
                <i class="on"></i><i class="on"></i><i class="on"></i><i class="x">×</i><i class="on"></i>
              </div>
              <p><b>● LAMPE</b> schaltet eine Lampe ein. <b>× DUNKEL</b> merkt sich eine Lampe, die sicher aus bleibt —
                 nur eine Notiz, sie ändert das Bild nicht. <b>○ LÖSCHEN</b> nimmt beides zurück.</p>
              <p>Tipp: Bei einer 7 in einer Reihe von 9 müssen die mittleren fünf Lampen leuchten, egal wo die Gruppe beginnt.</p>
            </div>
            <p class="ra-keys">Tastatur: Pfeiltasten bewegen, Leertaste schaltet eine Lampe, X markiert dunkel, Entf löscht.</p>
          </div>
        </div>
      </div>`;
    host.querySelector('#raHelpBtn').addEventListener('click', e => {
      const h = host.querySelector('#raHelp');
      const open = h.classList.toggle('hidden') === false;
      e.currentTarget.setAttribute('aria-expanded', String(open));
    });
    // Anyone opening this for the first time gets the explanation open.
    if (!cells.some(v => v)) {
      host.querySelector('#raHelp').classList.remove('hidden');
      host.querySelector('#raHelpBtn').setAttribute('aria-expanded', 'true');
    }
    host.querySelectorAll('.ra-mode').forEach(b => b.addEventListener('click', () => { mode = +b.dataset.mode; paintModes(); }));
    host.querySelector('#raUndo').addEventListener('click', undo);
    host.querySelector('#raClear').addEventListener('click', clearAll);
    buildBoard();
    paintModes();
    paint();
  }

  function paintModes() {
    host.querySelectorAll('.ra-mode').forEach(b => {
      const on = +b.dataset.mode === mode;
      b.classList.toggle('on', on);
      b.setAttribute('aria-checked', String(on));
      b.disabled = done;
    });
  }

  function buildBoard() {
    const board = host.querySelector('#raBoard');
    let html = '<div class="ra-corner" aria-hidden="true"></div>';
    for (let c = 0; c < N; c++) html += `<div class="ra-ch" data-c="${c}"></div>`;
    for (let r = 0; r < N; r++) {
      html += `<div class="ra-rh" data-r="${r}"></div>`;
      for (let c = 0; c < N; c++) {
        const i = r * N + c;
        html += `<button type="button" class="ra-cell" data-i="${i}" tabindex="${i === focusIdx ? 0 : -1}"></button>`;
      }
    }
    board.innerHTML = html;
    board.addEventListener('pointerdown', onDown);
    board.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    board.querySelectorAll('.ra-cell').forEach(b => {
      b.addEventListener('click', onClick);
      b.addEventListener('keydown', onKey);
      // some browsers still send a click when the space bar comes up again
      b.addEventListener('keyup', e => { if (e.key === ' ') e.preventDefault(); });
    });
  }

  function target(i) { return cells[i] === mode ? 0 : mode; }

  function setCell(i, v) {
    if (cells[i] === v) return false;
    stroke && stroke.push({ i, prev: cells[i] });
    cells[i] = v;
    if (v === 1 && SOL[Math.floor(i / N)][i % N] === 0) wrong = true;
    return true;
  }

  /* Mouse and pen can paint a stroke across several lamps, starting the
     moment they press. A finger only ever taps, and a tap is a click: a
     finger that lands on the board to scroll the panel must not switch
     a lamp on in passing. */
  function onDown(e) {
    pointer = e.pointerType || 'mouse';
    const cell = e.target.closest('.ra-cell');
    if (!cell || done || pointer === 'touch' || e.button > 0) return;
    const i = +cell.dataset.i;
    stroke = [];
    stroke.value = target(i);
    setCell(i, stroke.value);
    focusIdx = i;
    paint();
    try { PPAudio.lamp(stroke.value); } catch (_) {}
  }
  function onMove(e) {
    if (!stroke || !(e.buttons & 1)) return;
    const el = document.elementFromPoint(e.clientX, e.clientY);
    const cell = el && el.closest && el.closest('.ra-cell');
    if (!cell || !host.contains(cell)) return;
    if (setCell(+cell.dataset.i, stroke.value)) paint();
  }
  function onUp() {
    if (!stroke) return;
    if (stroke.length) { undoStack.push(stroke); persist(); check(); }
    stroke = null;
  }
  /* A finger, or assistive technology (which clicks without a pointer:
     detail is 0). A mouse click has already been drawn by the stroke. */
  function onClick(e) {
    if (done || (e.detail !== 0 && pointer !== 'touch')) return;
    const i = +e.currentTarget.dataset.i;
    const v = target(i);
    stroke = []; setCell(i, v);
    if (stroke.length) undoStack.push(stroke);
    stroke = null;
    focusIdx = i;
    persist(); paint(); check();
    try { PPAudio.lamp(v); } catch (_) {}
  }

  function onKey(e) {
    const i = +e.currentTarget.dataset.i;
    const r = Math.floor(i / N), c = i % N;
    const mv = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[e.key];
    if (mv) {
      e.preventDefault();
      const rr = Math.max(0, Math.min(N - 1, r + mv[0])), cc = Math.max(0, Math.min(N - 1, c + mv[1]));
      focus(rr * N + cc);
      return;
    }
    let v = null;
    if (e.key === ' ' || e.key === 'Enter') v = cells[i] === 1 ? 0 : 1;
    else if (e.key === 'x' || e.key === 'X') v = cells[i] === 2 ? 0 : 2;
    else if (e.key === 'Backspace' || e.key === 'Delete') v = 0;
    if (v === null || done) return;
    e.preventDefault();
    stroke = []; setCell(i, v);
    if (stroke.length) undoStack.push(stroke);
    stroke = null;
    persist(); paint(); check();
    try { PPAudio.lamp(v); } catch (_) {}
  }

  function focus(i) {
    focusIdx = i;
    host.querySelectorAll('.ra-cell').forEach(b => { b.tabIndex = +b.dataset.i === i ? 0 : -1; });
    host.querySelector(`.ra-cell[data-i="${i}"]`)?.focus({ preventScroll: true });
  }

  function paint() {
    if (!host) return;
    const s = status(cells);
    host.querySelectorAll('.ra-ch').forEach(el => { const c = +el.dataset.c; el.innerHTML = clueHTML(COLS[c], s.cols[c], true); });
    host.querySelectorAll('.ra-rh').forEach(el => { const r = +el.dataset.r; el.innerHTML = clueHTML(ROWS[r], s.rows[r], false); });
    host.querySelectorAll('.ra-cell').forEach(b => {
      const i = +b.dataset.i, v = cells[i];
      b.classList.toggle('on', v === 1);
      b.classList.toggle('x', v === 2);
      b.textContent = v === 2 ? '×' : '';
      const r = Math.floor(i / N) + 1, c = i % N + 1;
      b.setAttribute('aria-label', `Zeile ${r}, Spalte ${c}: ${v === 1 ? 'leuchtet' : v === 2 ? 'dunkel markiert' : 'leer'}`);
      b.disabled = done;
    });
    host.querySelector('#raUndo').disabled = done || !undoStack.length;
    host.querySelector('#raClear').disabled = done || !cells.some(v => v);
    const st = host.querySelector('#raStatus');
    if (done) {
      st.innerHTML = '<b class="pa-ok">PAUSENMODUS AKTIV.</b> Die Kantine gilt als nicht verfügbar für Routineanfragen.';
      host.querySelector('.ra').classList.add('approved');
    } else {
      const okLines = s.rows.filter(Boolean).length + s.cols.filter(Boolean).length;
      st.textContent = `ZEILEN UND SPALTEN IN ÜBEREINSTIMMUNG: ${okLines} VON ${N * 2}`;
    }
  }

  function check() {
    if (done) return;
    if (status(cells).solved) {
      done = true;
      paintModes(); paint();
      api.onSolved({ clean: !wrong });
    }
  }

  function undo() {
    if (done || !undoStack.length) return;
    const s = undoStack.pop();
    for (let k = s.length - 1; k >= 0; k--) cells[s[k].i] = s[k].prev;
    if (cells.some((v, i) => v === 1 && !SOL[Math.floor(i / N)][i % N])) wrong = true;
    persist(); paint();
  }
  function clearAll() {
    if (done || !cells.some(v => v)) return;
    const s = [];
    cells.forEach((v, i) => { if (v) s.push({ i, prev: v }); });
    undoStack.push(s);
    cells = new Array(N * N).fill(0);
    wrong = false;                 // a clean board is a clean start
    persist(); paint();
  }

  /* Leaving with the mouse button still down (Escape closes the panel)
     ends the stroke the way letting go would have: what was drawn is kept,
     and if it was the last lamp, the display is repaired. */
  function unmount() {
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onUp);
    if (api) onUp();
    stroke = null;
    host = null; api = null;
  }

  return {
    id: 'anzeige', N, SOL, ROWS, COLS, PICTURE,
    runs, status, logicSolve, countSolutions,
    mount, unmount,
  };
})();

if (typeof window !== 'undefined') window.PPAnzeige = PPAnzeige;
if (typeof module !== 'undefined') module.exports = PPAnzeige;
