/**
 * ═══════════════════════════════════════════════════════════════
 * PUZZLE 1 — DER PAUSENANTRAG
 * Team_Aperture
 *
 * The facility's break application, Vordruck 7C/P-1, is laid out as a
 * grid form: every field shares letters with the fields that cross it.
 * The facility calls this "platzsparend".
 *
 * Mechanic: interlocking word deduction from in-world documents.
 *   - Each field names the document that defines it. The document
 *     offers several official terms; the field's wording, read
 *     carefully, picks one (15 minutes is "15 or more", the plant does
 *     not count, the room's purpose must match the kind of break...).
 *   - Where two fields cross, they share a letter, so an uncertain
 *     field is settled by the one it crosses — and a wrong guess in
 *     one shows up as a misfit in the other.
 * Not a code, not a quiz: every answer is a term the canteen's own
 * paperwork uses, and nothing needs knowledge from outside the game.
 *
 * State lives per CELL, as in any crossword: a letter typed into a
 * crossing belongs to both words. Submitting stamps the wrong fields
 * BEANSTANDET and keeps every entry — corrections are individual.
 * ═══════════════════════════════════════════════════════════════
 */

const PPAntrag = (() => {
  'use strict';

  const SIZE = 9;

  /* The form. r/c is the first cell; dir 'a' across, 'd' down. */
  const ENTRIES = [
    { id: '1d', n: 1, dir: 'd', r: 0, c: 3, answer: 'TEE',
      label: 'GETRÄNK',
      clue: 'Getränk der antragstellenden Einheit mit Antenne.' },
    { id: '2d', n: 2, dir: 'd', r: 0, c: 5, answer: 'KAFFEE',
      label: 'GETRÄNK',
      clue: 'Getränk der kugelförmigen antragstellenden Einheit.' },
    { id: '3a', n: 3, dir: 'a', r: 1, c: 0, answer: 'RUHEPAUSE',
      label: 'ART DER UNTERBRECHUNG',
      clue: 'Art der Unterbrechung nach Pausenordnung §2. Maßgeblich ist die vorgesehene Dauer.' },
    { id: '3d', n: 3, dir: 'd', r: 1, c: 0, answer: 'RUHEZONE',
      label: 'ORT',
      clue: 'Ort der Unterbrechung laut Raumverzeichnis. Sein Zweck muss zur Art in 3 waagerecht passen.' },
    { id: '4d', n: 4, dir: 'd', r: 1, c: 8, answer: 'ERHOLUNG',
      label: 'ZWECK',
      clue: 'Zweck der Unterbrechung nach Pausenordnung §1.' },
    { id: '5a', n: 5, dir: 'a', r: 5, c: 0, answer: 'ZWEI',
      label: 'ANZAHL',
      clue: 'Anzahl der pausierenden Einheiten, in Worten. Beschluss 7C/12 beachten.' },
    { id: '6a', n: 6, dir: 'a', r: 7, c: 0, answer: 'NICHTSTUN',
      label: 'HAUPTTÄTIGKEIT',
      clue: 'Haupttätigkeit nach Pausenordnung §4. Sie darf kein Ergebnis hervorbringen.' },
  ];

  /* ── pure model ─────────────────────────────────────────────── */
  function cellsOf(e) {
    const out = [];
    for (let i = 0; i < e.answer.length; i++) {
      out.push(e.dir === 'a' ? [e.r, e.c + i] : [e.r + i, e.c]);
    }
    return out;
  }
  const key = (r, c) => r + ',' + c;

  /* solution[key] = letter; also checks the layout is consistent. */
  const SOLUTION = (() => {
    const s = {};
    ENTRIES.forEach(e => cellsOf(e).forEach(([r, c], i) => {
      const k = key(r, c);
      if (s[k] && s[k] !== e.answer[i]) throw new Error('Antrag: crossing mismatch at ' + k);
      s[k] = e.answer[i];
    }));
    return s;
  })();

  const NUMBERS = (() => {
    const n = {};
    ENTRIES.forEach(e => { n[key(e.r, e.c)] = e.n; });
    return n;
  })();

  function entriesAt(r, c) {
    return ENTRIES.filter(e => cellsOf(e).some(([rr, cc]) => rr === r && cc === c));
  }

  /* Uppercase, no spaces, ß → SS. Umlauts stay single letters; if a
     typed word is too long for its field, AE/OE/UE are read as Ä/Ö/Ü. */
  function normalize(word, len) {
    let w = String(word || '').toUpperCase().replace(/ß/g, 'SS').replace(/[^A-ZÄÖÜ]/g, '');
    if (len && w.length > len) {
      const alt = w.replace(/AE/g, 'Ä').replace(/OE/g, 'Ö').replace(/UE/g, 'Ü');
      if (alt.length === len) w = alt;
    }
    return w;
  }

  function wordIn(cells, e) {
    return cellsOf(e).map(([r, c]) => cells[key(r, c)] || '').join('');
  }
  function patternIn(cells, e) {
    return cellsOf(e).map(([r, c]) => cells[key(r, c)] || '·');
  }

  function place(cells, e, word) {
    const out = { ...cells };
    const w = normalize(word, e.answer.length);
    if (w.length !== e.answer.length) return null;
    cellsOf(e).forEach(([r, c], i) => { out[key(r, c)] = w[i]; });
    return out;
  }

  /* Clear a field, but leave any letter it shares with a COMPLETE
     crossing field: that letter belongs to a finished word too. */
  function clear(cells, e) {
    const out = { ...cells };
    cellsOf(e).forEach(([r, c]) => {
      const others = entriesAt(r, c).filter(o => o.id !== e.id);
      const keep = others.some(o => wordIn(cells, o).length === o.answer.length);
      if (!keep) delete out[key(r, c)];
    });
    return out;
  }

  function evaluate(cells) {
    const empty = Object.keys(SOLUTION).filter(k => !cells[k]).length;
    const wrong = ENTRIES.filter(e => wordIn(cells, e) !== e.answer).map(e => e.id);
    return { empty, wrong, solved: empty === 0 && wrong.length === 0 };
  }

  /* ── UI ─────────────────────────────────────────────────────── */
  let host = null, api = null, cells = {}, selected = '3a', stamps = {}, solved = false;

  function entry(id) { return ENTRIES.find(e => e.id === id); }
  function dirWord(e) { return e.dir === 'a' ? 'waagerecht' : 'senkrecht'; }

  function mount(container, apiIn) {
    host = container; api = apiIn;
    const saved = api.load() || {};
    cells = saved.cells && typeof saved.cells === 'object' ? { ...saved.cells } : {};
    stamps = saved.stamps && typeof saved.stamps === 'object' ? { ...saved.stamps } : {};
    solved = !!api.solved();
    selected = saved.selected && entry(saved.selected) ? saved.selected : '3a';
    render();
  }

  function persist() { api.save({ cells, stamps, selected }); }

  function render() {
    host.innerHTML = `
      <div class="pa-form">
        <header class="pa-head">
          <div>
            <div class="pa-kicker">VORDRUCK 7C/P-1 · PAUSENFREIGABE VORGANG 4471</div>
            <h2 class="pa-title">PAUSENANTRAG</h2>
          </div>
          <p class="pa-note">Gitterformular. Zur Papierersparnis teilen sich kreuzende Felder
             einen Buchstaben. Großbuchstaben, keine Leerzeichen.</p>
        </header>
        <div class="pa-body">
          <div class="pa-gridwrap">
            <div class="pa-grid" id="paGrid" role="grid" aria-label="Antragsformular, 9 mal 9 Felder"></div>
            <div class="pa-stampline" id="paStamp" role="status" aria-live="polite">Feld antippen, um es zu bearbeiten.</div>
          </div>
          <div class="pa-side">
            <section class="pa-editor" id="paEditor" aria-label="Feld bearbeiten"></section>
            <ol class="pa-list" id="paList" aria-label="Alle Felder"></ol>
            <div class="pa-actions">
              <button class="ka-btn go" id="paSubmit" type="button">[ ANTRAG EINREICHEN ]</button>
            </div>
          </div>
        </div>
      </div>`;
    host.querySelector('#paSubmit').addEventListener('click', submit);
    paintGrid();
    paintList();
    paintEditor();
    if (solved) paintSolved();
  }

  function paintGrid() {
    const grid = host.querySelector('#paGrid');
    const sel = entry(selected);
    const selCells = new Set(cellsOf(sel).map(([r, c]) => key(r, c)));
    let html = '';
    for (let r = 0; r < SIZE; r++) {
      html += '<div class="pa-row" role="row">';
      for (let c = 0; c < SIZE; c++) {
        const k = key(r, c);
        if (!SOLUTION[k]) { html += '<div class="pa-void" role="presentation"></div>'; continue; }
        const letter = cells[k] || '';
        const num = NUMBERS[k] ? `<span class="pa-num" aria-hidden="true">${NUMBERS[k]}</span>` : '';
        const ent = entriesAt(r, c);
        const bad = ent.some(e => stamps[e.id] === 'bad');
        const label = ent.map(e => `${e.n} ${dirWord(e)}`).join(' und ')
          + `, Buchstabe ${letter || 'leer'}`;
        html += `<button type="button" role="gridcell" class="pa-cell${selCells.has(k) ? ' sel' : ''}${bad ? ' bad' : ''}"
                  data-r="${r}" data-c="${c}" aria-label="${label}" tabindex="${selCells.has(k) && cellsOf(sel)[0][0] === r && cellsOf(sel)[0][1] === c ? 0 : -1}">${num}<span class="pa-letter">${letter}</span></button>`;
      }
      html += '</div>';
    }
    grid.innerHTML = html;
    grid.querySelectorAll('.pa-cell').forEach(b => {
      b.addEventListener('click', onCellClick);
      b.addEventListener('keydown', onCellKey);
    });
  }

  let lastCell = null;
  function onCellClick(ev) {
    const r = +ev.currentTarget.dataset.r, c = +ev.currentTarget.dataset.c;
    const ents = entriesAt(r, c);
    // A second tap on the same crossing turns the selection round.
    if (lastCell === key(r, c) && ents.length > 1) {
      const other = ents.find(e => e.id !== selected);
      if (other) selected = other.id;
    } else if (!ents.some(e => e.id === selected)) {
      selected = ents[0].id;
    }
    lastCell = key(r, c);
    persist();
    paintGrid(); paintList(); paintEditor();
    focusCell(r, c);
  }

  function focusCell(r, c) {
    const b = host.querySelector(`.pa-cell[data-r="${r}"][data-c="${c}"]`);
    if (b) { host.querySelectorAll('.pa-cell').forEach(x => x.tabIndex = -1); b.tabIndex = 0; b.focus({ preventScroll: true }); }
  }

  /* Desktop crossword keys: type into the selected word, arrows move. */
  function onCellKey(ev) {
    const r = +ev.currentTarget.dataset.r, c = +ev.currentTarget.dataset.c;
    const e = entry(selected);
    const list = cellsOf(e);
    const idx = list.findIndex(([rr, cc]) => rr === r && cc === c);
    const k = ev.key;
    if (/^[a-zA-ZäöüÄÖÜ]$/.test(k)) {
      ev.preventDefault();
      if (solved) return;
      cells = { ...cells, [key(r, c)]: k.toUpperCase() };
      clearStampsTouching(r, c);
      persist();
      const next = idx >= 0 && idx < list.length - 1 ? list[idx + 1] : [r, c];
      paintGrid(); paintList(); paintEditor();
      focusCell(next[0], next[1]);
      try { PPAudio.key(); } catch (_) {}
      return;
    }
    if (k === 'Backspace' || k === 'Delete') {
      ev.preventDefault();
      if (solved) return;
      const had = !!cells[key(r, c)];
      const target = (!had && k === 'Backspace' && idx > 0) ? list[idx - 1] : [r, c];
      const copy = { ...cells }; delete copy[key(target[0], target[1])];
      cells = copy;
      clearStampsTouching(target[0], target[1]);
      persist();
      paintGrid(); paintList(); paintEditor();
      focusCell(target[0], target[1]);
      return;
    }
    const moves = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] };
    if (moves[k]) {
      ev.preventDefault();
      let rr = r, cc = c;
      for (let step = 0; step < SIZE; step++) {
        rr += moves[k][0]; cc += moves[k][1];
        if (rr < 0 || cc < 0 || rr >= SIZE || cc >= SIZE) return;
        if (SOLUTION[key(rr, cc)]) break;
      }
      if (!SOLUTION[key(rr, cc)]) return;
      const dir = moves[k][0] ? 'd' : 'a';
      const ents = entriesAt(rr, cc);
      const pick = ents.find(x => x.dir === dir) || ents[0];
      selected = pick.id;
      persist();
      paintGrid(); paintList(); paintEditor();
      focusCell(rr, cc);
    }
  }

  function clearStampsTouching(r, c) {
    entriesAt(r, c).forEach(e => { if (stamps[e.id]) delete stamps[e.id]; });
  }

  function paintList() {
    const ol = host.querySelector('#paList');
    ol.innerHTML = ENTRIES.map(e => {
      const w = patternIn(cells, e).join('');
      const st = stamps[e.id] === 'bad' ? '<span class="pa-flag">BEANSTANDET</span>' : '';
      return `<li><button type="button" class="pa-field${e.id === selected ? ' sel' : ''}" data-id="${e.id}"
                aria-pressed="${e.id === selected}">
        <span class="pa-fnum">${e.n} ${e.dir === 'a' ? '→' : '↓'}</span>
        <span class="pa-flabel">${e.label}</span>
        <span class="pa-fword" aria-label="Eintrag: ${w.replace(/·/g, ' leer ')}">${w}</span>${st}
      </button></li>`;
    }).join('');
    ol.querySelectorAll('.pa-field').forEach(b => b.addEventListener('click', () => {
      selected = b.dataset.id; persist();
      paintGrid(); paintList(); paintEditor();
      const ed = host.querySelector('#paEditor');
      const fine = (() => { try { return window.matchMedia('(pointer: fine)').matches; } catch (_) { return true; } })();
      // On a touch screen the keyboard is not opened for the player —
      // they may want a suggestion rather than typing.
      if (fine) host.querySelector('#paInput')?.focus({ preventScroll: true });
      try { ed.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (_) {}
    }));
  }

  function paintEditor() {
    const ed = host.querySelector('#paEditor');
    const e = entry(selected);
    const pat = patternIn(cells, e);
    const known = (api.terms() || []).filter(t => t.length === e.answer.length);
    const chips = known.length
      ? known.map(t => `<button type="button" class="pa-chip" data-term="${t}">${t}</button>`).join('')
      : '<span class="pa-chipnone">Noch keine Begriffe dieser Länge gelesen.</span>';
    ed.innerHTML = `
      <div class="pa-edhead">
        <span class="pa-ednum">${e.n} ${dirWord(e).toUpperCase()}</span>
        <span class="pa-edlen">${e.answer.length} BUCHSTABEN</span>
      </div>
      <p class="pa-clue">${e.clue}</p>
      <div class="pa-pattern" aria-hidden="true">${pat.map(ch => `<i>${ch}</i>`).join('')}</div>
      <form class="pa-inrow" id="paForm" autocomplete="off">
        <label class="visually-hidden" for="paInput">Eintrag für ${e.n} ${dirWord(e)}</label>
        <input id="paInput" class="pa-input" type="text" inputmode="text" autocapitalize="characters"
               spellcheck="false" maxlength="${e.answer.length + 4}" placeholder="${'·'.repeat(e.answer.length)}"
               value="${pat.includes('·') ? '' : pat.join('')}" ${solved ? 'disabled' : ''}>
        <button class="ka-btn small" type="submit" ${solved ? 'disabled' : ''}>[ EINTRAGEN ]</button>
        <button class="ka-btn small" type="button" id="paClear" ${solved ? 'disabled' : ''}>[ LEEREN ]</button>
      </form>
      <div class="pa-msg" id="paMsg" role="status" aria-live="polite"></div>
      <div class="pa-chips" aria-label="Begriffe aus gelesenen Unterlagen">
        <span class="pa-chiplabel">AUS DEN UNTERLAGEN (${e.answer.length}):</span>${chips}
      </div>`;
    ed.querySelector('#paForm').addEventListener('submit', ev => {
      ev.preventDefault();
      write(ed.querySelector('#paInput').value);
    });
    ed.querySelector('#paClear').addEventListener('click', () => {
      cells = clear(cells, e);
      delete stamps[e.id];
      persist(); paintGrid(); paintList(); paintEditor();
    });
    ed.querySelectorAll('.pa-chip').forEach(b => { b.disabled = solved; b.addEventListener('click', () => write(b.dataset.term)); });
  }

  function write(word) {
    if (solved) return;
    const e = entry(selected);
    const w = normalize(word, e.answer.length);
    const msg = host.querySelector('#paMsg');
    if (w.length !== e.answer.length) {
      msg.textContent = `UNGÜLTIG: ${e.answer.length} Buchstaben erwartet, ${w.length} erhalten.`;
      try { PPAudio.deny(); } catch (_) {}
      return;
    }
    const before = cellsOf(e).map(([r, c]) => cells[key(r, c)]);
    cells = place(cells, e, w);
    // Letters this word just changed in a crossing field.
    const changed = cellsOf(e).filter(([r, c], i) => before[i] && before[i] !== w[i]);
    delete stamps[e.id];
    changed.forEach(([r, c]) => clearStampsTouching(r, c));
    persist();
    paintGrid(); paintList(); paintEditor();
    const m = host.querySelector('#paMsg');
    m.textContent = changed.length
      ? `EINGETRAGEN. ${changed.length === 1 ? 'Ein Buchstabe' : changed.length + ' Buchstaben'} in kreuzenden Feldern geändert.`
      : 'EINGETRAGEN.';
    try { PPAudio.paper(); } catch (_) {}
  }

  function submit() {
    if (solved) return;
    const res = evaluate(cells);
    const line = host.querySelector('#paStamp');
    if (res.empty > 0) {
      line.innerHTML = `<b>UNVOLLSTÄNDIG.</b> ${res.empty} ${res.empty === 1 ? 'Kästchen ist' : 'Kästchen sind'} leer. Unvollständige Anträge werden nicht gestempelt.`;
      try { PPAudio.deny(); } catch (_) {}
      return;
    }
    api.count('antragSubmits', 1);
    if (res.solved) {
      solved = true;
      stamps = {};
      persist();
      paintGrid(); paintList(); paintEditor();
      paintSolved();
      api.onSolved({ firstTry: api.count('antragSubmits') === 1 });
      return;
    }
    stamps = {};
    res.wrong.forEach(id => { stamps[id] = 'bad'; });
    persist();
    paintGrid(); paintList(); paintEditor();
    line.innerHTML = `<b>BEANSTANDET:</b> ${res.wrong.length} ${res.wrong.length === 1 ? 'Feld' : 'Felder'} `
      + `(${res.wrong.map(id => { const e = entry(id); return e.n + (e.dir === 'a' ? '→' : '↓'); }).join(', ')}). `
      + 'Alle übrigen Einträge bleiben stehen.';
    try { PPAudio.stamp(); } catch (_) {}
    api.onRejected(res.wrong.length);
    /* On a phone the list is longer than the window and the units' strip
       takes the bottom of it: bring the first field that was objected to
       into what is left. */
    const box = host;
    requestAnimationFrame(() => { try { box.querySelector('.pa-flag').closest('li').scrollIntoView({ block: 'nearest' }); } catch (_) {} });
  }

  function paintSolved() {
    const line = host.querySelector('#paStamp');
    if (line) line.innerHTML = '<b class="pa-ok">GENEHMIGT.</b> Vorgang 4471 · Ruhepause · Ruhezone · zwei Einheiten.';
    host.querySelector('.pa-form')?.classList.add('approved');
    const btn = host.querySelector('#paSubmit');
    if (btn) { btn.disabled = true; btn.textContent = '[ GENEHMIGT ]'; }
  }

  function unmount() { host = null; api = null; }

  return {
    id: 'antrag', SIZE, ENTRIES, SOLUTION,
    cellsOf, entriesAt, normalize, place, clear, evaluate, wordIn,
    mount, unmount,
  };
})();

if (typeof window !== 'undefined') window.PPAntrag = PPAntrag;
if (typeof module !== 'undefined') module.exports = PPAntrag;
