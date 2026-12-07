/**
 * ═══════════════════════════════════════════════════════════════
 * PAUSENPROTOKOLL — MENU, DIALOGS, WIRING
 * Team_Aperture
 *
 * The main menu, the rules every dialog in the game follows, and the
 * wiring between the modules. Dialogs:
 *   - layers (the inspect sheet, the close-ups) sit over the room and
 *     under the dialogue strip, so the two units can comment;
 *   - modals (notebook, hints, menu, awards, confirmation) sit over
 *     everything;
 *   - every one of them moves focus in on opening, keeps Tab inside,
 *     closes on Escape, and hands focus back to whatever opened it.
 * ═══════════════════════════════════════════════════════════════
 */

const PPApp = (() => {
  'use strict';

  /* ─── ANNOUNCEMENTS ─────────────────────────────────────────── */
  function announce(text) {
    const r = document.getElementById('liveRegion');
    if (!r) return;
    r.textContent = '';
    setTimeout(() => { r.textContent = text; }, 40);
  }

  /* ─── DIALOG RULES ──────────────────────────────────────────── */
  const layers = [];             // [{ id, opener }] — sheet, close-up
  let modal = null;              // { id, opener }

  function focusSafe(node) {
    if (!node) return;
    try { node.focus({ preventScroll: true }); } catch (_) { try { node.focus(); } catch (__) {} }
  }
  function currentOpener() {
    const a = document.activeElement;
    return a && a !== document.body ? a : null;
  }

  function openLayer(id, focusId) {
    const node = document.getElementById(id);
    if (!layers.some(l => l.id === id)) layers.push({ id, opener: currentOpener() });
    node.classList.remove('hidden');
    document.body.classList.add('layer-open');
    setTimeout(() => focusSafe(document.getElementById(focusId)), 40);
  }
  function closeLayer(id) {
    const i = layers.findIndex(l => l.id === id);
    if (i < 0) return;
    const [l] = layers.splice(i, 1);
    document.getElementById(id).classList.add('hidden');
    if (!layers.length) document.body.classList.remove('layer-open');
    if (l.opener && l.opener.isConnected && l.opener.offsetParent !== null) focusSafe(l.opener);
  }

  function openModal(id, focusId) {
    if (modal && modal.id !== id) {
      document.getElementById(modal.id).classList.add('hidden');
    }
    const opener = modal ? modal.opener : currentOpener();
    modal = { id, opener };
    document.getElementById('overlayBackdrop').classList.remove('hidden');
    const node = document.getElementById(id);
    node.classList.remove('hidden');
    const content = node.querySelector('.overlay-content');
    if (content) content.scrollTop = 0;
    setTimeout(() => focusSafe(document.getElementById(focusId)), 50);
  }
  function closeModal() {
    if (!modal) return;
    const m = modal; modal = null;
    document.getElementById(m.id).classList.add('hidden');
    document.getElementById('overlayBackdrop').classList.add('hidden');
    if (m.opener && m.opener.isConnected && m.opener.offsetParent !== null) focusSafe(m.opener);
  }
  function modalOpen() { return !!modal; }

  function topDialog() {
    if (modal) return document.getElementById(modal.id);
    if (layers.length) return document.getElementById(layers[layers.length - 1].id);
    return null;
  }

  /* Keep Tab inside whatever dialog is on top. */
  function trapTab(e) {
    const top = topDialog();
    if (!top || e.key !== 'Tab') return;
    const f = [...top.querySelectorAll('button, [href], input, textarea, select, [tabindex]:not([tabindex="-1"])')]
      .filter(n => !n.disabled && n.offsetParent !== null);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (!top.contains(document.activeElement)) { e.preventDefault(); focusSafe(first); return; }
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); focusSafe(last); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); focusSafe(first); }
  }

  function onEscape() {
    if (modal) { closeModal(); return; }
    if (layers.length) {
      const top = layers[layers.length - 1].id;
      if (top === 'inspect') PPRoom.closeSheet();
      else if (top === 'closeup') PPRoom.closeCloseup();
      return;
    }
    if (PPFinale.running()) return;
    if (!document.getElementById('ending').classList.contains('hidden')) return;
    if (!document.getElementById('results').classList.contains('hidden')) return;
    if (PPTerminal.isOpen()) {
      if (PPTerminal.view() !== 'hub') PPTerminal.show('hub');
      else PPTerminal.leave();
      return;
    }
    if (PPCafeteria.getMode() === 'explore') openPauseMenu();
  }

  /* ─── CONFIRMATION ──────────────────────────────────────────── */
  let confirmYes = null;
  function confirm(text, yes) {
    confirmYes = yes;
    document.getElementById('confirmText').textContent = text;
    openModal('confirm', 'confirmNo');
  }

  /* ─── MAIN MENU ─────────────────────────────────────────────── */
  function showMenu() {
    const actions = document.getElementById('cafActions');
    actions.innerHTML = '';
    const add = (label, cls, fn) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'caf-btn ' + cls;
      b.textContent = label;
      b.addEventListener('click', fn);
      actions.appendChild(b);
      return b;
    };
    const started = PPState.hasProgress();
    const done = !!PPState.flag('fertig');
    const record = PPState.finished();

    if (done) add('[ KANTINE BETRETEN ]', 'primary', () => begin(false));
    else if (started) add('[ PAUSE FORTSETZEN ]', 'primary', () => begin(false));
    else add('[ PAUSE BEGINNEN ]', 'primary', () => begin(true));

    if (record) {
      add('[ ZIELDATEN ANZEIGEN ]', 'small', () => { leaveMenuForEnding(); PPResults.showZieldaten(back => backFromEnding(back)); });
      add('[ ABSPANN ANSEHEN ]', 'small', () => { leaveMenuForEnding(); PPResults.replayEnding(back => backFromEnding(back)); });
    }
    if (started) add('[ NEU BEGINNEN ]', 'small', () => confirm(
      'Alle Rätsel, gelesenen Dokumente und Notizen werden gelöscht. Erfolge'
      + (record ? ' und die bereits freigegebenen Zieldaten' : '') + ' bleiben erhalten.',
      () => { PPState.resetProgress(); showMenu(); announce('Fortschritt gelöscht.'); }));
    add('[ ERFOLGE ]', 'small', openAwards);

    setTimeout(() => {
      const a = document.activeElement;
      const free = !a || a === document.body || !a.closest('#cafMenu');
      if (free && !modal && !document.getElementById('cafMenu').classList.contains('leaving')) {
        focusSafe(actions.querySelector('.caf-btn'));
      }
    }, 900);
  }

  /* The revisit screens play over the menu's room. */
  function leaveMenuForEnding() {
    document.getElementById('cafMenu').classList.add('leaving');
  }
  function backFromEnding() {
    document.getElementById('cafMenu').classList.remove('leaving');
    showMenu();
  }

  let starting = false;
  function begin(fresh) {
    if (starting) return;
    starting = true;
    PPStory.start(fresh);
    setTimeout(() => { starting = false; }, 1500);
  }

  function toMenu() {
    closeModal();
    while (layers.length) closeLayer(layers[layers.length - 1].id);
    if (PPTerminal.isOpen()) {
      document.body.classList.remove('at-terminal');
    }
    PPStory.stop();
    PPPower.reset();
    PPRoom.showHud(false);
    PPAudio.hum.stop();
    try { PPMusic.hush(false, 1.2); PPMusic.setMuffled(true, 1.6); } catch (_) {}
    PPCafeteria.reset();
    PPTerminal.forceClose && PPTerminal.forceClose();
    showMenu();
  }

  /* ─── PAUSE MENU ────────────────────────────────────────────── */
  function openPauseMenu() {
    paintLabelsBtn();
    openModal('pauseMenu', 'pmResume');
  }
  function paintLabelsBtn() {
    const on = !!PPState.setting('labels');
    const b = document.getElementById('pmLabels');
    b.textContent = on ? '[ BESCHRIFTUNGEN: AN ]' : '[ BESCHRIFTUNGEN: AUS ]';
    b.setAttribute('aria-pressed', String(on));
  }

  /* ─── ERFOLGE ───────────────────────────────────────────────── */
  function openAwards() {
    const list = document.getElementById('awardList');
    const have = PPState.awards();
    const all = PPResults.AWARDS;
    list.innerHTML = '';
    all.forEach(a => {
      const got = have.indexOf(a.id) >= 0;
      const li = document.createElement('li');
      li.className = 'award-item' + (got ? ' got' : '');
      li.innerHTML = `<span class="aw-mark" aria-hidden="true">${got ? '✓' : '·'}</span>`
        + `<span class="aw-body"><span class="aw-name"></span><span class="aw-desc"></span></span>`;
      li.querySelector('.aw-name').textContent = a.name;
      li.querySelector('.aw-desc').textContent = got ? a.desc : (a.hint || a.desc);
      li.setAttribute('aria-label', `${a.name}. ${got ? a.desc : (a.hint || a.desc)} ${got ? 'Erreicht.' : 'Noch offen.'}`);
      list.appendChild(li);
    });
    const n = have.filter(id => all.some(a => a.id === id)).length;
    const c = PPState.completions();
    document.getElementById('awardsCount').textContent =
      `${n} von ${all.length} · ${c} ${c === 1 ? 'Pause' : 'Pausen'} verdient`;
    openModal('awards', 'awardsClose');
  }

  /* ─── SOUND ─────────────────────────────────────────────────── */
  function paintAudioBtn() {
    const off = PPAudio.isMuted();
    document.querySelectorAll('.js-audio').forEach(b => {
      b.textContent = off ? '[ TON: AUS ]' : '[ TON: AN ]';
      b.setAttribute('aria-pressed', off ? 'true' : 'false');
    });
  }

  /* --screen-inset / --screen-h, for anything sized to the monitor. */
  function publishScreenInset() {
    const screen = document.getElementById('deckScreen');
    if (!screen) return;
    const apply = () => {
      const r = screen.getBoundingClientRect();
      if (!r.width) return;
      document.documentElement.style.setProperty('--screen-inset',
        `${Math.round(r.top)}px ${Math.round(window.innerWidth - r.right)}px ${Math.round(window.innerHeight - r.bottom)}px ${Math.round(r.left)}px`);
      document.documentElement.style.setProperty('--screen-h', Math.round(r.height) + 'px');
    };
    apply();
    try { new ResizeObserver(apply).observe(screen); } catch (_) {}
    window.addEventListener('resize', apply);
  }

  /* ─── INIT ──────────────────────────────────────────────────── */
  function init() {
    PPState.load();
    PPDialogue.init();
    PPHints.init();
    PPNotebook.init();
    PPMusic.init();
    PPAudio.setMuted(!!PPState.setting('muted'));
    paintAudioBtn();
    PPMusic.setMuffled(true, 0);
    PPMusic.start();

    document.querySelectorAll('.js-audio').forEach(b => b.addEventListener('click', () => {
      const muted = PPAudio.toggleMute();
      PPState.setting('muted', muted);
      paintAudioBtn();
    }));

    // Room HUD
    document.getElementById('hudNotes').addEventListener('click', () => PPNotebook.open());
    document.getElementById('hudHint').addEventListener('click', () => PPStory.openHint(null));
    document.getElementById('hudMenu').addEventListener('click', openPauseMenu);
    // Sheet and close-up
    document.getElementById('inspectClose').addEventListener('click', () => PPRoom.closeSheet());
    document.getElementById('closeupBack').addEventListener('click', () => PPRoom.closeCloseup());
    document.getElementById('closeupNotes').addEventListener('click', () => PPNotebook.open());
    document.getElementById('closeupHint').addEventListener('click', () => {
      const id = PPRoom.closeupOpen();
      PPStory.openHint(id && !PPState.flag(id) ? id : null);
    });
    // Pause menu
    document.getElementById('pmResume').addEventListener('click', closeModal);
    document.getElementById('pmLabels').addEventListener('click', () => {
      PPState.setting('labels', !PPState.setting('labels'));
      paintLabelsBtn();
      PPRoom.paintHotspots();
    });
    document.getElementById('pmAwards').addEventListener('click', openAwards);
    document.getElementById('pmTitle').addEventListener('click', toMenu);
    // Awards, confirm
    document.getElementById('awardsClose').addEventListener('click', closeModal);
    document.getElementById('confirmNo').addEventListener('click', closeModal);
    document.getElementById('confirmYes').addEventListener('click', () => {
      const yes = confirmYes; confirmYes = null;
      closeModal();
      if (yes) yes();
    });
    document.getElementById('overlayBackdrop').addEventListener('click', closeModal);
    document.getElementById('endSkip').addEventListener('click', () => PPResults.skipEnding());

    PPTerminal.init({ onBegin: () => PPStory.beginBreak(), onLeave: () => PPStory.backInRoom(), makeApi: id => PPStory.makeApi(id) });
    PPPower.init(() => PPStory.poweredOff(), () => PPTerminal.isOpen() && !PPFinale.running());
    publishScreenInset();

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') { onEscape(); return; }
      trapTab(e);
      // Looking around with the arrow keys, when nothing else wants them.
      if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && PPCafeteria.getMode() === 'explore'
          && !modal && !layers.length) {
        const t = e.target;
        if (t && (t.closest('input, textarea') )) return;
        e.preventDefault();
        PPCafeteria.panBy((e.key === 'ArrowLeft' ? 1 : -1) * window.innerWidth * 0.35);
      }
    });

    const wake = () => { PPAudio.resume(); PPMusic.retry(); };
    document.addEventListener('pointerdown', wake);
    document.addEventListener('keydown', wake);

    if (!PPState.canPersist()) document.getElementById('persistNote')?.classList.remove('hidden');

    PPCafeteria.init();
    PPRoom.buildHotspots(id => PPStory.use(id));
    PPStory.refresh();
    PPCafeteria.startDrift();
    showMenu();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  return { announce, openLayer, closeLayer, openModal, closeModal, modalOpen, confirm, toMenu, showMenu };
})();

if (typeof window !== 'undefined') window.PPApp = PPApp;
