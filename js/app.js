/**
 * ═══════════════════════════════════════════════════════════════
 * PAUSENPROTOKOLL — BOOT, TITLE, WIRING
 * Team_Aperture
 *
 * The first fifteen seconds have one job: make it obvious that this
 * is the same facility. Same BIOS cadence, same terminal green, same
 * three typefaces, same dry refusal to acknowledge that anything odd
 * is happening — and then it says the word PAUSE and carries on as
 * if it were a reactor procedure.
 * ═══════════════════════════════════════════════════════════════
 */

(function () {
  'use strict';

  const BOOT_SEEN_KEY = 'pp_session_boot_seen';

  let el = {};

  function reduced() {
    try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; }
    catch (_) { return false; }
  }

  /* ═══ MAIN MENU ═════════════════════════════════════════════════
     The menu is the room. The buttons sit over it; the camera drifts
     behind them until one is pressed. ─────────────────────────────── */
  function showMenu(resumeRun) {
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

    if (resumeRun && resumeRun.round > 0) {
      add('[ PAUSE FORTSETZEN ]', 'primary', () => begin(resumeRun));
      add('[ NEUE PAUSE ]', 'small', () => { PPState.clearRun(); begin(null); });
    } else {
      add('[ PAUSE BEGINNEN ]', 'primary', () => begin(null));
    }
    add('[ VERSUCHSHINWEISE ]', 'small', openBriefing);
    add('[ ERFOLGE ]', 'small', openAwards);

    // Only if nothing else has been chosen in the meantime: opening the
    // briefing within that first second used to have this pull focus
    // back out of the dialog the player had just opened.
    setTimeout(() => {
      // "Free" unless the player has already moved within the menu. Coming
      // back from the ending, focus is still on a button that has just
      // been hidden — that counts as free.
      const a = document.activeElement;
      const free = !a || a === document.body || !a.closest('#cafMenu');
      const overlayOpen = !document.getElementById('briefing').classList.contains('hidden')
                       || !document.getElementById('awards').classList.contains('hidden');
      if (free && !overlayOpen) actions.querySelector('.caf-btn')?.focus();
    }, 900);
  }

  /* Hear why the break is happening, then fly into the terminal.
     Resuming an interrupted run skips the explanation — you have
     already had it. */
  let starting = false;
  function begin(resumeRun) {
    if (starting) return;            // a double-click is still one break
    starting = true;
    PPAudio.resume();
    PPAudio.hum.start();          // the room has been humming all along
    PPMusic.start();

    const fly = () => PPCafeteria.approach(() => {
      document.getElementById('gameShell').classList.remove('hidden');
      PPGame.start(resumeRun);
    });

    if (resumeRun && resumeRun.round > 0) {
      PPCafeteria.playIntro(null);
      PPDialogue.silence();
      PPMusic.setMuffled(false, 1.4);
      fly();
    } else {
      PPCafeteria.playIntro(fly);
    }
  }

  /* ═══ BRIEFING OVERLAY ══════════════════════════════════════════
     States the rule up front. The game is about applying it under
     pressure, not about discovering that it exists. ─────────────── */
  function openBriefing() {
    const back = document.getElementById('overlayBackdrop');
    const pane = document.getElementById('briefing');
    back.classList.remove('hidden');
    pane.classList.remove('hidden');
    focusInto(pane, 'briefClose');
  }
  /* Focus goes to the close button, but the panel opens at its top:
     the button sits at the bottom, and letting focus scroll to it hid
     the title and the first lines on a small screen. */
  let opener = null;          // where focus goes back to on close
  function focusInto(pane, btnId) {
    const a = document.activeElement;
    opener = a && a !== document.body && !a.closest('.overlay-panel') ? a : null;
    const content = pane.querySelector('.overlay-content');
    if (content) content.scrollTop = 0;
    setTimeout(() => {
      try { document.getElementById(btnId)?.focus({ preventScroll: true }); }
      catch (_) { document.getElementById(btnId)?.focus(); }
    }, 60);
  }

  function closeOverlay() {
    document.getElementById('overlayBackdrop').classList.add('hidden');
    document.getElementById('briefing').classList.add('hidden');
    document.getElementById('awards').classList.add('hidden');
    // Back to the button that opened it, as a dialog should — focus used
    // to fall to the page itself, and a keyboard player started over
    // from the top of the document.
    if (opener && opener.isConnected && opener.offsetParent !== null) {
      try { opener.focus({ preventScroll: true }); } catch (_) { opener.focus(); }
    }
    opener = null;
  }

  /* ═══ ERFOLGE ══════════════════════════════════════════════════
     Built from the same list the results screen scores against, so
     the two can never drift apart. A locked entry still names itself
     and what it is for — the point is to tell the player what is
     worth trying, not to hide it behind a question mark. ────────── */
  function openAwards() {
    const list = document.getElementById('awardList');
    const have = PPState.awards();
    const all  = PPResults.AWARDS;

    list.innerHTML = '';
    all.forEach(a => {
      const got = have.indexOf(a.id) >= 0;
      const li = document.createElement('li');
      li.className = 'award-item' + (got ? ' got' : '');
      li.innerHTML =
        `<span class="aw-mark" aria-hidden="true">${got ? '✓' : '·'}</span>` +
        `<span class="aw-body"><span class="aw-name"></span><span class="aw-desc"></span></span>`;
      li.querySelector('.aw-name').textContent = a.name;
      // An unearned award shows its `hint` if it has one — that is how the
      // secret ending stays a secret while still having a visible slot.
      li.querySelector('.aw-desc').textContent = got ? a.desc : (a.hint || a.desc);
      // Not colour alone: the state is in the text too.
      li.setAttribute('aria-label',
        `${a.name}. ${got ? a.desc : (a.hint || a.desc)} ${got ? 'Erreicht.' : 'Noch offen.'}`);
      list.appendChild(li);
    });

    const count = document.getElementById('awardsCount');
    count.textContent = `${have.filter(id => all.some(a => a.id === id)).length} von ${all.length} · ${PPState.plays()} ${PPState.plays() === 1 ? 'Pause' : 'Pausen'} absolviert`;

    document.getElementById('overlayBackdrop').classList.remove('hidden');
    document.getElementById('awards').classList.remove('hidden');
    focusInto(document.getElementById('awards'), 'awardsClose');
  }

  /* ═══ SOUND ═════════════════════════════════════════════════════ */
  /* The sound switch exists in two places — on the menu and on the
     terminal's own bar — but it is one setting, so both are painted
     from the same state and either can flip it. */
  function paintAudioBtn() {
    const off = PPAudio.isMuted();
    document.querySelectorAll('.js-audio').forEach(b => {
      b.textContent = off ? '[ TON: AUS ]' : '[ TON: AN ]';
      b.setAttribute('aria-pressed', off ? 'true' : 'false');
    });
  }

  /* Keep --screen-inset in step with the monitor. */
  function publishScreenInset() {
    const screen = document.getElementById('deckScreen');
    if (!screen) return;
    const apply = () => {
      const r = screen.getBoundingClientRect();
      if (!r.width) return;
      const inset = `${Math.round(r.top)}px ${Math.round(window.innerWidth - r.right)}px `
                  + `${Math.round(window.innerHeight - r.bottom)}px ${Math.round(r.left)}px`;
      document.documentElement.style.setProperty('--screen-inset', inset);
      // The status rail is sticky inside the screen, so it needs to know
      // how tall the screen actually is — vh would be the whole window,
      // which is a good deal more room than it has.
      document.documentElement.style.setProperty('--screen-h', Math.round(r.height) + 'px');
    };
    apply();
    try { new ResizeObserver(apply).observe(screen); } catch (_) {}
    window.addEventListener('resize', apply);
  }

  /* ═══ INIT ══════════════════════════════════════════════════════ */
  function init() {
    PPState.load();
    PPDialogue.init();
    PPGame.init();

    PPMusic.init();
    PPAudio.setMuted(!!PPState.setting('muted'));
    paintAudioBtn();

    // The menu hears the track through the wall; starting the break
    // opens the filter up.
    PPMusic.setMuffled(true, 0);
    PPMusic.start();

    document.querySelectorAll('.js-audio').forEach(b => b.addEventListener('click', () => {
      const muted = PPAudio.toggleMute();
      PPState.setting('muted', muted);
      paintAudioBtn();
    }));

    document.getElementById('briefBtn').addEventListener('click', openBriefing);
    document.getElementById('briefClose').addEventListener('click', closeOverlay);
    document.getElementById('awardsClose').addEventListener('click', closeOverlay);
    document.getElementById('overlayBackdrop').addEventListener('click', closeOverlay);
    document.getElementById('endSkip').addEventListener('click', () => {
      const st = PPGame.stateFor();
      PPResults.skipEnding(st.stats?.poweredOff,
                           PPResults.rankFor(Math.round(st.stability), st.stats));
    });

    // The little green lamp on the monitor's plate is a switch — live
    // only while there is still a break to interrupt.
    PPPower.init(() => PPGame.poweredOff(),
                 () => !PPGame.stateFor().finished);

    // The results and the ending live outside the monitor but should
    // look like they are on it, so they are clipped to its measured
    // rectangle. Measured rather than guessed: the housing is sized in
    // vmin and clamps, so nothing else would stay aligned.
    publishScreenInset();

    document.addEventListener('keydown', e => {
      if (e.key !== 'Escape') return;
      const open = !document.getElementById('briefing').classList.contains('hidden')
                || !document.getElementById('awards').classList.contains('hidden');
      if (open) closeOverlay();
    });

    // Browsers only allow audio after a gesture; wake the context on the
    // first one, whatever it was.
    const wake = () => { PPAudio.resume(); PPMusic.retry(); };
    document.addEventListener('pointerdown', wake);
    document.addEventListener('keydown', wake);

    PPResults.setReplayHandler(kind => {
      PPGame.abort();
      PPState.clearRun();
      document.getElementById('ending').classList.add('hidden');
      document.getElementById('endSkip').classList.add('hidden');
      document.getElementById('feed').innerHTML = '';
      document.getElementById('feedIdle').classList.remove('hidden');
      PPPower.reset();                 // the monitor comes back on
      // The rules are run state and PPGame.start() sets them; this used
      // to hide two of the five here and leave the other three showing
      // into the next run.

      if (kind === 'again') {
        // Straight back into the chair — no second trip across the room.
        starting = false;
        document.getElementById('gameShell').classList.remove('hidden');
        PPGame.start(null);
      } else {
        // Back out to the cafeteria, and the menu rebuilds itself.
        document.getElementById('gameShell').classList.add('hidden');
        PPAudio.hum.stop();
        PPMusic.hush(false, 1.2);
        PPMusic.setMuffled(true, 1.6);   // back behind the wall
        starting = false;
        PPCafeteria.reset();
        showMenu(null);
      }
    });

    // A browser that keeps nothing is survivable — say so once, quietly.
    if (!PPState.canPersist()) {
      const n = document.getElementById('persistNote');
      if (n) n.classList.remove('hidden');
    }

    PPCafeteria.init();
    PPCafeteria.startDrift();
    showMenu(PPState.getRun());
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
