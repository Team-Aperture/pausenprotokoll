/**
 * ═══════════════════════════════════════════════════════════════
 * PAUSENPROTOKOLL — HINTS
 * Team_Aperture
 *
 * One three-step ladder per puzzle, KA-II style:
 *   1. an observation — where to look;
 *   2. a relationship or method — how the pieces connect;
 *   3. direct help with one specific deduction.
 * Voiced by R-3MI and V-TGM in character. Hints never lie, never cost
 * anything, and once revealed they stay readable in this panel for as
 * long as the puzzle is open — nothing important is only said once.
 *
 * Outside a puzzle, [ HINWEIS ] answers "what now?" with the current
 * objective and where it leads, which is never a solution either.
 *
 * Asking makes a sound: six short tones, and six lamps beside the title
 * that light up with them (js/signal.js). It always has.
 * ═══════════════════════════════════════════════════════════════
 */

const PPHints = (() => {
  'use strict';

  const LADDERS = {
    antrag: {
      title: 'PAUSENANTRAG',
      steps: [
        { speaker: 'V-TGM', text: 'Every field names its source. The noticeboard, the room directory by the door, the label on the coffee machine, the pot of that plant. Read them first.',
          sub: 'Jedes Feld nennt seine Quelle: das Schwarze Brett, das Raumverzeichnis an der Tür, den Aufkleber an der Kaffeemaschine, den Blumentopf. Erst lesen.' },
        { speaker: 'R-3MI', text: '„Wo sich zwei Felder kreuzen, teilen sie sich einen Buchstaben. Wenn ein Wort nicht in seine Kreuzung passt, ist eins von beiden falsch. Fang mit dem Feld an, bei dem du dir sicher bist.“' },
        { speaker: 'V-TGM', text: 'Fifteen minutes counts as ‘fifteen or more’: that is a RUHEPAUSE. The room directory says which room is for those. And the round one with the test tube — that is me. Coffee.',
          sub: 'Fünfzehn Minuten zählen als „15 oder mehr“: das ist eine RUHEPAUSE. Welcher Raum dafür da ist, steht im Raumverzeichnis. Und die Kugelförmige mit dem Röhrchen — das bin ich. Kaffee.' },
      ],
    },
    kaffee: {
      title: 'KOFFEINKALIBRIERUNG',
      steps: [
        { speaker: 'V-TGM', text: 'My cup has a fill line in millilitres. The manual in the maintenance cabinet says what one KE is. Divide.',
          sub: 'Meine Tasse hat einen Füllstrich in Millilitern. Das Handbuch im Wartungsschrank sagt, was eine KE ist. Teilen.' },
        { speaker: 'R-3MI', text: '„Die Kammern haben keine Striche. Aber wenn du die große in die kleine umfüllst, bleibt in der großen genau der Unterschied übrig. Und Unterschiede kann man wiederholen.“' },
        { speaker: 'V-TGM', text: 'Six units. Get exactly one unit into chamber A first — nine minus four minus four. Then fill B and top A up from it: nine minus three is six.',
          sub: 'Sechs KE. Bring zuerst genau eine KE in Kammer A — neun minus vier minus vier. Dann B füllen und A daraus auffüllen: neun minus drei ist sechs.' },
      ],
    },
    dienstplan: {
      title: 'DIENSTPLAN',
      steps: [
        { speaker: 'R-3MI', text: '„Zwei Stühle. Wenn V-TGM und ich gleichzeitig Pause machen, sitzt sonst niemand. Wo passen dann die anderen hin?“' },
        { speaker: 'V-TGM', text: 'The two forty-five minute breaks are the hard part. They do not have to be apart — they only have to leave Leitstand and Wartung covered.',
          sub: 'Die beiden 45-Minuten-Pausen sind das Schwierige. Sie müssen nicht getrennt liegen — sie müssen nur Leitstand und Wartung besetzt lassen.' },
        { speaker: 'V-TGM', text: 'W-09 and W-13 can both start at 12:00 — I am on the Leitstand and R-3MI does Wartung meanwhile. Then the two of us at 12:45. W-04 comes last.',
          sub: 'W-09 und W-13 können beide um 12:00 anfangen — ich halte den Leitstand, R-3MI die Wartung. Danach wir zwei um 12:45. W-04 zuletzt.' },
      ],
    },
    anzeige: {
      title: 'RUHEANZEIGE',
      steps: [
        { speaker: 'V-TGM', text: 'Start where the numbers almost fill the line. A seven in a row of nine leaves very little freedom.',
          sub: 'Fang dort an, wo die Zahlen die Reihe fast füllen. Eine 7 in einer Reihe von 9 lässt kaum Spielraum.' },
        { speaker: 'R-3MI', text: '„Egal wo die 7 anfängt — die mittleren fünf Lampen sind immer dabei. Und eine Zeile mit 0 bleibt ganz dunkel. Jede sichere Lampe verrät etwas über ihre Spalte.“' },
        { speaker: 'V-TGM', text: 'Row five is the rim of the cup: seven lamps from the left edge. Row four is completely dark — the steam starts above it. Work down the columns from there.',
          sub: 'Zeile fünf ist der Tassenrand: sieben Lampen ab dem linken Rand. Zeile vier ist komplett dunkel — der Dampf beginnt darüber. Von dort aus die Spalten hinunter.' },
      ],
    },
  };

  let current = null;            // ladder id while the pane is open
  let onReveal = null;
  let hush = () => {};           // calls off a signal that is still sounding

  function revealed(id) { return Math.min(PPState.hints(id), LADDERS[id].steps.length); }

  function lineHTML(s) {
    const face = PPDialogue.faceSVG(s.speaker);
    return `<div class="hint-line">
      <div class="hint-face" aria-hidden="true">${face}</div>
      <div class="hint-body">
        <div class="hint-spk" style="color:var(${s.speaker === 'R-3MI' ? '--accent-r3mi' : '--accent-vtgm-s'})">${s.speaker}</div>
        <div class="hint-text"${s.speaker === 'V-TGM' ? ' lang="en"' : ''}>${PPDialogue.quote(s.speaker, s.text)}</div>
        ${s.sub ? `<div class="hint-sub">${s.sub}</div>` : ''}
      </div>
    </div>`;
  }

  /* Open the ladder for a puzzle, or the "what now?" view if null. */
  function open(id, opts) {
    opts = opts || {};
    onReveal = opts.onReveal || null;
    current = id && LADDERS[id] ? id : null;
    paint();
    PPApp.openModal('hintPane', current ? 'hintMore' : 'hintClose');
    hush();
    hush = PPSignal.play({ pace: 0.42, vol: 0.028, lamps: document.getElementById('hintSignal') });
  }

  function paint() {
    const content = document.getElementById('hintContent');
    const more = document.getElementById('hintMore');
    const forEl = document.getElementById('hintFor');
    if (!current) {
      forEl.textContent = 'Aktueller Stand';
      const goals = PPContent.objectives(PPState.progress().flags);
      content.innerHTML = `<p class="hint-goal">${goals.map(g => `<span>${g}</span>`).join('')}</p>`
        + `<div class="hint-where">${whereNext()}</div>`
        + '<p class="hint-small">Hinweise zu einem Rätsel gibt es im Rätsel selbst — oben über [ HINWEIS ]. Sie sind freiwillig und kosten nichts.</p>';
      more.classList.add('hidden');
      return;
    }
    const L = LADDERS[current];
    const n = revealed(current);
    forEl.textContent = `${L.title} · Hinweis ${n} von ${L.steps.length}`;
    content.innerHTML = n
      ? L.steps.slice(0, n).map(lineHTML).join('')
      : '<p class="hint-small">Noch kein Hinweis angezeigt. Hinweise sind freiwillig, kosten nichts und bleiben hier lesbar.</p>';
    more.classList.toggle('hidden', n >= L.steps.length);
    more.textContent = n ? `[ NÄCHSTER HINWEIS (${n + 1}/${L.steps.length}) ]` : `[ ERSTEN HINWEIS ZEIGEN (1/${L.steps.length}) ]`;
  }

  /* Points at a place in the room, never at an answer. */
  function whereNext() {
    const f = PPState.progress().flags;
    const lines = [];
    if (!f.antrag) {
      lines.push(lineHTML({ speaker: 'R-3MI', text: '„Das Formular ist am Terminal. Die Begriffe dafür stehen in den Unterlagen der Kantine — Schwarzes Brett, Tür, Kaffeemaschine, Blumentopf.“' }));
    } else if (!f.kaffee && !f.cup) {
      lines.push(lineHTML({ speaker: 'V-TGM', text: 'The machine needs my cup. It is in the cupboard under the counter. Handle with care.', sub: 'Die Maschine braucht meine Tasse. Sie steht im Geschirrschrank unter der Theke. Vorsichtig.' }));
    } else if (!f.kaffee || !f.dienstplan) {
      if (!f.kaffee) lines.push(lineHTML({ speaker: 'V-TGM', text: 'The coffee machine is unlocked. Its manual is in the maintenance cabinet.', sub: 'Die Kaffeemaschine ist entsperrt. Ihr Handbuch liegt im Wartungsschrank.' }));
      if (!f.dienstplan) lines.push(lineHTML({ speaker: 'R-3MI', text: '„Die Dienstplantafel hängt an der Wand rechts vom Terminal.“' }));
    } else if (!f.anzeige) {
      lines.push(lineHTML({ speaker: 'R-3MI', text: '„Die Anzeige neben der Tür rauscht immer noch. Die Reparaturanleitung ist im Wartungsschrank.“' }));
    } else if (!f.fertig) {
      lines.push(lineHTML({ speaker: 'V-TGM', text: 'Everything is approved. The terminal has one button left.', sub: 'Alles genehmigt. Das Terminal hat noch einen Knopf übrig.' }));
    } else {
      lines.push(lineHTML({ speaker: 'V-TGM', text: 'Nothing left to do. That was the point.', sub: 'Nichts mehr zu tun. Darum ging es.' }));
    }
    return lines.join('');
  }

  function more() {
    if (!current) return;
    const L = LADDERS[current];
    const n = revealed(current);
    if (n >= L.steps.length) return;
    PPState.hints(current, n + 1);
    try { PPAudio.paper(); } catch (_) {}
    paint();
    if (onReveal) onReveal(current, n + 1);
    const btn = document.getElementById('hintMore');
    if (btn.classList.contains('hidden')) document.getElementById('hintClose').focus({ preventScroll: true });
    const last = document.querySelector('#hintContent .hint-line:last-child');
    if (last) last.scrollIntoView({ block: 'nearest' });
  }

  function init() {
    document.getElementById('hintSignal').innerHTML = PPSignal.lampsHTML();
    document.getElementById('hintMore').addEventListener('click', more);
    document.getElementById('hintClose').addEventListener('click', () => PPApp.closeModal());
  }

  return { init, open, LADDERS };
})();

if (typeof window !== 'undefined') window.PPHints = PPHints;
