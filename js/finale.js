/**
 * ═══════════════════════════════════════════════════════════════
 * PAUSENPROTOKOLL — ENDLICH RUHE
 * Team_Aperture
 *
 * The last ten seconds, kept from the original game because they were
 * always the best part — and because they finally mean something. The
 * player has just filled in a form, calibrated a coffee machine,
 * scheduled five units and rebuilt a display. Now: nothing.
 *
 * The two of them sit down at Tisch 2 with tea and coffee, the room
 * dims, and the facility spends ten seconds trying to make the player
 * press one button that does nothing. A press is not a penalty: it
 * restarts the ten seconds, and only the ten seconds. Nothing solved
 * is ever undone here.
 *
 * It is really silent, too: the radio is the last thing in the room that
 * still wants something, and R-3MI pulls its plug. Every change is written
 * on screen and announced.
 * ═══════════════════════════════════════════════════════════════
 */

const PPFinale = (() => {
  'use strict';

  const SECONDS = 10;
  let cancel = null;

  function now() { return performance.now(); }

  /* opts: { onDone(resets), again: a recalibration of a break already
             taken, radio: 'on' | 'off' while its plug is still in the
             wall, onUnplug } */
  function run(opts) {
    const onDone = opts.onDone;
    let resets = 0, over = false, raf = null, timers = [];
    const lt = (ms, fn) => timers.push(setTimeout(fn, ms));
    const clearLocal = () => { timers.forEach(clearTimeout); timers = []; };

    const stage = document.getElementById('finale');
    const clock = document.getElementById('finalClock');
    const slot  = document.getElementById('finalSlot');
    const note  = document.getElementById('finalResetNote');
    const ring  = document.getElementById('finalRing');

    cancel = () => {
      over = true; clearLocal();
      if (raf) cancelAnimationFrame(raf);
      stage.classList.add('hidden');
      slot.innerHTML = ''; note.textContent = '';
      document.body.classList.remove('finale-on');
    };

    const paint = sec => { clock.textContent = `00:${String(Math.max(0, sec)).padStart(2, '0')}`; };
    paint(SECONDS);

    // The room settles; the two of them sit down with their drinks.
    document.body.classList.add('finale-on');
    try { PPAudio.hum.silence(); } catch (_) {}

    const remarks = [
      [{ speaker: 'R-3MI', text: '„Ich hasse das.“' }, { speaker: 'V-TGM', text: 'Shh.', sub: 'Psst.' }],
      [{ speaker: 'R-3MI', text: '„Mein Tee wird kalt, während wir hier nichts tun.“' }, { speaker: 'V-TGM', text: 'That is what tea is for.', sub: 'Dafür ist Tee da.' }],
      [{ speaker: 'V-TGM', text: 'Just. Sit.', sub: 'Einfach. Sitzen.' }],
      [{ speaker: 'R-3MI', text: '„Wer hat diesen Knopf da hingemacht?!“' }, { speaker: 'V-TGM', text: 'The facility. On purpose.', sub: 'Die Anlage. Absichtlich.' }],
    ];

    function attempt() {
      clearLocal();
      slot.innerHTML = '';
      paint(SECONDS);
      const start = now();
      let last = SECONDS;

      // The button. One element, one fixed size, appearing once.
      const bait = document.createElement('button');
      bait.type = 'button';
      bait.className = 'final-bait hidden';
      bait.textContent = '[ FORTFAHREN ]';
      bait.setAttribute('aria-label', 'Fortfahren. Diese Schaltfläche muss nicht gedrückt werden.');
      bait.addEventListener('click', onPress);

      lt(1500, () => { note.textContent = ''; });      // long enough to be read
      lt(3000, () => { slot.appendChild(bait); bait.classList.remove('hidden'); });
      lt(5000, () => { bait.textContent = resets ? '[ KAFFEE NACHFÜLLEN ]' : '[ WIRKLICH NICHT DRÜCKEN ]'; });
      lt(7000, () => { bait.classList.add('urgent'); });
      lt(7600, () => { PPDialogue.say(remarks[Math.min(resets, remarks.length - 1)], { auto: true, pace: 0.7 }); });

      const loop = () => {
        if (over) return;
        const left = Math.max(0, SECONDS - (now() - start) / 1000);
        const sec = Math.ceil(left);
        if (sec !== last) {
          last = sec; paint(sec);
          if (sec <= 3 && sec > 0) { try { PPAudio.tick(); } catch (_) {} }
        }
        ring.style.transform = `scaleX(${left / SECONDS})`;
        if (left <= 0) { succeed(); return; }
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    }

    function onPress() {
      if (over) return;
      resets++;
      if (raf) cancelAnimationFrame(raf);
      clearLocal();
      PPDialogue.silence();
      try { PPAudio.wrong(); } catch (_) {}
      clock.classList.add('resetting');
      note.textContent = 'AKTIVITÄT ERKANNT. NUR DIE ZEHN SEKUNDEN BEGINNEN VON VORN.';
      PPApp.announce('Aktivität erkannt. Die zehn Sekunden beginnen von vorn. Alles andere bleibt erledigt.');
      slot.innerHTML = '';
      lt(1600, () => { clock.classList.remove('resetting'); attempt(); });
    }

    function succeed() {
      if (over) return;
      over = true;
      clearLocal();
      if (raf) cancelAnimationFrame(raf);
      slot.innerHTML = '';
      paint(0);
      PPApp.announce('Erholung verifiziert.');
      lt(1200, () => { note.textContent = '…'; });
      lt(2600, () => {
        note.textContent = '';
        try { PPAudio.good(); } catch (_) {}
        PPDialogue.say([{ speaker: 'SYSTEM', text: 'ERHOLUNG VERIFIZIERT.' }], { auto: true });
      });
      lt(5600, () => {
        stage.classList.add('hidden');
        document.body.classList.remove('finale-on');
        cancel = null;
        onDone(resets);
      });
    }

    // The scene first: they are sitting, the facility says its piece.
    const scene = opts.again
      ? [
          { speaker: 'SYSTEM', text: 'NACHKALIBRIERUNG. DIE BEREITS GENOMMENE PAUSE BLEIBT GÜLTIG.' },
          { speaker: 'R-3MI',  text: '„Noch einmal nichts tun? Das kann ich. Glaube ich.“' },
          { speaker: 'V-TGM',  text: 'I have not moved since last time.', sub: 'Ich habe mich seit dem letzten Mal nicht bewegt.' },
        ]
      : [
          { speaker: 'SYSTEM', text: 'PAUSENFREIGABE ERTEILT. ROUTINEANFRAGEN WERDEN ZURÜCKGEHALTEN.' },
          { speaker: 'R-3MI',  text: '„Wir sitzen. Mit Getränken. Und niemand will etwas.“' },
          ...(opts.radio ? [
            opts.radio === 'on' ? { speaker: 'V-TGM', text: 'The radio wants something.', sub: 'Das Radio will etwas.' }
                                : { speaker: 'V-TGM', text: 'The radio is still plugged in.', sub: 'Das Radio steckt noch in der Wand.' },
            { speaker: 'R-3MI', text: '„Moment.“', cue: () => lt(500, unplug) },
          ] : []),
          { speaker: 'V-TGM',  text: 'Mm. Perfect coffee.', sub: 'Mm. Perfekter Kaffee.' },
          { speaker: 'SYSTEM', text: 'ABSCHLUSSKALIBRIERUNG. AUFGABE: NICHTS TUN.' },
        ];
    function unplug() { if (opts.onUnplug) opts.onUnplug(); }
    PPDialogue.say(scene, { auto: true, pace: 0.8, onDone: () => {
      if (over) return;
      unplug();                    // whoever tapped through the scene gets the same silence
      stage.classList.remove('hidden');
      try { stage.focus({ preventScroll: true }); } catch (_) {}
      lt(900, attempt);
    } });
  }

  function abort() { if (cancel) { cancel(); cancel = null; } }
  function running() { return !!cancel; }

  return { run, abort, running, SECONDS };
})();

if (typeof window !== 'undefined') window.PPFinale = PPFinale;
