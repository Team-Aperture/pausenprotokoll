/**
 * ═══════════════════════════════════════════════════════════════
 * PAUSENPROTOKOLL — THE SIGNAL
 * Team_Aperture
 *
 * Six short tones: two, a pause, three, a pause, one. It is what the
 * facility sounds like when somebody presses [ HINWEIS ].
 *
 * Nobody in this game remarks on it. The button simply makes this sound,
 * and six little lamps beside it light up in the same rhythm.
 *
 * The rhythm belongs to the series, not to this game, and these times are
 * exact on purpose: do not tidy them up. At pace 1 it is the full
 * six-second call; the button plays it at more than twice the speed so as
 * not to be in the way.
 * ═══════════════════════════════════════════════════════════════
 */

const PPSignal = (() => {
  'use strict';

  const PULSES = [0, 0.5, 1.5, 2, 2.25, 3.5];     // seconds
  const GROUPS = [2, 3, 1];
  const SECONDS = 6;                              // the call on the air, noise included
  const TONE = 1568;                              // Hz

  let timers = [];
  function stop() { timers.forEach(clearTimeout); timers = []; }

  /* Six lamps, grouped the way the tones are. */
  function lampsHTML(cls) {
    return `<span class="sig ${cls || ''}" aria-hidden="true">${GROUPS.map(n =>
      `<span class="sig-g">${'<i></i>'.repeat(n)}</span>`).join('')}</span>`;
  }

  /**
   * play({ pace, vol, lamps, onPulse })
   *   pace     1 = the full six-second call; smaller is faster
   *   vol      0 = only to be seen
   *   lamps    an element holding lampsHTML(): lit in time, and left lit
   *   onPulse  called with 0…5 on every tone
   * Everything the ear gets, the eye gets too. Returns the length in ms.
   */
  function play(o) {
    const { pace = 1, vol = 0.05, lamps = null, onPulse = null } = o || {};
    stop();
    const dots = lamps ? [...lamps.querySelectorAll('i')] : [];
    dots.forEach(d => d.classList.remove('on'));
    PULSES.forEach((at, k) => {
      timers.push(setTimeout(() => {
        if (vol) { try { PPAudio.tone({ freq: TONE, type: 'square', dur: 0.09, vol }); } catch (_) {} }
        if (dots[k]) dots[k].classList.add('on');
        if (onPulse) onPulse(k);
      }, at * pace * 1000));
    });
    return (PULSES[PULSES.length - 1] * pace + 0.4) * 1000;
  }

  return { PULSES, GROUPS, SECONDS, TONE, lampsHTML, play, stop };
})();

if (typeof window !== 'undefined') window.PPSignal = PPSignal;
if (typeof module !== 'undefined') module.exports = PPSignal;
