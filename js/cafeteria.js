/**
 * ═══════════════════════════════════════════════════════════════
 * PAUSENPROTOKOLL — THE CAMERA
 * Team_Aperture
 *
 * Two movements, both driven here rather than in CSS keyframes so the
 * second can start from wherever the first happens to be:
 *
 *   drift()    the slow horizontal pan across the cafeteria that
 *              plays under the main menu. Eases back and forth so it
 *              never hits a wall and snaps.
 *
 *   approach() the push-in. Measures where the terminal's screen
 *              actually is on the viewport right now and solves for
 *              the camera transform that lands it dead centre and
 *              oversized. Because it is measured rather than
 *              hard-coded, it stays correct at any window size.
 *
 * The game UI is never scaled. At the top of the push-in the real
 * (unscaled, crisp) monitor frame cross-fades in over the zoomed
 * scene — the swap happens at the moment both images match, so it
 * reads as one continuous move.
 * ═══════════════════════════════════════════════════════════════
 */

const PPCafeteria = (() => {
  'use strict';

  const DRIFT_SECONDS   = 54;    // one full sweep of the room
  const APPROACH_MS     = 2600;
  const BOOT_AT         = 300;   // BIOS starts this far into the approach
  const HANDOVER_AT     = 0.80;  // fraction of the approach where the deck fades in

  let el = {};
  let driftRaf = null, driftStart = 0, driftPaused = false;
  let panRange = 0;
  let settledAt = 0;      // when the intro shot will have come to rest

  function reduced() {
    try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; }
    catch (_) { return false; }
  }

  function init() {
    el.stage   = document.getElementById('cafStage');
    el.camera  = document.getElementById('cafCamera');
    el.world   = document.getElementById('cafWorld');
    el.menu    = document.getElementById('cafMenu');
    el.term    = document.getElementById('cafTermScreen');
    el.idle    = document.getElementById('cafTermIdle');
    el.boot    = document.getElementById('cafTermBoot');
    el.safe    = document.getElementById('cafTermSafe');
    el.deck    = document.getElementById('deck');
    scatterMotes();
    measure();
    window.addEventListener('resize', measure);
  }

  /* Dust needs to look scattered, not authored. */
  function scatterMotes() {
    const box = document.getElementById('cafMotes');
    if (!box || reduced()) return;
    let html = '';
    for (let i = 0; i < 26; i++) {
      const x = Math.random() * 100, y = 40 + Math.random() * 55;
      html += `<i style="left:${x.toFixed(2)}%;top:${y.toFixed(2)}%;
                 animation-delay:${(-Math.random() * 19).toFixed(2)}s;
                 animation-duration:${(15 + Math.random() * 12).toFixed(1)}s"></i>`;
    }
    box.innerHTML = html;
  }

  function measure() {
    if (!el.world) return;
    panRange = Math.max(0, el.world.offsetWidth - window.innerWidth);
  }

  /* ─── THE DRIFT ───────────────────────────────────────────────
     A cosine sweep between the two ends of the room. It starts part
     way along so the terminal is not the first thing you see — the
     room introduces itself, and the thing you are about to climb
     into arrives on its own. */
  function startDrift() {
    if (driftRaf) cancelAnimationFrame(driftRaf);   // never stack two loops
    driftRaf = null;
    if (reduced()) {                       // no motion: settle on a good framing
      el.world.style.transform = `translateX(${-panRange * 0.52}px)`;
      return;
    }
    driftStart = performance.now();
    el.world.style.transition = '';
    const loop = (t) => {
      if (!driftPaused) {
        const phase = ((t - driftStart) / 1000) / DRIFT_SECONDS;
        // 0..1..0 with eased ends, offset so we begin mid-room
        const k = (1 - Math.cos((phase + 0.28) * Math.PI * 2)) / 2;
        el.world.style.transform = `translateX(${-panRange * (0.12 + k * 0.76)}px)`;
      }
      driftRaf = requestAnimationFrame(loop);
    };
    driftRaf = requestAnimationFrame(loop);
  }

  function stopDrift() {
    driftPaused = true;
    if (driftRaf) cancelAnimationFrame(driftRaf);
    driftRaf = null;
  }

  /* ─── THE INTRO ───────────────────────────────────────────────
     Why any of this is happening. The facility has found a rule that
     says a break is due; V-TGM knows what one is; R-3MI cannot get
     past the idea that a scheduled activity must have some content.
     It plays over the drifting room with the menu gone, so the first
     thing the player does in this game is exactly what the game is
     about: nothing.

     Kept to eight lines. The joke is that a break is short and the
     facility has made it long — the intro must not make that true of
     itself. */
  const INTRO = [
    { speaker: 'SYSTEM', text: 'ARBEITSZYKLUS 4471 ABGESCHLOSSEN. PAUSE VORGESEHEN.' },
    { speaker: 'R-3MI',  text: '„Eine was?"' },
    { speaker: 'V-TGM',  text: 'A break. Fifteen minutes of not working.', sub: 'Eine Pause. Fünfzehn Minuten nicht arbeiten.' },
    { speaker: 'R-3MI',  text: '„Und was mache ich stattdessen?"' },
    { speaker: 'V-TGM',  text: 'Nothing. That is the whole thing.', sub: 'Nichts. Das ist alles.' },
    { speaker: 'R-3MI',  text: '„Gut. Dann brauche ich dafür ein Protokoll."' },
    { speaker: 'V-TGM',  text: 'R-3MI. The protocol is the nothing.', sub: 'R-3MI. Das Protokoll IST das Nichts.' },
  ];

  /* ─── THE INTRO SHOT ──────────────────────────────────────────
     While the two of them explain the break, the camera stops drifting
     and settles on the terminal with both of them in frame — they are
     the ones talking, and the terminal is where the camera goes next.
     It used to keep drifting, so on a phone the speakers were often off
     screen and the push-in had to swing in from the far side of the
     room, with the terminal's text sliding past the edge on the way. */
  const SETTLE_MS = 3200;
  function settleOnTerminal(ms) {
    stopDrift();
    const r3 = document.querySelector('.caf-crew.crew-r3mi');
    const vt = document.querySelector('.caf-crew.crew-vtgm');
    const W  = el.world.offsetWidth;
    // Layout positions inside the room, unaffected by the drift itself.
    const from = r3 ? r3.offsetLeft : W * 0.5;
    const to   = vt ? vt.offsetLeft + vt.offsetWidth : W * 0.79;
    const x = Math.max(-panRange, Math.min(0, window.innerWidth / 2 - (from + to) / 2));
    el.world.style.transition = ms
      ? `transform ${ms}ms cubic-bezier(0.45, 0, 0.25, 1), filter 1.5s ease`
      : 'none';
    el.world.style.transform = `translateX(${x.toFixed(1)}px)`;
    settledAt = performance.now() + (ms || 0);
  }

  function playIntro(onDone) {
    el.menu.classList.add('leaving');
    // The menu has gone; the room no longer needs to stay out of focus
    // behind it. It is the scene now.
    el.stage.classList.add('intro');
    settleOnTerminal(reduced() ? 0 : SETTLE_MS);
    // The room opens up the moment the break is declared.
    try { PPMusic.setMuffled(false, 2.2); } catch (_) {}

    // Paced deliberately quick. The joke is that a break is short and
    // the facility has made it long; the intro must not make that true
    // of itself. Seven lines, about thirteen seconds.
    if (reduced()) {                       // straight to the point
      PPDialogue.say(INTRO.slice(0, 5), { auto: true, pace: 0.45, speed: 0, onDone });
      return;
    }
    PPDialogue.say(INTRO, { auto: true, pace: 0.5, speed: 18, onDone });
  }

  /* ─── THE PUSH-IN ─────────────────────────────────────────────
     Solve for the camera that puts the terminal screen in the middle
     of the viewport at `fill` times its width. With transform-origin
     at 0 0 a point p maps to s·p + t, so centring the screen is just:
        t = viewportCentre − s · screenCentre
     Measured live, so it is right on a phone and on an ultrawide. */
  function approach(onArrived) {
    const done = () => { finish(onArrived); };

    if (reduced()) {                        // no flight: cut straight in
      frameBoot(el.term.getBoundingClientRect(), 1);
      showBoot();
      setTimeout(done, 700);
      return;
    }

    // Coming straight back into a resumed break skips the intro, so the
    // shot may not have settled yet: finish it now, or the camera would
    // be solved against a terminal that is still moving.
    if (performance.now() < settledAt - 50) settleOnTerminal(0);
    stopDrift();
    el.stage.classList.add('approaching');

    const r  = el.term.getBoundingClientRect();
    const vw = window.innerWidth, vh = window.innerHeight;
    // Overshoot past the bezel so the screen more than fills the frame
    // by the time the real deck takes over.
    const s  = Math.max((vw / r.width) * 1.25, (vh / r.height) * 1.25);
    const tx = vw / 2 - s * (r.left + r.width / 2);
    const ty = vh / 2 - s * (r.top + r.height / 2);

    frameBoot(r, s);

    el.camera.style.transition = `transform ${APPROACH_MS}ms cubic-bezier(0.55, 0, 0.30, 1)`;
    // next frame, so the transition has a start value to move from
    requestAnimationFrame(() => {
      el.camera.style.transform = `translate(${tx}px, ${ty}px) scale(${s})`;
    });

    setTimeout(showBoot, BOOT_AT);
    setTimeout(done, APPROACH_MS * HANDOVER_AT);
  }

  /* ─── WHAT STAYS IN FRAME ─────────────────────────────────────
     The camera overshoots until the little screen fills the window in
     BOTH directions, so whatever the window's shape, some of the screen
     ends up outside it. On a desktop that is a strip down each side; on
     a phone held upright it is two thirds of the width — and the BIOS,
     which started at the left edge like any terminal, was being printed
     almost entirely off the edge of the phone.

     So the roll is laid into the part of the screen that will still be
     in frame when the camera arrives, with a little margin, and the type
     is sized to fit it: the screen's own proportion where that fits,
     smaller where the longest line needs it, but never under 12px once
     the camera has arrived. `r` is measured with the camera at rest and
     `s` is where it is going, so all of this is exact before it moves. */
  function frameBoot(r, s) {
    if (!el.safe || !r.width) return;
    const vw = window.innerWidth, vh = window.innerHeight;
    const fx = Math.min(1, vw / (s * r.width));
    const fy = Math.min(1, vh / (s * r.height));
    const left = r.width  * ((1 - fx) / 2 + fx * 0.07);
    const top  = r.height * ((1 - fy) / 2 + fy * 0.09);
    const w = r.width - 2 * left, h = r.height - 2 * top;
    const natural = r.width * 0.0175;
    const fitsLongest = w / (PPBoot.LONGEST * 0.64);
    const font = Math.max(12 / s, Math.min(natural, fitsLongest));
    el.safe.style.cssText =
      `left:${left.toFixed(2)}px;top:${top.toFixed(2)}px;` +
      `width:${w.toFixed(2)}px;height:${h.toFixed(2)}px;font-size:${font.toFixed(3)}px`;
  }

  /* The BIOS runs on the little screen while the camera is still on
     its way, so by the time you arrive the facility is already awake. */
  function showBoot() {
    el.idle.style.transition = 'opacity .4s ease';
    el.idle.style.opacity = '0';
    el.boot.classList.add('on');
    PPBoot.run(el.safe || el.boot);
  }

  /* Hand over to the real, unscaled monitor and put the room to bed. */
  function finish(onArrived) {
    el.deck.classList.add('on');
    if (onArrived) onArrived();
    // The scene has done its job; stop it painting behind the deck.
    setTimeout(() => {
      el.stage.classList.add('gone');
      PPBoot.stop();
    }, 900);
  }

  /* Coming back to the menu after a run: rebuild the room. */
  function reset() {
    el.deck.classList.remove('on');
    el.stage.classList.remove('gone', 'approaching', 'intro');
    el.world.style.transition = 'none';
    settledAt = 0;
    el.menu.classList.remove('leaving');
    el.camera.style.transition = 'none';
    el.camera.style.transform = 'none';
    el.boot.classList.remove('on');
    if (el.safe) { el.safe.innerHTML = ''; el.safe.style.cssText = ''; }
    el.idle.style.opacity = '';
    driftPaused = false;
    measure();
    startDrift();
  }

  return { init, startDrift, stopDrift, playIntro, approach, reset, INTRO };
})();

if (typeof window !== 'undefined') window.PPCafeteria = PPCafeteria;
