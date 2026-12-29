/**
 * ═══════════════════════════════════════════════════════════════
 * PAUSENPROTOKOLL — DIALOGUE
 * Team_Aperture
 *
 * KA-II's dialogue strip, with one change: lines advance on their own.
 * Nobody in this canteen waits for permission to go on talking, and the
 * player is usually in the middle of something. Tapping a line finishes
 * it, tapping again moves on. Everything that matters is also written
 * down somewhere — on the screen, or in the notebook.
 *
 * Nothing said here is ever the answer to a puzzle. For that there are
 * the hints, and those have to be asked for.
 *
 * Language: R-3MI speaks German, V-TGM speaks English with a German
 * subtitle underneath, exactly as the series does it. No voice acting
 * is assumed anywhere.
 * ═══════════════════════════════════════════════════════════════
 */

const PPDialogue = (() => {
  'use strict';

  const SPEAKERS = {
    'R-3MI':  { colorVar: '--accent-r3mi',   face: 'humanoid', idle: 'face-dart' },
    'V-TGM':  { colorVar: '--accent-vtgm',   face: 'orb',      idle: 'face-calm', nameVar: '--accent-vtgm-s' },
    'SYSTEM': { colorVar: '--accent-system', face: 'system',   idle: 'face-scan' },
  };

  /* The two units, drawn the way KA-II draws them: R-3MI a one-eyed
     humanoid with a restless gaze, V-TGM a sphere with a test tube and
     a gaze that does not move at all. Their idle animations are the
     whole joke about which of them can take a break. */
  const BODY = {
    humanoid:
        '<line class="bot-antenna" x1="32" y1="6" x2="32" y2="-4"/>'
      + '<circle class="bot-antenna-tip" cx="32" cy="-5" r="2.5"/>'
      + '<rect class="bot-frame" x="9" y="6" width="46" height="50" rx="14"/>'
      + '<g class="bot-eyes"><circle class="bot-eye" cx="32" cy="30" r="10"/></g>'
      + '<rect class="bot-mouth" x="22" y="47" width="20" height="3" rx="1.5"/>',
    orb:
        '<rect class="bot-tube" x="49" y="12" width="8" height="20" rx="3"/>'
      + '<circle class="bot-frame" cx="31" cy="32" r="25"/>'
      + '<g class="bot-eyes"><circle class="bot-eye" cx="31" cy="30" r="11"/></g>'
      + '<rect class="bot-mouth" x="21" y="47" width="20" height="3" rx="1.5"/>',
    system:
        '<rect class="bot-frame" x="9" y="8" width="46" height="46" rx="8"/>'
      + '<rect class="bot-scan" x="16" y="20" width="32" height="3" rx="1.5"/>'
      + '<rect class="bot-scan" x="16" y="30" width="32" height="3" rx="1.5"/>'
      + '<rect class="bot-scan" x="16" y="40" width="32" height="3" rx="1.5"/>',
  };

  function faceSVG(speaker) {
    const s = SPEAKERS[speaker] || SPEAKERS['SYSTEM'];
    return `<svg class="bot-face ${s.idle}" viewBox="-10 -10 84 76" aria-hidden="true"
      style="--bot-color: var(${s.colorVar})">${BODY[s.face]}</svg>`;
  }

  /* The same two units in the room, in the line work of the portraits,
     filled dark so that they read as solid bodies against the warm wall.
     Their build is KA-II's: R-3MI tall, narrow and one antenna taller;
     V-TGM short and round, a sphere that stands on its own two boots with
     the test tube on the back. R-3MI's eye is off-centre on purpose: he is
     looking at the screen. V-TGM is looking at R-3MI.

       sit    as far as a desk shows them             (viewBox 150 × 152)
       seat   on a chair, legs and all: the box stands on the seat and the
              legs hang out of it below                (viewBox 150 × 152)
       stand  from antenna to boots                   (viewBox 150 × 284)

     On the canteen's chairs R-3MI's feet do not reach the floor, and they
     cannot keep still. V-TGM has no knees: the boots just stick out. */
  const HEAD_R3MI =
        '<line class="bot-antenna crew-antenna" x1="52" y1="27" x2="55" y2="12"/>'
      + '<circle class="bot-antenna-tip crew-antenna" cx="55.5" cy="9.5" r="3"/>'
      + '<rect class="crew-neck" x="47" y="72" width="14" height="12" rx="2"/>'
      + '<rect class="bot-frame" x="27" y="27" width="54" height="47" rx="15"/>'
      + '<g class="bot-eyes"><circle class="bot-eye" cx="63" cy="46" r="8.5"/></g>'
      + '<rect class="bot-mouth" x="44" y="62" width="18" height="3" rx="1.5"/>';
  const leg = x =>
        `<path class="bot-frame" d="M${x - 6} 150 H${x + 6} L${x + 4} 204 H${x - 4} Z"/>`
      + `<path class="bot-frame" d="M${x - 4} 212 H${x + 4} L${x + 5} 264 H${x - 5} Z"/>`
      + `<circle class="bot-frame" cx="${x}" cy="208" r="6.5"/>`
      + `<path class="bot-frame" d="M${x - 8} 281 Q${x - 8} 265 ${x - 3} 263 H${x + 5} Q${x + 12} 270 ${x + 14} 281 Z"/>`;
  const boot = x =>
        `<path class="bot-frame" d="M${x - 6} 210 H${x + 6} V246 H${x - 6} Z"/>`
      + `<path class="crew-rib" d="M${x - 6} 221 H${x + 6} M${x - 6} 229 H${x + 6} M${x - 6} 237 H${x + 6}"/>`
      + `<path class="bot-frame" d="M${x - 16} 281 Q${x - 16} 268 ${x - 9} 262 V250 Q${x - 9} 244 ${x - 3} 244 H${x + 5} Q${x + 10} 244 ${x + 10} 250 V281 Z"/>`;
  /* A leg over the edge of a chair: thigh from under the torso to a knee
     at x, y; from there it hangs, and swings (cafeteria.css). */
  const seatLeg = (x, y, far) =>
        `<g${far ? ' class="crew-far"' : ''}><g class="crew-swing" style="transform-origin:${x}px ${y}px">`
      + `<path class="bot-frame" d="M${x - 4} ${y + 4} H${x + 4} L${x + 5} ${y + 54} H${x - 5} Z"/>`
      + `<path class="bot-frame" d="M${x - 8} ${y + 71} Q${x - 8} ${y + 55} ${x - 3} ${y + 53} H${x + 5} Q${x + 12} ${y + 60} ${x + 14} ${y + 71} Z"/></g>`
      + `<path class="bot-frame" d="M88 ${y - 7} L${x - 3} ${y - 5} V${y + 5} L88 ${y + 6} Z"/>`
      + `<circle class="bot-frame" cx="${x}" cy="${y}" r="6.5"/></g>`;
  /* The same boot as standing, stuck out forwards: sole away, toe up. */
  const stub = (x, y, far) => `<g${far ? ' class="crew-far"' : ''} transform="translate(${x} ${y}) rotate(60) translate(0 -210)">${boot(0)}</g>`;
  const SPHERE =
        '<path class="crew-hose" d="M113 62 Q113 36 92 63"/>'
      + '<rect class="bot-tube" x="107" y="62" width="13" height="36" rx="4"/>'
      + '<circle class="bot-frame" cx="76" cy="104" r="43"/>'
      + '<circle class="crew-visor" cx="64" cy="101" r="21"/>'
      + '<rect class="crew-light" x="76" y="68" width="13" height="4.5" rx="2"/>'
      + '<g class="bot-eyes"><circle class="bot-eye" cx="64" cy="101" r="11"/></g>'
      + '<rect class="bot-mouth" x="55" y="131" width="20" height="3" rx="1.5"/>';
  const CREW = {
    'R-3MI': {
      sit:
          '<path class="bot-frame crew-torso" d="M22 96 Q22 81 37 81 H71 Q86 81 86 96 L92 152 H16 Z"/>'
        + '<circle class="crew-light" cx="54" cy="106" r="4"/>'
        + '<path class="crew-arm" d="M82 94 Q101 112 104 140"/>' + HEAD_R3MI,
      seat: seatLeg(110, 143, true) + seatLeg(120, 146)
        + '<path class="bot-frame crew-torso" d="M22 96 Q22 81 37 81 H71 Q86 81 86 96 L92 152 H16 Z"/>'
        + '<circle class="crew-light" cx="54" cy="106" r="4"/>'
        + '<path class="crew-arm" d="M82 94 Q101 112 104 138"/>' + HEAD_R3MI,
      stand: leg(40) + leg(67)
        + '<path class="bot-frame crew-torso" d="M24 97 Q24 82 38 82 H70 Q84 82 84 97 L76 134 Q74 152 65 152 H43 Q34 152 32 134 Z"/>'
        + '<circle class="crew-light" cx="54" cy="107" r="4"/>'
        + '<path class="crew-arm" d="M27 95 Q11 112 11 142"/><path class="crew-arm" d="M81 94 Q100 112 104 140"/>' + HEAD_R3MI,
    },
    'V-TGM': {
      sit: SPHERE + '<path class="crew-arm" d="M36 120 Q21 128 25 149"/><path class="crew-arm" d="M116 122 Q131 130 126 149"/>',
      seat: `<g transform="translate(0 5)">${stub(53, 133, true)}${stub(58, 138)}${SPHERE}`
        + '<path class="crew-arm" d="M37 116 Q30 108 24 106"/><path class="crew-arm" d="M116 122 Q131 130 126 146"/></g>',
      stand: boot(60) + boot(94) + `<g transform="translate(0 72)">${SPHERE}`
        + '<path class="crew-arm" d="M36 120 Q18 132 22 158"/><path class="crew-arm" d="M116 122 Q134 134 130 160"/></g>',
    },
  };
  function crewSVG(unit, pose) {
    const s = SPEAKERS[unit];
    if (!s || !CREW[unit] || !CREW[unit][pose]) return '';
    return `<svg class="crew-svg ${s.idle}" viewBox="0 0 150 ${pose === 'stand' ? 284 : 152}" preserveAspectRatio="xMidYMax meet"
      aria-hidden="true" focusable="false" style="--bot-color: var(${s.colorVar})">${CREW[unit][pose]}</svg>`;
  }

  /* Both of them are quoted, each in their own language's marks; the
     facility is not quoted, it is announced. */
  function quote(speaker, text) {
    const t = String(text || '');
    if (speaker !== 'V-TGM' || !t || t[0] === '“') return t;
    return '“' + t + '”';
  }
  const LANG = { 'V-TGM': 'en' };

  let el = {}, queue = [], index = -1;
  let typing = false, typeTimer = null, autoTimer = null;
  let onComplete = null, autoMode = true;
  let pace = 1, typeSpeed = 26;
  let sizeObserver = null;

  function reduced() {
    try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; }
    catch (_) { return false; }
  }

  function init() {
    el.container = document.getElementById('dlgContainer');
    el.box       = document.getElementById('dlgBox');
    el.portrait  = document.getElementById('dlgPortrait');
    el.speaker   = document.getElementById('dlgSpeaker');
    el.text      = document.getElementById('dlgText');
    el.sub       = document.getElementById('dlgSub');
    el.next      = document.getElementById('dlgNext');

    // Whoever is drawn in the room is drawn from the same source.
    document.querySelectorAll('[data-crew]').forEach(n => { n.innerHTML = crewSVG(n.dataset.crew, n.dataset.pose || 'sit'); });

    el.next.addEventListener('click', () => { advance(); });

    // Tapping the line finishes the typing; tapping a finished line
    // moves on. Impatience is allowed — every line that matters is
    // also kept in the notebook or on screen.
    el.box.addEventListener('click', (e) => {
      if (e.target.closest('#dlgNext')) return;
      if (typing) { finishTyping(); return; }
      if (autoMode && index >= 0 && index < queue.length) {
        if (autoTimer) { clearTimeout(autoTimer); autoTimer = null; }
        advance();
      }
    });

    watchSize();
  }

  /* The strip sits in the cafeteria now, on the desk in front of the
     monitor — the units are looking AT the screen, not trapped inside
     it. Where there is room for it below the monitor it overlaps
     nothing and the game needs no padding at all.

     On a phone the monitor fills the window and the strip has to lie
     over the bottom of it, so the amount actually overlapping the
     screen is measured and published; the feed reserves exactly that
     and not a pixel more. */
  function syncSpace() {
    try {
      const up = !!(el.container && el.container.classList.contains('visible'));
      let overlap = 0;
      if (up) {
        // Measure where the strip COMES TO REST, not where it is right
        // now. It slides up over 0.4s, and getBoundingClientRect()
        // follows that transform — so measuring live reported "no
        // overlap" for the whole slide and the feed briefly reserved
        // nothing while the strip was already covering it. offsetHeight
        // ignores transforms, so the settled position is exact from the
        // first frame.
        const h = el.container.offsetHeight;
        const restingTop = window.innerHeight - h;
        if (document.body.classList.contains('at-terminal')) {
          const screen = document.getElementById('deckScreen');
          const s = screen ? screen.getBoundingClientRect() : { bottom: window.innerHeight };
          overlap = Math.max(0, Math.ceil(s.bottom - restingTop));
        } else {
          // In the room, a close-up or a sheet: the strip covers the
          // bottom of the window, and whatever is open makes room.
          overlap = h;
        }
      }
      const was = document.documentElement.style.getPropertyValue('--dlg-h');
      document.documentElement.style.setProperty('--dlg-h', overlap + 'px');
      // Tell the game the moment the room under the messages changes, so
      // it can re-fit the pile now rather than at its next periodic check.
      if (was !== overlap + 'px') window.dispatchEvent(new Event('pp:space'));
    } catch (_) {}
  }
  function watchSize() {
    if (sizeObserver || !el.container) return;
    try {
      sizeObserver = new ResizeObserver(syncSpace);
      sizeObserver.observe(el.container);
    } catch (_) { sizeObserver = null; }
    try { window.addEventListener('resize', syncSpace); } catch (_) {}
  }

  /* ═══ CANON ═══════════════════════════════════════════════════════
     Every line that reaches the strip is checked against the canon
     guard (js/canon.js): nothing from our world that this one does not
     have, nobody called anything but R-3MI and V-TGM, nothing a family
     would mind. Problems are logged for the test script — never shown. */
  function checkAddress(lines) {
    lines.forEach(l => {
      try { PPCanon.check(`${l.text || ''} ${l.sub || ''}`, 'dialogue'); } catch (_) {}
    });
  }

  /**
   * say(lines, opts)
   *   lines: [{ speaker, text, sub, cue }]
   *     cue   — something that happens in the room as the line begins
   *   opts.auto     — true (default): each line advances itself and the
   *                   round keeps running. false: waits for [ WEITER ].
   *   opts.pace     — multiplier on how long a finished line is held.
   *                   Below 1 for a scene that has somewhere to be.
   *   opts.speed    — ms per character while typing.
   *   opts.onDone   — called once the last line is finished.
   */
  function say(lines, opts) {
    opts = opts || {};
    clearTimers();
    queue = (lines || []).filter(Boolean).map(l => ({ ...l, text: quote(l.speaker, l.text) }));
    checkAddress(queue);
    index = -1;
    autoMode = opts.auto !== false;
    pace = opts.pace || 1;
    typeSpeed = opts.speed || 26;
    onComplete = opts.onDone || null;
    el.next.classList.toggle('hidden', autoMode);
    advance();
  }

  function clearTimers() {
    if (typeTimer) { clearInterval(typeTimer); typeTimer = null; }
    if (autoTimer) { clearTimeout(autoTimer); autoTimer = null; }
    typing = false;
  }

  function advance() {
    if (typing) { finishTyping(); return; }
    index++;
    if (index >= queue.length) {
      hide();
      const done = onComplete;
      onComplete = null;
      if (done) done();
      return;
    }
    play(queue[index]);
  }

  function play(line) {
    const s = SPEAKERS[line.speaker] || SPEAKERS['SYSTEM'];
    const color = `var(${s.colorVar})`;
    if (line.cue) { try { line.cue(); } catch (_) {} }

    el.text.lang = LANG[line.speaker] || 'de';
    el.box.style.setProperty('--spk-color', color);
    // The typing is visual; a screen reader gets the whole line at once.
    try { PPApp.announce(`${line.speaker}: ${line.text || ''}${line.sub ? ' — ' + line.sub : ''}`); } catch (_) {}
    el.speaker.textContent = line.speaker;
    el.speaker.style.color = s.nameVar ? `var(${s.nameVar})` : color;
    el.sub.textContent = line.sub || '';
    el.portrait.innerHTML = faceSVG(line.speaker);

    el.container.classList.add('visible');
    el.portrait.classList.add('speaking');
    // The units at the desk light up when it is their line.
    document.body.dataset.speaker = line.speaker;
    document.body.classList.add('typing');
    syncSpace();
    try { PPMusic.duck(true); } catch (_) {}

    typeText(line.text || '', line.speaker, () => {
      el.portrait.classList.remove('speaking');
      document.body.classList.remove('typing');
      syncSpace();
      hold(line);
    });
  }

  /* Long enough to read, short enough that the facility does not feel
     like it is waiting for permission. The same whether the line typed
     itself to the end or was tapped there: whoever is in a hurry taps
     once more. */
  function hold(line) {
    if (!autoMode || !line) return;
    const ms = Math.max(2200, 850 + (line.text || '').length * 45 + (line.sub ? 600 : 0));
    autoTimer = setTimeout(() => { autoTimer = null; advance(); }, ms * pace);
  }

  function typeText(full, speaker, done) {
    if (typeTimer) clearInterval(typeTimer);
    el.text.textContent = '';
    if (!full.length) { done(); return; }

    // A player who asked for less motion gets the line, not the typing.
    if (reduced()) { el.text.textContent = full; done(); return; }

    typing = true;
    let i = 0;
    typeTimer = setInterval(() => {
      const ch = full[i++];
      el.text.textContent += ch;
      if (ch !== ' ' && i % 3 === 0) PPAudio.blip(speaker);
      if (i >= full.length) {
        clearInterval(typeTimer);
        typeTimer = null;
        typing = false;
        done();
      }
    }, typeSpeed);
  }

  function finishTyping() {
    if (!typing) return;
    clearInterval(typeTimer);
    typeTimer = null;
    typing = false;
    el.text.textContent = queue[index] ? (queue[index].text || '') : '';
    el.portrait.classList.remove('speaking');
    document.body.classList.remove('typing');
    syncSpace();
    hold(queue[index]);
  }

  function hide() {
    clearTimers();
    el.container?.classList.remove('visible');
    el.portrait?.classList.remove('speaking');
    delete document.body.dataset.speaker;
    document.body.classList.remove('typing');
    syncSpace();
    try { PPMusic.duck(false); } catch (_) {}
  }

  /* Used when the facility wants real silence (the final calibration). */
  function silence() {
    queue = [];
    index = -1;
    onComplete = null;
    hide();
  }

  /* Something is being said right now. Award cards wait for this to be
     false rather than turn up in the middle of a sentence. */
  function isBusy() { return !!(el.container && el.container.classList.contains('visible')); }

  return { init, say, hide, silence, faceSVG, crewSVG, quote, isBusy,
           addressProblems: () => { try { return PPCanon.logged().map(p => p.text); } catch (_) { return []; } } };
})();

if (typeof window !== 'undefined') window.PPDialogue = PPDialogue;
