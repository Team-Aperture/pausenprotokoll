/**
 * ═══════════════════════════════════════════════════════════════
 * PAUSENPROTOKOLL — NOTIZBUCH
 * Team_Aperture
 *
 * Writes itself. Every document read is kept here word for word, every
 * useful fact gets a line, and the current objectives sit on top. Its
 * job is to spare the player walking back across the room to re-read
 * a regulation — not to solve anything. It never says which term goes
 * in which field, or how many units to pour.
 * ═══════════════════════════════════════════════════════════════
 */

const PPNotebook = (() => {
  'use strict';

  let tab = 'ziele';
  let openDoc = null;

  function esc(s) {
    return String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  }

  /* Capitalised official terms get marked. Done by hand rather than
     with a lookbehind, which older Safari cannot parse at all. */
  function markTerms(text, terms) {
    return text.replace(/[A-ZÄÖÜ]{3,}/g, (m, off, str) => {
      if (!terms || terms.indexOf(m) < 0) return m;
      const before = off > 0 ? str[off - 1] : ' ';
      const after = str[off + m.length] || ' ';
      if (/[A-Za-zÄÖÜäöüß0-9-]/.test(before) || /[A-Za-zÄÖÜäöüß0-9]/.test(after)) return m;
      return `<b class="doc-term">${m}</b>`;
    });
  }

  /* Paragraph rules shared with the inspect sheet: "§n Title. text"
     becomes a heading, "— " a list item, CAPS terms are marked. A few
     papers have something on the back. */
  function docBodyHTML(doc, turned) {
    let html = '', list = [];
    const flush = () => { if (list.length) { html += `<ul class="doc-list">${list.join('')}</ul>`; list = []; } };
    (turned && doc.back ? doc.back : doc.body).forEach(p => {
      if (p.startsWith('— ')) { list.push(`<li>${markTerms(esc(p.slice(2)), doc.terms)}</li>`); return; }
      flush();
      const m = p.match(/^§(\d+)\s+([^.]+)\.\s*(.*)$/);
      if (m) html += `<p class="doc-para"><span class="doc-sec">§${m[1]} ${esc(m[2])}.</span> ${markTerms(esc(m[3]), doc.terms)}</p>`;
      else html += `<p class="doc-para">${markTerms(esc(p), doc.terms)}</p>`;
    });
    flush();
    return html;
  }

  function readDocs() {
    return Object.keys(PPContent.DOCS).filter(id => PPState.seen('doc:' + id));
  }

  /* Terms from documents already read — the Pausenantrag's suggestions. */
  function knownTerms() {
    const out = [];
    readDocs().forEach(id => PPContent.DOCS[id].terms.forEach(t => { if (out.indexOf(t) < 0) out.push(t); }));
    return out.sort();
  }

  function paint() {
    const box = document.getElementById('nbContent');
    document.querySelectorAll('.nb-tab').forEach(b => {
      const on = b.dataset.tab === tab;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', String(on));
      b.tabIndex = on ? 0 : -1;
    });
    box.setAttribute('aria-labelledby', 'nbTab' + tab[0].toUpperCase() + tab.slice(1));
    const f = PPState.progress().flags;

    if (tab === 'ziele') {
      const goals = PPContent.objectives(f);
      const tea = f.tee && !f.teeAmEnde;          // a cup somebody else put in front of him is not a tea made for him
      const steps = [
        ['antrag', 'Pausenantrag genehmigt'],
        ['kaffee', 'Kaffeemaschine kalibriert'],
        ['dienstplan', 'Dienstplan genehmigt'],
        ['anzeige', 'Ruheanzeige repariert'],
        ['fertig', 'Pause verdient'],
      ];
      box.innerHTML = `
        <h3 class="nb-h">AKTUELL</h3>
        <ul class="nb-goals">${goals.map(g => `<li>${esc(g)}</li>`).join('')}</ul>
        <h3 class="nb-h">PAUSENFREIGABE</h3>
        <ul class="nb-steps">${steps.map(([k, label]) =>
          `<li class="${f[k] ? 'done' : ''}"><span class="nb-mark" aria-hidden="true">${f[k] ? '✓' : '·'}</span>${label}<span class="visually-hidden">${f[k] ? ': erledigt' : ': offen'}</span></li>`).join('')}</ul>
        <h3 class="nb-h">FREIWILLIG</h3>
        <ul class="nb-steps"><li class="${tea ? 'done' : ''}"><span class="nb-mark" aria-hidden="true">${tea ? '✓' : '·'}</span>R-3MI einen Tee kochen<span class="visually-hidden">${tea ? ': erledigt' : ': offen'}</span></li></ul>`;
      return;
    }

    if (tab === 'notizen') {
      const notes = PPState.notes().filter(id => PPContent.NOTES[id]);
      box.innerHTML = notes.length
        ? `<ul class="nb-notes">${notes.map(id => `<li>${esc(PPContent.NOTES[id])}</li>`).join('')}</ul>`
        : '<p class="nb-empty">Noch keine Notizen. Gegenstände in der Kantine antippen, um sie zu untersuchen.</p>';
      return;
    }

    // dokumente
    const docs = readDocs();
    if (!docs.length) {
      box.innerHTML = '<p class="nb-empty">Noch keine Dokumente gelesen. Das Schwarze Brett ist ein guter Anfang.</p>';
      return;
    }
    if (openDoc && docs.indexOf(openDoc) < 0) openDoc = null;
    box.innerHTML = `<div class="nb-docs">${docs.map(id => {
      const d = PPContent.DOCS[id];
      const open = id === openDoc;
      return `<div class="nb-doc${open ? ' open' : ''}">
        <button type="button" class="nb-docbtn" data-doc="${id}" aria-expanded="${open}">
          <span class="nb-doctitle">${esc(d.title)}</span><span class="nb-dockind">${esc(d.kind)}</span>
        </button>
        ${open ? `<div class="nb-docbody doc-paper">${docBodyHTML(d)}${d.back ? `<p class="doc-kind">Rückseite</p>${docBodyHTML(d, true)}` : ''}</div>` : ''}
      </div>`;
    }).join('')}</div>`;
    box.querySelectorAll('.nb-docbtn').forEach(b => b.addEventListener('click', () => {
      openDoc = openDoc === b.dataset.doc ? null : b.dataset.doc;
      paint();
      box.querySelector(`.nb-docbtn[data-doc="${b.dataset.doc}"]`)?.focus({ preventScroll: true });
    }));
  }

  function open(which, docId) {
    if (which) tab = which;
    if (docId) { tab = 'dokumente'; openDoc = docId; }
    paint();
    document.getElementById('nbContent').scrollTop = 0;
    PPApp.openModal('notebook', 'notebookClose');
  }

  function init() {
    document.querySelectorAll('.nb-tab').forEach(b => b.addEventListener('click', () => { tab = b.dataset.tab; paint(); }));
    // Arrow keys between tabs, as a tablist should.
    document.querySelector('.nb-tabs').addEventListener('keydown', e => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      const tabs = [...document.querySelectorAll('.nb-tab')];
      const i = tabs.findIndex(t => t.dataset.tab === tab);
      const n = (i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length;
      tab = tabs[n].dataset.tab; paint(); tabs[n].focus();
    });
    document.getElementById('notebookClose').addEventListener('click', () => PPApp.closeModal());
  }

  return { init, open, knownTerms, docBodyHTML, readDocs };
})();

if (typeof window !== 'undefined') window.PPNotebook = PPNotebook;
