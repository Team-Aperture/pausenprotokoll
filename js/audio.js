/**
 * ═══════════════════════════════════════════════════════════════
 * PAUSENPROTOKOLL — AUDIO
 * Team_Aperture
 *
 * Same architecture as KA-II's engine: procedural Web Audio, no
 * files, one global mute that is remembered. Nothing here is ever
 * required to solve anything — every distinction the ear can make
 * is also written on the screen.
 *
 * Two additions this subsystem needs:
 *
 *   hum    — a quiet facility drone that can be faded to NOTHING.
 *            A game about a break has to be able to go actually
 *            silent, and it does, for the final calibration.
 *
 *   klonk  — reserved. KLONK means something physical in the
 *            facility moved. A button that only changes the screen
 *            gets a click; a cup that is actually secured gets a
 *            KLONK. Do not spend it on UI.
 * ═══════════════════════════════════════════════════════════════
 */

const PPAudio = (() => {
  'use strict';

  let ctx = null, master = null, muted = false;

  function ensure() {
    if (ctx) return ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.5;
      master.connect(ctx.destination);
    } catch (_) { ctx = null; }
    return ctx;
  }

  /* Not only "suspended": after a phone call, an iPhone calls it
     "interrupted", and it stays silent until somebody asks again. */
  function resume() {
    const c = ensure();
    if (!c || c.state === 'running' || c.state === 'closed') return;
    try { const p = c.resume(); if (p && p.catch) p.catch(() => {}); } catch (_) {}
  }
  /* The page is out of sight: a canteen in somebody's pocket is quiet. */
  function sleep() { try { if (ctx && ctx.state === 'running') ctx.suspend().catch(() => {}); } catch (_) {} }

  /* A context that is not running keeps its clock stopped: everything
     asked for in the meantime would be played in one go afterwards. */
  function live() { if (muted) return null; const c = ensure(); return c && c.state === 'running' ? c : null; }

  function tone(o) {
    const c = live(); if (!c) return;
    const { freq = 440, type = 'sine', dur = 0.08, vol = 0.25, glideTo = null, delay = 0 } = o || {};
    const t0 = c.currentTime + delay;
    const osc = c.createOscillator(), g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (glideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, glideTo), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  /* ── Speech chirps. Same voices as KA-II, so the two units sound
        like themselves. ─────────────────────────────────────────── */
  const VOICE = {
    'R-3MI':  { base: 520, type: 'square',   spread: 70, vol: 0.15 },
    'V-TGM':  { base: 340, type: 'triangle', spread: 90, vol: 0.23 },
    'SYSTEM': { base: 300, type: 'triangle', spread: 0,  vol: 0.13 },
  };
  function blip(speaker) {
    const v = VOICE[speaker] || VOICE['SYSTEM'];
    tone({
      freq: v.base + (Math.random() * 2 - 1) * v.spread,
      type: v.type, dur: 0.045, vol: v.vol,
    });
  }

  /* ── UI ─────────────────────────────────────────────────────── */
  function click() { tone({ freq: 660, type: 'square', dur: 0.025, vol: 0.10 }); }

  /* ── Outcomes ───────────────────────────────────────────────── */
  function good()  { [523, 784].forEach((f, i) => tone({ freq: f, type: 'triangle', dur: 0.16, vol: 0.15, delay: i * 0.09 })); }
  function wrong() { tone({ freq: 200, type: 'sawtooth', dur: 0.2, vol: 0.14, glideTo: 96 }); }
  function award() { [659, 880, 1318].forEach((f, i) => tone({ freq: f, type: 'sine', dur: 0.32, vol: 0.16, delay: i * 0.11 })); }

  /* Something in the facility physically moved. Spend sparingly. */
  function klonk() {
    tone({ freq: 150, type: 'square',   dur: 0.09, vol: 0.22, glideTo: 58 });
    tone({ freq: 78,  type: 'sine',     dur: 0.22, vol: 0.20, glideTo: 44, delay: 0.02 });
    tone({ freq: 1900, type: 'triangle', dur: 0.03, vol: 0.05 });   // the metallic edge of it
  }

  /* A rubber stamp on paper: a dull, short thump with no ring. Kept
     well apart from the KLONK, which stays reserved for things that
     physically change in the room. */
  function stamp() {
    tone({ freq: 118, type: 'sine',     dur: 0.10, vol: 0.20, glideTo: 62 });
    tone({ freq: 340, type: 'triangle', dur: 0.03, vol: 0.05, glideTo: 180 });
  }

  /* A single soft tick. Used by the final calibration, once a second,
     and by nothing else — so silence is audible when it stops. */
  function tick() { tone({ freq: 1180, type: 'sine', dur: 0.022, vol: 0.045 }); }

  /* ── 2.0: the canteen's own sounds ────────────────────────────
     Filtered noise for anything liquid; short tones for paper, keys
     and switches. All quiet, all optional — every one of them has a
     visible counterpart on screen. */
  function noise(o) {
    const c = live(); if (!c) return;
    const { dur = 0.4, vol = 0.08, freq = 900, q = 0.8, sweepTo = null, delay = 0, type = 'bandpass' } = o || {};
    try {
      const len = Math.max(1, Math.floor(c.sampleRate * dur));
      const buf = c.createBuffer(1, len, c.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      const src = c.createBufferSource(); src.buffer = buf;
      const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
      const g = c.createGain();
      const t0 = c.currentTime + delay;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(vol, t0 + Math.min(0.06, dur * 0.2));
      g.gain.setValueAtTime(vol, t0 + dur * 0.7);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, t0 + dur);
      src.connect(f).connect(g).connect(master);
      src.start(t0); src.stop(t0 + dur + 0.02);
    } catch (_) {}
  }
  function pour(len)  { noise({ dur: 0.35 + (len || 0.4), vol: 0.07, freq: 700, sweepTo: 1300, q: 1.2 }); }
  function drain()    { noise({ dur: 0.55, vol: 0.06, freq: 1100, sweepTo: 380, q: 1.0 }); }
  function brew() {
    noise({ dur: 1.5, vol: 0.06, freq: 520, sweepTo: 900, q: 0.7 });
    [0, 0.35, 0.7, 1.05].forEach(d => tone({ freq: 210 + Math.random() * 40, type: 'sine', dur: 0.08, vol: 0.05, delay: 0.2 + d }));
  }
  function kettle() {
    noise({ dur: 1.4, vol: 0.05, freq: 1800, sweepTo: 3600, q: 2.5, type: 'bandpass' });
    tone({ freq: 2100, type: 'sine', dur: 0.12, vol: 0.04, delay: 1.35 });
  }
  function paper()  { noise({ dur: 0.18, vol: 0.05, freq: 3200, q: 0.6, type: 'highpass' }); }
  function key()    { tone({ freq: 1500 + Math.random() * 200, type: 'square', dur: 0.015, vol: 0.04 }); }
  function deny()   { tone({ freq: 240, type: 'square', dur: 0.08, vol: 0.08 }); tone({ freq: 180, type: 'square', dur: 0.10, vol: 0.08, delay: 0.09 }); }
  function cup()    { tone({ freq: 1250, type: 'triangle', dur: 0.06, vol: 0.09 }); tone({ freq: 1650, type: 'sine', dur: 0.09, vol: 0.05, delay: 0.03 }); }
  /* The radio: the plug leaving the wall, the switch that nobody
     touched, and the air between two stations. */
  function unplug() { tone({ freq: 520, type: 'square', dur: 0.02, vol: 0.07 }); tone({ freq: 130, type: 'sine', dur: 0.09, vol: 0.12, glideTo: 70, delay: 0.03 }); }
  function radioOn() {
    tone({ freq: 740, type: 'square', dur: 0.018, vol: 0.06 });
    noise({ dur: 0.7, vol: 0.05, freq: 2600, sweepTo: 5200, q: 0.7, type: 'highpass', delay: 0.05 });
  }
  function air(seconds) {
    noise({ dur: seconds, vol: 0.016, freq: 1900, q: 1.2 });
    tone({ freq: 523, type: 'sine', dur: seconds, vol: 0.012 });
  }
  function slide()  { noise({ dur: 0.09, vol: 0.05, freq: 1400, q: 1.5 }); }
  function lamp(v)  { if (v === 1) tone({ freq: 880, type: 'sine', dur: 0.03, vol: 0.05 }); else if (v === 2) tone({ freq: 520, type: 'sine', dur: 0.025, vol: 0.04 }); else tone({ freq: 400, type: 'sine', dur: 0.02, vol: 0.03 }); }

  /* ═══ FACILITY HUM ══════════════════════════════════════════
     Two slightly detuned low oscillators through a lowpass. Quiet
     enough to forget, obvious the moment it goes away.
     ═══════════════════════════════════════════════════════════ */
  const hum = (() => {
    let nodes = null, gain = null, level = 0;

    function build() {
      const c = ensure(); if (!c || nodes) return;
      try {
        gain = c.createGain();
        gain.gain.value = 0;
        const lp = c.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 320;
        const a = c.createOscillator(), b = c.createOscillator();
        a.type = 'sine';     a.frequency.value = 56;
        b.type = 'triangle'; b.frequency.value = 56.7;   // slow beat against a
        a.connect(lp); b.connect(lp);
        lp.connect(gain).connect(master);
        a.start(); b.start();
        nodes = { a, b, lp };
      } catch (_) { nodes = null; }
    }

    function to(target, seconds) {
      level = target;
      if (muted) return;
      build();
      if (!gain || !ctx) return;
      try {
        const t = ctx.currentTime;
        gain.gain.cancelScheduledValues(t);
        gain.gain.setValueAtTime(Math.max(0.0001, gain.gain.value), t);
        gain.gain.linearRampToValueAtTime(target, t + (seconds || 1.2));
      } catch (_) {}
    }

    function start() { to(0.022, 2.4); }
    function stop()  { to(0, 1.6); }
    /* The silence before the final calibration is a deliberate one. */
    function silence() { to(0, 2.6); }
    function _applyMute(m) {
      if (!gain || !ctx) return;
      try {
        const t = ctx.currentTime;
        gain.gain.cancelScheduledValues(t);
        gain.gain.setValueAtTime(gain.gain.value, t);
        gain.gain.linearRampToValueAtTime(m ? 0 : level, t + 0.3);
      } catch (_) {}
    }
    return { start, stop, silence, _applyMute };
  })();

  /* ── Mute ───────────────────────────────────────────────────── */
  function setMuted(m) {
    muted = !!m;
    hum._applyMute(muted);
    // One switch owns everything that makes noise, music included.
    try { PPMusic.applyMute(); } catch (_) {}
  }
  function isMuted() { return muted; }
  function toggleMute() {
    setMuted(!muted);
    if (!muted) { resume(); click(); }
    return muted;
  }

  return {
    ensureCtx: ensure,
    resume, sleep, tone, blip, click,
    good, wrong, award, klonk, stamp, tick,
    pour, drain, brew, kettle, paper, key, deny, cup, slide, lamp, unplug, radioOn, air,
    hum, setMuted, isMuted, toggleMute,
  };
})();

if (typeof window !== 'undefined') window.PPAudio = PPAudio;
