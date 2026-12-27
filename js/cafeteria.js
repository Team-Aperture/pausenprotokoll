/**
 * ═══════════════════════════════════════════════════════════════
 * PAUSENPROTOKOLL — THE CAMERA
 * Team_Aperture
 *
 * Every camera move in the canteen:
 *
 *   drift()      the slow pan under the main menu. Eases back and
 *                forth so it never hits a wall and snaps.
 *   settle()     the intro shot: stop on the terminal with both units
 *                in frame while they explain the problem.
 *   explore      the room holds still and belongs to the player: look
 *                left and right with buttons, a drag, the wheel or the
 *                arrow keys; focusing an object brings it into view.
 *   approach()   the push-in. Measures where the terminal's screen is
 *                right now and solves for the transform that lands it
 *                dead centre and oversized; the crisp monitor then
 *                cross-fades in. Measured, so it is right at any size.
 *   retreat()    the same move backwards, out of the terminal and into
 *                the room, wherever the player had been looking.
 *   scene        the room plays by itself (the break, the night after
 *                the credits): the camera is told where to look and the
 *                player's hands are off it.
 *
 * Every timed step of a flight is on one list, and starting any other
 * move empties it. A flight that was called off can therefore never
 * finish later on and leave the monitor hanging over the room.
 *
 * The facility's interface is never scaled. At the top of the push-in
 * the real, unscaled monitor fades in over the zoomed scene at the
 * moment both images match, so it reads as one continuous move.
 * ═══════════════════════════════════════════════════════════════
 */

const PPCafeteria = (() => {
  'use strict';

  const DRIFT_SECONDS   = 54;
  const APPROACH_MS     = 2400;
  const RETREAT_MS      = 1300;
  const BOOT_AT         = 300;
  const HANDOVER_AT     = 0.80;
  const PAN_MS          = 520;

  let el = {};
  let driftRaf = null, driftStart = 0, driftPaused = false;
  let panRange = 0, panX = 0;
  let mode = 'menu';             // menu | intro | explore | terminal | scene
  let drag = null;
  let lastDragAt = -1000;
  let anchor = null;             // () => world x a scene wants to keep in the middle
  let flight = 0, flightTimers = [];

  /* The steps of one camera move. Anything new calls the old one off. */
  function newFlight() { flightTimers.forEach(clearTimeout); flightTimers = []; return ++flight; }
  function step(fn, ms) { flightTimers.push(setTimeout(fn, ms)); }

  /* `inert` as an attribute, not as a property: a browser that does not
     know it would otherwise keep the one written in the HTML for ever and
     never let anybody touch the room. The stylesheet looks at it too. */
  function setInert(node, on) { if (on) node.setAttribute('inert', ''); else node.removeAttribute('inert'); }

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
    el.hot     = document.getElementById('cafHotspots');
    scatterMotes();
    measure();
    window.addEventListener('resize', onResize);
    // For browsers without `overflow: clip` (see cafeteria.css): the room
    // is turned by the camera and by nothing else.
    el.stage.addEventListener('scroll', () => { el.stage.scrollLeft = 0; el.stage.scrollTop = 0; });
    wirePanning();
  }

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

  /* A turned phone or a dragged window: whatever was in the middle stays
     there, and the room never ends before the window does. */
  function onResize() {
    measure();
    if (mode === 'terminal') return;          // hidden behind the monitor; measured again on the way out
    if (anchor) { centreOn(anchor(), false); return; }
    if (mode === 'menu') { if (reduced()) setPan(-panRange * 0.52, false); return; }
    setPan(panX, false);
  }

  /* ─── THE DRIFT ─────────────────────────────────────────────── */
  function startDrift() {
    if (driftRaf) cancelAnimationFrame(driftRaf);
    driftRaf = null;
    driftPaused = false;
    anchor = null;
    if (reduced()) { setPan(-panRange * 0.52, false); return; }
    driftStart = performance.now();
    el.world.style.transition = '';
    const loop = (t) => {
      if (!driftPaused) {
        const phase = ((t - driftStart) / 1000) / DRIFT_SECONDS;
        const k = (1 - Math.cos((phase + 0.28) * Math.PI * 2)) / 2;
        panX = -panRange * (0.12 + k * 0.76);
        el.world.style.transform = `translateX(${panX}px)`;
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

  /* ─── PANNING ───────────────────────────────────────────────── */
  function setPan(x, animate, ms) {
    panX = Math.max(-panRange, Math.min(0, x));
    el.world.style.transition = animate && !reduced()
      ? `transform ${ms || PAN_MS}ms cubic-bezier(0.45, 0, 0.25, 1), filter 1.5s ease`
      : 'filter 1.5s ease';
    el.world.style.transform = `translateX(${panX.toFixed(1)}px)`;
    paintPanButtons();
  }
  function panBy(dx) { if (mode === 'explore') anchor = null; setPan(panX + dx, true); }

  /* Bring a point of the room (in world px) into the middle of the view. */
  function centreOn(worldX, animate, ms) { setPan(window.innerWidth / 2 - worldX, animate, ms); }

  const middleOf = node => node.offsetLeft + node.offsetWidth / 2;
  /* Keep something in the middle, also when the window changes. */
  function look(node, animate, ms) {
    if (!node) return;
    anchor = () => middleOf(node);
    centreOn(anchor(), animate, ms);
  }

  /* Keep an element of the world fully visible, with a margin. */
  function reveal(node, animate) {
    if (!node || mode !== 'explore') return;
    anchor = null;
    const left = node.offsetLeft, right = left + node.offsetWidth;
    const vw = window.innerWidth, m = Math.min(90, vw * 0.12);
    // Wider than the window: its middle, not one of its ends.
    if (node.offsetWidth + m > vw) { centreOn(middleOf(node), animate !== false); return; }
    const visL = -panX, visR = -panX + vw;
    if (left - m < visL) setPan(-(left - m), animate !== false);
    else if (right + m > visR) setPan(-(right + m - vw), animate !== false);
  }

  function paintPanButtons() {
    const l = document.getElementById('panLeft'), r = document.getElementById('panRight');
    if (!l || !r) return;
    l.disabled = panX >= -1;
    r.disabled = panX <= -panRange + 1;
  }

  function wirePanning() {
    document.getElementById('panLeft').addEventListener('click', () => panBy(window.innerWidth * 0.6));
    document.getElementById('panRight').addEventListener('click', () => panBy(-window.innerWidth * 0.6));

    // Drag the room. Starting on an object is fine — a drag past the
    // slop cancels that object's click instead of opening it.
    el.stage.addEventListener('pointerdown', e => {
      lastDragAt = -1000;                       // whatever was dragged before: this is a new press
      if (mode !== 'explore' || e.button > 0) return;
      drag = { x: e.clientX, pan: panX, moved: false, id: e.pointerId };
    });
    window.addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x;
      if (!drag.moved && Math.abs(dx) < 10) return;
      drag.moved = true;
      anchor = null;
      el.world.style.transition = 'filter 1.5s ease';
      panX = Math.max(-panRange, Math.min(0, drag.pan + dx));
      el.world.style.transform = `translateX(${panX.toFixed(1)}px)`;
    });
    const end = () => { if (drag && drag.moved) { lastDragAt = performance.now(); paintPanButtons(); } drag = null; };
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);

    el.stage.addEventListener('wheel', e => {
      if (mode !== 'explore') return;
      const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (!d) return;
      e.preventDefault();
      anchor = null;
      setPan(panX - d, false);
    }, { passive: false });
  }

  /* A click that ends a drag is not a click. The next one is, however
     quickly it follows. */
  function justDragged() { return performance.now() - lastDragAt < 250; }

  /* A finger or a mouse button is down on the room right now. Nothing may
     pan by itself in that time: the object being pressed would slide away
     between pressing and letting go, and the click would be lost. */
  function pressing() { return !!drag; }

  /* ─── THE INTRO SHOT ────────────────────────────────────────── */
  const SETTLE_MS = 3200;
  function framingX() {
    const r3 = document.getElementById('crewR3mi');
    const vt = document.getElementById('crewVtgm');
    const W  = el.world.offsetWidth;
    const from = r3 ? r3.offsetLeft : W * 0.5;
    const to   = vt ? vt.offsetLeft + vt.offsetWidth : W * 0.79;
    return (from + to) / 2;
  }
  function settle(ms) {
    stopDrift();
    anchor = framingX;
    centreOn(framingX(), !!ms, ms);
  }

  function playIntro(lines, onDone) {
    newFlight();
    mode = 'intro';
    el.menu.classList.add('leaving');
    el.stage.classList.add('intro');
    settle(reduced() ? 0 : SETTLE_MS);
    try { PPMusic.setMuffled(false, 2.2); } catch (_) {}
    PPDialogue.say(lines, { auto: true, pace: 0.62, speed: reduced() ? 0 : 18, onDone });
  }

  /* ─── EXPLORE ───────────────────────────────────────────────── */
  function enterRoom(opts) {
    opts = opts || {};
    stopDrift();
    mode = 'explore';
    el.menu.classList.add('leaving');
    el.stage.classList.remove('gone', 'approaching');
    el.stage.classList.add('intro', 'explore');
    setInert(el.hot, false);
    measure();
    if (opts.frame) settle(reduced() ? 0 : 900);
    else { anchor = null; setPan(panX, false); }
  }

  /* Hands off: the room stays, but it cannot be used or turned. */
  function leaveRoom() {
    setInert(el.hot, true);
    el.stage.classList.remove('explore');
    drag = null;
    if (mode === 'explore') mode = 'scene';
  }

  /* The room as a stage, from wherever the game is: camera at rest, no
     monitor in front of it, nothing to press. */
  function scene(node) {
    newFlight();
    stopDrift();
    mode = 'scene';
    drag = null;
    el.menu.classList.add('leaving');
    el.deck.classList.remove('on');
    el.stage.classList.remove('gone', 'approaching', 'explore');
    el.stage.classList.add('intro');
    el.camera.style.transition = 'none';
    el.camera.style.transform = 'none';
    setInert(el.hot, true);
    measure();
    look(node, false);
  }

  /* ─── THE PUSH-IN ───────────────────────────────────────────── */
  function approach(onArrived) {
    newFlight();
    mode = 'terminal';
    anchor = null;
    setInert(el.hot, true);
    const done = () => finish(onArrived);

    if (reduced()) {
      frameBoot(el.term.getBoundingClientRect(), 1);
      showBoot();
      step(done, 600);
      return;
    }

    stopDrift();
    el.stage.classList.add('approaching');

    const r  = restingRect(el.term);
    const vw = window.innerWidth, vh = window.innerHeight;
    const s  = Math.max((vw / r.width) * 1.25, (vh / r.height) * 1.25);
    const tx = vw / 2 - s * (r.left + r.width / 2);
    const ty = vh / 2 - s * (r.top + r.height / 2);

    frameBoot(r, s);

    el.camera.style.transition = `transform ${APPROACH_MS}ms cubic-bezier(0.55, 0, 0.30, 1)`;
    requestAnimationFrame(() => {
      el.camera.style.transform = `translate(${tx}px, ${ty}px) scale(${s})`;
    });

    step(showBoot, BOOT_AT);
    step(done, APPROACH_MS * HANDOVER_AT);
  }

  /* Where something will be on screen once the room has stopped moving
     and the camera is at rest. Either may still be on its way — a keyboard
     player opens the terminal while the room is still turning towards it,
     or walks straight back in while the camera is flying out. */
  function restingRect(node) {
    const r = node.getBoundingClientRect();
    try {
      const cam = new DOMMatrixReadOnly(getComputedStyle(el.camera).transform);
      const wld = new DOMMatrixReadOnly(getComputedStyle(el.world).transform);
      const k = cam.a || 1;
      return { left: (r.left - cam.e) / k + (panX - wld.e), top: (r.top - cam.f) / k,
               width: r.width / k, height: r.height / k };
    } catch (_) { return r; }
  }

  /* Lay the BIOS into the part of the little screen that will still be
     in frame when the camera arrives (see the 2026-12 mobile fix). */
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

  function showBoot() {
    el.idle.style.transition = 'opacity .4s ease';
    el.idle.style.opacity = '0';
    el.boot.classList.add('on');
    PPBoot.run(el.safe || el.boot);
  }

  function finish(onArrived) {
    el.deck.classList.add('on');
    if (onArrived) onArrived();
    step(() => {
      if (mode !== 'terminal') return;
      el.stage.classList.add('gone');
      PPBoot.stop();
    }, 900);
  }

  /* ─── THE PULL-BACK ─────────────────────────────────────────── */
  function retreat(onBack) {
    const id = newFlight();
    el.stage.classList.remove('gone');
    el.deck.classList.remove('on');
    PPBoot.stop();
    el.boot.classList.remove('on');
    if (el.safe) el.safe.innerHTML = '';
    el.idle.style.opacity = '';
    const back = () => {
      el.stage.classList.remove('approaching');
      enterRoom();
      if (onBack) onBack();
    };
    if (reduced()) {
      el.camera.style.transition = 'none';
      el.camera.style.transform = 'none';
      back();
      return;
    }
    // One frame with the stage visible again, then fly out.
    requestAnimationFrame(() => {
      if (id !== flight) return;
      el.camera.style.transition = `transform ${RETREAT_MS}ms cubic-bezier(0.3, 0, 0.2, 1)`;
      el.camera.style.transform = 'translate(0px, 0px) scale(1)';
      step(back, RETREAT_MS * 0.55);
      step(() => { if (mode !== 'terminal') { el.camera.style.transition = 'none'; el.camera.style.transform = 'none'; } }, RETREAT_MS + 60);
    });
  }

  /* Back to the main menu: rebuild the room and its drift. */
  function reset() {
    newFlight();
    mode = 'menu';
    drag = null;
    el.deck.classList.remove('on');
    el.stage.classList.remove('gone', 'approaching', 'intro', 'explore');
    setInert(el.hot, true);
    el.menu.classList.remove('leaving');
    el.camera.style.transition = 'none';
    el.camera.style.transform = 'none';
    el.boot.classList.remove('on');
    if (el.safe) { el.safe.innerHTML = ''; el.safe.style.cssText = ''; }
    el.idle.style.opacity = '';
    measure();
    startDrift();
  }

  function getMode() { return mode; }

  return { init, startDrift, stopDrift, playIntro, enterRoom, leaveRoom, scene, look, approach, retreat, reset,
           panBy, reveal, centreOn, justDragged, pressing, getMode };
})();

if (typeof window !== 'undefined') window.PPCafeteria = PPCafeteria;
