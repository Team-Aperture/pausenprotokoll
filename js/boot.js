/**
 * ═══════════════════════════════════════════════════════════════
 * PAUSENPROTOKOLL — BIOS
 * Team_Aperture
 *
 * KA-II's BIOS roll, re-pointed at a subsystem nobody documented.
 * It renders into whatever container it is handed, because it plays
 * in two places: on the little terminal screen while the camera is
 * still crossing the cafeteria, and full size once you have arrived.
 *
 * The first fifteen seconds have one job — make it obvious that the
 * thing on that desk is the same facility. Same cadence, same
 * terminal green, same flat refusal to find any of this odd, right
 * up until it says the word PAUSE.
 * ═══════════════════════════════════════════════════════════════
 */

const PPBoot = (() => {
  'use strict';

  const SEEN_KEY = 'pp_session_boot_seen';
  let timers = [];

  function reduced() {
    try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; }
    catch (_) { return false; }
  }

  /* Timed for the flight, not for a full screen. The roll plays on the
     little terminal while the camera crosses the room, and the real
     monitor takes over about two seconds in — so everything that matters
     has to have landed by then. The old, longer roll was mostly still
     printing when the handover hid it, punchline included. */
  const LINES = [
    { text: 'KA-II BIOS v2.4.7 // TEAM_APERTURE',          cls: 'dim',     delay: 0 },
    { text: '> Sektor 7C / Kantine: VERBUNDEN',             cls: 'success', delay: 200 },
    { text: '> Vorgang 4471: PAUSE VORGESEHEN',             cls: '',        delay: 400 },
    { text: '> Pausenantrag: NICHT EINGEREICHT',            cls: 'error',   delay: 620 },
    { text: 'VERFAHREN ERKANNT:',                           cls: 'warn',    delay: 850 },
    { text: 'ERHOLUNG',                                     cls: 'big',     delay: 1100 },
    { text: 'GENEHMIGUNGSPFLICHTIG.',                       cls: 'warn',    delay: 1500 },
    { text: 'Lade Vordruck 7C/P-1 …',                       cls: 'success', delay: 1800 },
  ];
  /* The longest line, in characters. The camera uses it to size the type
     so that this line still fits the part of the screen left in frame. */
  const LONGEST = LINES.reduce((n, l) => Math.max(n, l.text.length), 0);

  function seenThisSession() {
    try { return sessionStorage.getItem(SEEN_KEY) === '1'; } catch (_) { return false; }
  }
  function markSeen() {
    try { sessionStorage.setItem(SEEN_KEY, '1'); } catch (_) {}
  }

  /**
   * run(container, opts)
   *   opts.onDone  — called when the last line has landed.
   *
   * The container is the part of the screen that will still be in frame
   * when the camera arrives. Lines that no longer fit are dropped from
   * the top, so the newest line is always the one you can read.
   */
  function run(container, opts) {
    opts = opts || {};
    stop();
    container.innerHTML = '';

    // The full roll is part of the game's personality, but only the
    // first time per browser session. Coming back gets a short resume.
    const short = seenThisSession() || reduced();
    markSeen();

    const lines = short
      ? [ { text: 'PAUSENPROTOKOLL // SITZUNG WIRD FORTGESETZT', cls: 'dim', delay: 0 },
          { text: '> Nebensystem bereit.', cls: 'success', delay: 260 } ]
      : LINES;

    lines.forEach(l => {
      timers.push(setTimeout(() => {
        const d = document.createElement('div');
        d.className = `boot-line ${l.cls}`;
        d.textContent = l.text;
        container.appendChild(d);
        requestAnimationFrame(() => d.classList.add('visible'));
        // A small screen can only hold so much; keep the roll scrolling.
        // Layout height, not what is on screen: the camera's transform
        // does not change either number.
        while (container.children.length > 1
               && container.scrollHeight > container.clientHeight + 1) {
          container.removeChild(container.firstChild);
        }
        try {
          if (l.cls === 'big') PPAudio.klonk();   // the facility physically notices
          else PPAudio.tick();
        } catch (_) {}
      }, reduced() ? Math.min(l.delay, 300) : l.delay));
    });

    if (opts.onDone) {
      const last = lines[lines.length - 1];
      timers.push(setTimeout(opts.onDone, reduced() ? 400 : last.delay + 1100));
    }
    return lines.length;
  }

  function stop() {
    timers.forEach(clearTimeout);
    timers = [];
  }

  return { run, stop, LINES, LONGEST };
})();

if (typeof window !== 'undefined') window.PPBoot = PPBoot;
