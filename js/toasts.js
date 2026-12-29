/**
 * ═══════════════════════════════════════════════════════════════
 * PAUSENPROTOKOLL — AWARD CARDS
 * Team_Aperture
 *
 * KA-II's rule for these: a card is something to be noticed, so it waits
 * until it can be. One at a time, never over a conversation, a panel or
 * the ending; whatever comes in meanwhile queues up. The cards lie over
 * the room, the terminal and every close-up — an award earned at the
 * coffee machine shows up at the coffee machine.
 *
 * Nothing here can be clicked, and nothing here moves anything that can.
 * ═══════════════════════════════════════════════════════════════
 */

const PPToasts = (() => {
  'use strict';

  const LIFE = 4600;
  const queue = [];
  let showing = false, timer = null;

  function busy() {
    try { if (PPDialogue.isBusy()) return true; } catch (_) {}
    return !!document.querySelector('.overlay-panel:not(.hidden), #finale:not(.hidden), #results:not(.hidden), #ending:not(.hidden)');
  }

  function push(a) { queue.push(a); if (!timer) timer = setInterval(step, 300); }

  /* Under whatever has its buttons along the top of the window right now:
     the room's two rows on a phone, the head of a close-up, the bar of the
     monitor. A card that cannot be touched must not lie on things that can
     be: for four seconds nobody could see what they were pressing. */
  const HEADS = '#roomHud:not(.hidden) .hud-goal, #roomHud:not(.hidden) .hud-btns, #closeup:not(.hidden) .closeup-head, '
              + '#inspect:not(.hidden) .sheet-head, body.at-terminal .sys-bar';
  function place(box) {
    try {
      box.style.top = '';
      const me = box.getBoundingClientRect();
      let top = me.top;
      document.querySelectorAll(HEADS).forEach(n => {
        const r = n.getBoundingClientRect();
        if (r.width && r.right > me.left && r.left < me.right) top = Math.max(top, r.bottom + 8);
      });
      box.style.top = Math.round(top) + 'px';
    } catch (_) {}
  }

  function step() {
    if (showing) return;
    if (!queue.length) { clearInterval(timer); timer = null; return; }
    if (busy()) return;
    const a = queue.shift();
    const box = document.getElementById('awardToasts');
    const card = document.createElement('div');
    card.className = 'award-toast';
    ['ERFOLG', a.name, a.desc].forEach((t, i) => {
      const d = document.createElement('div');
      d.className = ['at-label', 'at-name', 'at-desc'][i];
      d.textContent = t;
      card.appendChild(d);
    });
    place(box);
    box.appendChild(card);
    showing = true;
    try { PPAudio.award(); } catch (_) {}
    try { PPApp.announce(`Erfolg freigeschaltet: ${a.name}. ${a.desc}`); } catch (_) {}
    requestAnimationFrame(() => requestAnimationFrame(() => card.classList.add('on')));
    setTimeout(() => {
      card.classList.remove('on');
      setTimeout(() => { card.remove(); showing = false; }, 420);
    }, LIFE);
  }

  /* A new protocol does not inherit the last one's unread cards. */
  function clear() { queue.length = 0; }

  return { push, clear, waiting: () => queue.length + (showing ? 1 : 0) };
})();

if (typeof window !== 'undefined') window.PPToasts = PPToasts;
