/**
 * ═══════════════════════════════════════════════════════════════
 * PAUSENPROTOKOLL — MONTHS LATER
 * Team_Aperture
 *
 * After the credits, the way KA-II does it: the same canteen, months on.
 * The lights are off, nobody is there, the radio has not been plugged in
 * since the break — and then it goes on.
 *
 * The scene shows three things and says nothing about any of them:
 *   - the radio has the rhythm of the [ HINWEIS ] button (js/signal.js);
 *   - its needle is on the line to the left of the 1;
 *   - the counter over the door reads ANWESEND 1 in an empty room.
 * They are where KA-III begins. Who is calling, and who is being counted,
 * is that game's business: do not add a line here that answers it.
 *
 * Played once on the way out of the ending, and again whenever the
 * ending is watched from the menu. It can be skipped at any moment.
 * ═══════════════════════════════════════════════════════════════
 */

const PPStinger = (() => {
  'use strict';

  let timers = [], done = null;
  const at = (ms, fn) => timers.push(setTimeout(fn, ms));
  const $ = id => document.getElementById(id);

  function reduced() {
    try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (_) { return false; }
  }

  function row(k, v) {
    const d = document.createElement('div');
    d.className = 'st-row';
    d.innerHTML = '<span class="st-k"></span><span class="st-v"></span>';
    d.querySelector('.st-k').textContent = k;
    if (v instanceof Node) d.querySelector('.st-v').appendChild(v); else d.querySelector('.st-v').textContent = v;
    $('stRows').appendChild(d);
    requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('on')));
    if (typeof v === 'string') { try { PPApp.announce(`${k}: ${v}`); } catch (_) {} }
    return d;
  }

  function run(onDone) {
    stop();
    done = onDone || (() => {});
    const calm = reduced(), body = document.body.classList;
    const view = $('stinger');
    $('stRows').innerHTML = '';
    $('stFinal').textContent = '';
    $('stFinal').classList.remove('on');
    $('stExit').classList.add('hidden');
    view.classList.add('zu');
    view.classList.remove('hidden');
    PPDialogue.silence();
    PPRoom.showHud(false);
    try { PPMusic.hush(true, 0.8); PPAudio.hum.stop(); } catch (_) {}
    body.add('nacht', 'radio-out');
    $('cafAnwesend').textContent = '1';
    PPCafeteria.scene($('cafRadio'));
    PPApp.offerSkip(finish);

    // The room, in the dark.
    at(700,  () => view.classList.remove('zu'));
    at(1500, () => row('KANTINE 7C', 'MONATE SPÄTER'));
    at(3100, () => row('BELEUCHTUNG', 'AUS'));
    at(4700, () => row('RADIO', 'NICHT EINGESTECKT'));

    // It goes on by itself.
    at(6900, () => {
      body.add('kanal0');
      try { PPAudio.radioOn(); PPAudio.air(PPSignal.SECONDS); } catch (_) {}
    });
    at(7600, () => {
      const lamps = document.createElement('span');
      lamps.innerHTML = PPSignal.lampsHTML();
      row('EMPFANG', lamps);
      PPApp.announce('Das Radio geht an. Sechs kurze Töne: zwei, Pause, drei, Pause, einer.');
      const glow = document.querySelector('.radio-schein');
      PPSignal.play({ pace: 1, vol: 0.045, lamps, onPulse: () => {
        if (calm || !glow.animate) return;
        glow.animate([{ opacity: 1 }, { opacity: 0.62 }], { duration: 420, easing: 'ease-out' });
      } });
    });
    at(12400, () => row('SENDER', 'KANAL 0'));
    at(15400, () => { body.remove('kanal0'); try { PPAudio.click(); } catch (_) {} });

    // And over the door.
    at(16300, () => { $('stRows').innerHTML = ''; PPCafeteria.look(document.querySelector('.caf-zaehler'), !calm, 5200); });
    at(calm ? 17600 : 21900, () => row('ANWESEND LAUT ZÄHLER', '1'));
    at(calm ? 20800 : 25100, () => { view.classList.add('zu'); $('stRows').innerHTML = ''; });
    at(calm ? 22200 : 26900, () => {
      const f = $('stFinal');
      f.textContent = 'WIRD FORTGESETZT.';
      f.classList.add('on');
      PPApp.announce('Wird fortgesetzt.');
      PPApp.offerSkip(null);
    });
    at(calm ? 23000 : 28500, () => {
      const b = $('stExit');
      b.classList.remove('hidden');
      b.onclick = finish;
      try { b.focus({ preventScroll: true }); } catch (_) {}
    });
  }

  /* Lights back to normal, whoever asked. The room itself is repainted by
     whatever comes next. */
  function stop() {
    timers.forEach(clearTimeout); timers = [];
    PPSignal.stop();
    document.body.classList.remove('nacht', 'kanal0');
    $('cafAnwesend').textContent = '3';
    $('stinger').classList.add('hidden');
    $('stRows').innerHTML = '';
    PPApp.offerSkip(null);
    done = null;
  }
  function finish() { const go = done; stop(); if (go) go(); }

  return { run, finish, stop, running: () => !!done };
})();

if (typeof window !== 'undefined') window.PPStinger = PPStinger;
