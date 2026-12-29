/**
 * ═══════════════════════════════════════════════════════════════
 * PAUSENPROTOKOLL — THE TERMINAL
 * Team_Aperture
 *
 * The canteen's terminal, close up. Cold, grey, precise — the facility
 * at its most itself. It holds:
 *
 *   PAUSENFREIGABE   the clearance checklist: four conditions, what
 *                    state each is in, and the one button that matters
 *                    once all four are met;
 *   PAUSENANTRAG     puzzle 1, the grid form;
 *   MELDUNGSARCHIV   where the old notification system went to retire.
 *                    Optional. A joke, and nothing else.
 *
 * The monitor's power switch is on the plate underneath. It is live
 * whenever the terminal is open.
 * ═══════════════════════════════════════════════════════════════
 */

const PPTerminal = (() => {
  'use strict';

  let open = false, view = 'hub', api = null;
  let onBegin = null, onLeave = null, makeApi = null;

  function init(handlers) {
    onBegin = handlers.onBegin;
    onLeave = handlers.onLeave;
    makeApi = handlers.makeApi;
    document.getElementById('termBack').addEventListener('click', leave);
    document.getElementById('antragBack').addEventListener('click', () => show('hub'));
    document.getElementById('termNotes').addEventListener('click', () => PPNotebook.open());
    document.getElementById('termHint').addEventListener('click', () => {
      if (view === 'antrag' && !PPState.flag('antrag')) PPStory.openHint('antrag');
      else PPStory.openHint(null);
    });

    /* The pages begin under the bar with the three buttons, and that bar
       is not always one row high: on a narrow monitor it wraps. They are
       told how high it really is. A fixed guess per window size had the
       first line of every page behind the bar on a phone lying on its
       side, and two lines of it on a small one. */
    const bar = document.querySelector('.sys-bar'), pages = document.getElementById('term');
    const fit = () => { if (bar.offsetHeight) pages.style.setProperty('--bar-h', bar.offsetHeight + 'px'); };
    try { new ResizeObserver(fit).observe(bar); } catch (_) {}
    fit();
  }

  function isOpen() { return open; }

  /* Walk up to the terminal: the camera does the rest. */
  function enter() {
    if (open) return;
    open = true;
    document.body.classList.add('at-terminal');
    PPRoom.showHud(false);
    PPCafeteria.leaveRoom();
    view = 'hub';
    paintHub();
    showOnly('hub');
    PPCafeteria.approach(() => {
      setTimeout(() => {
        const first = document.querySelector('#termHub .hub-go:not([disabled])') || document.getElementById('termBack');
        try { first.focus({ preventScroll: true }); } catch (_) {}
      }, 120);
    });
  }

  function leave() {
    if (!open) return;
    if (view === 'antrag') unmountAntrag();
    open = false;
    document.body.classList.remove('at-terminal');
    PPCafeteria.retreat(() => { if (onLeave) onLeave(); });
  }

  function showOnly(which) {
    document.getElementById('termHub').classList.toggle('hidden', which !== 'hub');
    document.getElementById('termAntrag').classList.toggle('hidden', which !== 'antrag');
    document.getElementById('termArchive').classList.toggle('hidden', which !== 'archive');
    document.getElementById('term').scrollTop = 0;
  }

  function show(which) {
    if (view === 'antrag' && which !== 'antrag') unmountAntrag();
    view = which;
    if (which === 'hub') paintHub();
    if (which === 'antrag') mountAntrag();
    if (which === 'archive') paintArchive();
    showOnly(which);
    const focusTarget = which === 'hub' ? document.querySelector('#termHub .hub-go:not([disabled])')
      : which === 'antrag' ? document.getElementById('antragBack')
      : document.getElementById('archiveBack');
    try { focusTarget && focusTarget.focus({ preventScroll: true }); } catch (_) {}
  }

  function mountAntrag() {
    api = makeApi('antrag');
    PPAntrag.mount(document.getElementById('antragHost'), api);
  }
  function unmountAntrag() {
    try { PPAntrag.unmount(); } catch (_) {}
    document.getElementById('antragHost').innerHTML = '';
  }

  /* ─── PAUSENFREIGABE ─────────────────────────────────────────── */
  function stateOf(k, f) {
    if (f[k]) return 'done';
    if (k === 'antrag') return 'open';
    if (!f.antrag) return 'locked';
    if (k === 'anzeige' && !(f.kaffee && f.dienstplan)) return 'locked';
    return 'open';
  }
  const WORD = { done: '✓ ERLEDIGT', open: '○ OFFEN', locked: '✕ GESPERRT' };

  function paintHub() {
    const f = PPState.progress().flags;
    const steps = [
      { k: 'antrag', n: 1, name: 'PAUSENANTRAG', desc: 'Vordruck 7C/P-1, hier am Terminal.' },
      { k: 'kaffee', n: 2, name: 'GETRÄNKEVERSORGUNG', desc: 'Kaffeemaschine KM-7 kalibrieren. In der Kantine.' },
      { k: 'dienstplan', n: 3, name: 'DIENSTPLAN', desc: 'Lückenlose Besetzung, gemeinsame Pause. Tafel in der Kantine.' },
      { k: 'anzeige', n: 4, name: 'RUHEANZEIGE', desc: 'Statusanzeige an der Tür. Erst nach 2 und 3.' },
    ];
    const allDone = steps.every(s => f[s.k]);
    const box = document.getElementById('termHub');
    /* The one button that matters. While something is still open it waits
       under the list; once all four are met it moves above it, because on
       a laptop the end of the list is below the edge of the monitor, and
       the moment the whole game was working towards read as "nothing
       happened". Same order in the document as on screen. */
    const final = `
      <div class="hub-final${allDone ? ' ready' : ''}">
        <button type="button" class="ka-btn go hub-go hub-begin" id="hubBegin" ${allDone ? '' : 'disabled'}>${f.fertig ? '[ NACHKALIBRIERUNG ]' : '[ PAUSE BEGINNEN ]'}</button>
        <p class="hub-finalnote">${f.fertig ? 'Diese Pause wurde bereits genommen, eine zweite gewährt die Anlage nicht. Zulässig ist eine Nachkalibrierung: die zehn Sekunden noch einmal. Es zählt der bessere Versuch.'
          : allDone ? 'Alle Voraussetzungen erfüllt. Routineanfragen werden zurückgehalten.'
          : 'Verfügbar, sobald alle vier Voraussetzungen erfüllt sind.'}</p>
      </div>`;
    box.innerHTML = `
      <div class="hub-head">
        <div class="hub-kicker">VORGANG 4471 · KANTINE 7C</div>
        <h2 class="hub-title" id="hubTitle">PAUSENFREIGABE</h2>
        <dl class="hub-meta">
          <dt>Antragsteller</dt><dd>R-3MI, V-TGM</dd>
          <dt>Vorgesehene Dauer</dt><dd>15 Minuten</dd>
          <dt>Status</dt><dd>${f.fertig ? 'PAUSE ABGESCHLOSSEN' : allDone ? 'FREIGABE ERTEILT' : 'IN BEARBEITUNG'}</dd>
        </dl>
      </div>
      ${allDone ? final : ''}
      <ol class="hub-steps">
        ${steps.map(s => {
          const st = stateOf(s.k, f);
          return `<li class="hub-step ${st}">
            <span class="hub-n" aria-hidden="true">${s.n}</span>
            <span class="hub-txt"><span class="hub-name">${s.name}</span><span class="hub-desc">${s.desc}</span></span>
            <span class="hub-state">${WORD[st]}</span>
            ${s.k === 'antrag' ? `<button type="button" class="ka-btn small hub-go" id="hubAntrag">${f.antrag ? '[ ANTRAG ANSEHEN ]' : '[ ANTRAG AUSFÜLLEN ]'}</button>` : ''}
          </li>`;
        }).join('')}
      </ol>
      ${allDone ? '' : final}
      <div class="hub-foot">
        <button type="button" class="ka-btn small" id="hubArchive">[ MELDUNGSARCHIV ]</button>
      </div>`;
    box.querySelector('#hubAntrag').addEventListener('click', () => show('antrag'));
    box.querySelector('#hubBegin').addEventListener('click', () => { if (onBegin) onBegin(); });
    box.querySelector('#hubArchive').addEventListener('click', () => show('archive'));
  }

  /* ─── MELDUNGSARCHIV ─────────────────────────────────────────── */
  const ARCHIVE = [
    ['N-03', 'TASSE ABSICHERN', 'ARCHIVIERT'],
    ['E-05', 'LAMPE BEREITS GEWECHSELT', 'KEIN EINGRIFF'],
    ['H-02', 'DRUCKAUSGLEICH HALTEN', 'ARCHIVIERT'],
    ['W-07', 'WIDERRUF VON N-07', 'KEIN EINGRIFF'],
    ['SOZIAL', 'V-TGM HAT GEBLINZELT', 'INFORMATIV'],
    ['L-09', 'DIE LÜFTUNG GRÜSST ZURÜCK', 'GUT ERZOGEN'],
    ['S-03', 'IN FLÜGEL C BRENNT LICHT', 'NIE NACHGEFRAGT'],
    ['K-00', 'KEINE MELDUNG AUF KANAL 0', 'KANAL 0 GIBT ES NICHT'],
    ['N-07', 'KAFFEE NACHFÜLLEN', 'NIE BEARBEITET'],
  ];
  function paintArchive() {
    const box = document.getElementById('termArchive');
    box.innerHTML = `
      <div class="term-subbar"><button class="ka-btn small" id="archiveBack" type="button">[ ◀ ÜBERSICHT ]</button></div>
      <div class="arc">
        <div class="hub-kicker">NEBENSYSTEM 7C · STILLGELEGT</div>
        <h2 class="hub-title">MELDUNGSARCHIV</h2>
        <ul class="arc-list">${ARCHIVE.map(([c, t, s]) => `<li><span class="arc-code">${c}</span><span class="arc-text">${t}</span><span class="arc-state">${s}</span></li>`).join('')}</ul>
        <p class="arc-note">Das Meldungssystem wurde durch das Antragsverfahren ersetzt.
           Die Anlage hält das für einen Fortschritt. Es wird gebeten, keine Meldungen mehr zu drücken.</p>
      </div>`;
    box.querySelector('#archiveBack').addEventListener('click', () => show('hub'));
    PPStory.discovered('archiv');
  }

  function refresh() {
    if (!open || view !== 'hub') return;
    const at = document.activeElement && document.activeElement.closest && document.activeElement.closest('#termHub') ? document.activeElement.id : null;
    paintHub();
    if (at) { try { document.getElementById(at).focus({ preventScroll: true }); } catch (_) {} }
  }

  /* Back to the main menu from inside the terminal: no camera move,
     the menu rebuilds the room itself. */
  function forceClose() {
    if (view === 'antrag') unmountAntrag();
    open = false; view = 'hub';
    document.body.classList.remove('at-terminal');
  }

  return { init, enter, leave, forceClose, isOpen, refresh, show, view: () => view };
})();

if (typeof window !== 'undefined') window.PPTerminal = PPTerminal;
