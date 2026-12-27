/**
 * ═══════════════════════════════════════════════════════════════
 * PAUSENPROTOKOLL — MUSIC
 * Team_Aperture
 *
 * What the little radio over Tisch 2 is playing. One loop, routed
 * through the Web Audio graph so it can be shaped rather than just
 * turned up and down:
 *
 *   muffle   A lowpass. On the menu the track sounds like it is
 *            coming through the cafeteria wall; when the break
 *            actually starts, the filter opens and the room does too.
 *
 *   duck     The music drops under dialogue automatically. R-3MI's
 *            and V-TGM's chirps are quiet by design, so rather than
 *            making them louder — which would make them nag — the
 *            music gets out of their way while anyone is talking.
 *
 *   hush     The final ten seconds, and everything after them: R-3MI
 *            pulls the plug. The brief is explicit that silence is
 *            gameplay there, so the track leaves entirely.
 *
 * Where the music comes from:
 *   1. assets/music/kantine-loop.mp3, if there is one. Drop a file in
 *      at that path and it is used; nothing here needs to know.
 *   2. Otherwise a small canteen waltz played by a few oscillators, so
 *      that the room is not mute until somebody records one.
 *
 * Browsers will not start audio before a gesture. Playback is
 * attempted immediately and re-attempted on the first interaction, so
 * whichever comes first, the music starts without the player having
 * to do anything special.
 * ═══════════════════════════════════════════════════════════════
 */

const PPMusic = (() => {
  'use strict';

  /* Swap the file at this path to change the track — nothing else in
     the code needs to know. A short loop (30-60s) is ideal: it is
     filtered, ducked and faded here, so it never has to carry the
     scene on its own. */
  const SRC = 'assets/music/kantine-loop.mp3';

  // Quiet enough to sit under a conversation held by two small robots.
  const VOL_FULL   = 0.34;
  const VOL_DUCKED = 0.13;
  const CUT_MUFFLED = 380;     // Hz — through a wall
  const CUT_OPEN    = 16000;   // Hz — in the room

  /* ═══ THE CANTEEN WALTZ ═════════════════════════════════════════
     Thirty-two bars of three. [start in beats, MIDI note, length].
     The first half is not from here: it is the tune KA-III hums
     whenever a door has been left open. The radio plays it as if it
     had always been on. The second half belongs to this canteen. */
  const BPM = 92, BEATS = 96;
  const TUNE_A = [
    [0,69,2],[2,72,1], [3,74,1.5],[4.5,72,.5],[5,69,1], [6,67,2],[8,69,1], [9,65,3],
    [12,69,2],[14,72,1], [15,77,1.5],[16.5,76,.5],[17,72,1], [18,74,2],[20,72,1], [21,69,3],
    [24,70,2],[26,74,1], [27,72,1.5],[28.5,70,.5],[29,69,1], [30,67,2],[32,70,1], [33,69,3],
    [36,65,1],[37,67,1],[38,69,1], [39,72,2],[41,69,1], [42,67,2],[44,64,1], [45,65,3],
  ];
  const TUNE_B = [
    [48,72,1.5],[49.5,69,.5],[50,72,1], [51,77,2],[53,76,1], [54,74,1.5],[55.5,70,.5],[56,74,1], [57,76,2],[59,74,1],
    [60,72,1.5],[61.5,69,.5],[62,65,1], [63,69,2],[65,65,1], [66,67,1],[67,70,1],[68,74,1], [69,72,3],
    [72,72,1.5],[73.5,69,.5],[74,72,1], [75,75,2],[77,72,1], [78,74,1],[79,77,1],[80,74,1], [81,73,2],[83,70,1],
    [84,69,1],[85,72,1],[86,77,1], [87,76,1.5],[88.5,74,.5],[89,72,1], [90,69,2],[92,65,1], [93,64,2],[95,67,1],
  ];
  /* One bar each: bass note and the three notes above it. */
  const HARMONY = [
    [38,62,65,69],[41,60,65,69],[36,60,64,67],[41,57,60,65], [38,62,65,69],[41,60,65,69],[34,58,62,65],[33,57,61,64],
    [34,58,62,65],[41,60,65,69],[36,58,60,64],[38,57,62,65], [34,58,62,65],[41,60,65,69],[36,58,60,64],[41,57,60,65],
    [41,57,60,65],[45,60,65,69],[46,58,62,65],[48,58,64,67], [41,57,60,65],[38,57,62,65],[43,58,62,65],[36,58,60,64],
    [41,57,60,65],[45,57,60,63],[46,58,62,65],[46,58,61,65], [48,57,60,65],[36,58,60,64],[41,57,60,65],[45,57,61,64],
  ];
  const SCORE = (() => {
    const out = [];
    TUNE_A.forEach(([t, m, d]) => out.push([t, 'vibe', m, d, 0.27]));
    TUNE_B.forEach(([t, m, d]) => out.push([t, 'hum', m, d, 0.10]));
    HARMONY.forEach(([root, ...tri], bar) => {
      const t = bar * 3;
      out.push([t, 'bass', root, 2.6, 0.26]);
      // A hand on the second and third beat, the third a touch late.
      tri.forEach(m => { out.push([t + 1, 'keys', m, 0.7, 0.055]); out.push([t + 2.04, 'keys', m, 0.6, 0.045]); });
      out.push([t + 1, 'brush', 0, 0.16, 0.022], [t + 2.04, 'brush', 0, 0.12, 0.018]);
    });
    return out.sort((a, b) => a[0] - b[0]);
  })();
  const SPB = 60 / BPM, LOOP = BEATS * SPB;
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);

  let hiss = null;
  function noiseBuffer(c) {
    if (hiss && hiss.sampleRate === c.sampleRate) return hiss;
    hiss = c.createBuffer(1, c.sampleRate, c.sampleRate);
    const d = hiss.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return hiss;
  }

  /* One note. Every envelope starts and ends at (almost) nothing, so
     that no note ever clicks. */
  function note(c, out, voice, m, t, len, vol) {
    const g = c.createGain(), e = g.gain;
    g.connect(out);
    e.setValueAtTime(0.0001, t);
    const osc = (type, f, amount, end) => {
      const o = c.createOscillator(), a = c.createGain();
      o.type = type; o.frequency.value = f; a.gain.value = amount;
      o.connect(a).connect(g); o.start(t); o.stop(t + end + 0.05);
    };
    const f = hz(m);
    if (voice === 'vibe') {
      e.linearRampToValueAtTime(vol, t + 0.008);
      e.exponentialRampToValueAtTime(0.0001, t + 1.9);
      osc('sine', f, 1, 1.9); osc('sine', f * 4, 0.10, 0.5);
    } else if (voice === 'hum') {
      const end = len * SPB + 0.12;
      e.linearRampToValueAtTime(vol, t + 0.07);
      e.setValueAtTime(vol, t + Math.max(0.08, end * 0.65));
      e.exponentialRampToValueAtTime(0.0001, t + end);
      osc('sine', f, 1, end); osc('triangle', f, 0.35, end);
    } else if (voice === 'bass') {
      const end = len * SPB;
      e.linearRampToValueAtTime(vol, t + 0.03);
      e.exponentialRampToValueAtTime(0.0001, t + end);
      osc('sine', f, 1, end); osc('triangle', f, 0.28, end);
    } else if (voice === 'keys') {
      const end = len * SPB + 0.1;
      e.linearRampToValueAtTime(vol, t + 0.012);
      e.exponentialRampToValueAtTime(0.0001, t + end);
      osc('triangle', f, 1, end); osc('sine', f * 2, 0.3, end);
    } else {
      const s = c.createBufferSource(), p = c.createBiquadFilter();
      s.buffer = noiseBuffer(c); p.type = 'highpass'; p.frequency.value = 5200;
      e.linearRampToValueAtTime(vol, t + 0.02);
      e.exponentialRampToValueAtTime(0.0001, t + len);
      s.connect(p).connect(g); s.start(t, Math.random() * 0.6); s.stop(t + len + 0.05);
    }
  }

  /* A small loudspeaker in a wooden case: no real bass, no real treble,
     and a little bump where the voice sits. Returns the way in. */
  function smallSpeaker(c, out) {
    const hp = c.createBiquadFilter(), bump = c.createBiquadFilter(), lp = c.createBiquadFilter();
    hp.type = 'highpass'; hp.frequency.value = 95;
    bump.type = 'peaking'; bump.frequency.value = 1300; bump.gain.value = 3; bump.Q.value = 0.8;
    lp.type = 'lowpass'; lp.frequency.value = 5200;
    hp.connect(bump).connect(lp).connect(out);
    return hp;
  }

  /* Everything that starts between two moments of the loop. Used live
     with a short look-ahead, and by the test script to render the whole
     loop into a file and look at it. */
  function schedule(c, out, zero, from, to) {
    SCORE.forEach(([beat, voice, m, len, vol]) => {
      const at = beat * SPB;
      if (at >= from && at < to) note(c, out, voice, m, zero + at, len, vol);
    });
  }

  /* ═══ THE PLAYER ════════════════════════════════════════════════ */
  let audioEl = null, node = null, filter = null, gain = null;
  let synth = null;              // { into, zero, done, timer } while the oscillators play
  let source = 'file';           // 'file' until it turns out that there is none
  let started = false, wanted = false, ducked = false, hushed = false, enabled = true;
  let muffled = true;

  function ctx() { return PPAudio.ensureCtx(); }

  function build() {
    if (gain) return true;
    const c = ctx();
    if (!c || !audioEl) return false;
    try {
      filter = c.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = muffled ? CUT_MUFFLED : CUT_OPEN;
      filter.Q.value = 0.7;
      gain = c.createGain();
      gain.gain.value = 0;
      filter.connect(gain).connect(c.destination);
      node = c.createMediaElementSource(audioEl);
      node.connect(filter);
      return true;
    } catch (_) { return !!gain; }
  }

  function ramp(param, to, seconds) {
    const c = ctx();
    if (!c || !param) return;
    try {
      const t = c.currentTime;
      param.cancelScheduledValues(t);
      param.setValueAtTime(param.value, t);
      param.linearRampToValueAtTime(to, t + (seconds || 1));
    } catch (_) {}
  }

  function targetVolume() {
    if (PPAudio.isMuted() || hushed || !enabled) return 0;
    return ducked ? VOL_DUCKED : VOL_FULL;
  }
  function applyVolume(seconds) { if (gain) ramp(gain.gain, targetVolume(), seconds || 0.8); }

  function init() {
    audioEl = new Audio();
    audioEl.loop = true;
    audioEl.preload = 'none';       // never hold up the menu
    audioEl.crossOrigin = 'anonymous';
    // No file (or not one this browser can play): the oscillators take over.
    audioEl.addEventListener('error', () => {
      if (source !== 'file') return;
      source = 'synth';
      started = false;
      if (wanted) start();
    });
    audioEl.src = SRC;
  }

  /* Ask for playback. Safe to call repeatedly — the first gesture that
     lets it through is the one that wins. */
  function start() {
    wanted = true;
    if (!audioEl) init();
    if (!build()) return;
    if (started) { applyVolume(1.4); return; }
    if (source === 'synth') { startSynth(); return; }
    const p = audioEl.play();
    if (p && p.catch) {
      p.then(() => { started = true; applyVolume(2.2); })
       .catch(() => { /* blocked, or no file — see the error handler */ });
    } else { started = true; applyVolume(2.2); }
  }

  function startSynth() {
    const c = ctx();
    if (!c || synth || c.state !== 'running') return;      // a later gesture will retry
    synth = { into: smallSpeaker(c, filter), zero: c.currentTime + 0.12, done: 0, timer: 0 };
    const pump = () => {
      const now = c.currentTime - synth.zero;
      // After a pause of the whole page: go on from here, do not catch up.
      if (now > synth.done + 0.05) synth.done = now;
      const until = now + 0.9;
      while (synth.done < until) {
        const lap = Math.floor(synth.done / LOOP), from = synth.done - lap * LOOP;
        const to = Math.min(LOOP, from + (until - synth.done));
        schedule(c, synth.into, synth.zero + lap * LOOP, from, to);
        synth.done += Math.max(0.001, to - from);
      }
    };
    pump();
    synth.timer = setInterval(pump, 300);
    started = true;
    applyVolume(2.2);
  }

  /* Called on user gestures, in case autoplay was refused earlier. */
  function retry() { if (wanted && !started) start(); }

  function setMuffled(on, seconds) {
    muffled = !!on;
    if (filter) ramp(filter.frequency, muffled ? CUT_MUFFLED : CUT_OPEN, seconds || 1.6);
  }

  /* Someone is talking. */
  function duck(on) {
    if (ducked === !!on) return;
    ducked = !!on;
    applyVolume(ducked ? 0.35 : 1.1);
  }

  /* The plug is out. Real silence. */
  function hush(on, seconds) {
    hushed = !!on;
    applyVolume(seconds || (hushed ? 2.4 : 1.6));
  }

  /* The player's own switch: at the radio, and in the menu. */
  function setEnabled(on) { enabled = !!on; applyVolume(0.5); }

  /* The global sound switch owns everything. */
  function applyMute() { applyVolume(0.3); }

  /* What the track is actually doing. The element is created with
     `new Audio()` and never enters the DOM, so this is the only way to
     see it — from the console, or from a test. */
  function status() {
    return {
      source, playing: source === 'synth' ? !!synth : !!(audioEl && !audioEl.paused),
      cutoff:  filter ? Math.round(filter.frequency.value) : null,
      volume:  gain ? +gain.gain.value.toFixed(3) : null,
      target:  targetVolume(),
      muffled, ducked, hushed, enabled, started,
    };
  }

  return { init, start, retry, setMuffled, duck, hush, setEnabled, applyMute, status,
           loop: { SCORE, BPM, BEATS, LOOP, schedule, smallSpeaker } };
})();

if (typeof window !== 'undefined') window.PPMusic = PPMusic;
