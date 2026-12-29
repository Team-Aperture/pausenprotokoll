/**
 * ═══════════════════════════════════════════════════════════════
 * PAUSENPROTOKOLL — BESCHEID, ENDING, ZIELDATEN
 * Team_Aperture
 *
 * The facility's verdict on a break, delivered with a stamp.
 *
 * The rank is about the last ten seconds and nothing else. Hints,
 * rejected forms and wrong brews never cost anything here — asking for
 * help is not something this game punishes. What the facility does
 * grade is whether the player could keep their hands off that button,
 * and the bottom grade still carries R-3MI's name.
 *
 * Normal completion ALWAYS releases the Zieldaten. The secret ending
 * (monitor switched off) never does, and does not need to: it is a
 * joke with its own rank, not a shortcut, and the protocol stays open
 * behind it.
 * ═══════════════════════════════════════════════════════════════
 */

const PPResults = (() => {
  'use strict';

  /* ─── RANKS ─────────────────────────────────────────────────── */
  const RANKS = [
    { id: 'S', letter: 'S', name: 'BITTE NICHT STÖREN', color: 'var(--accent-warn)',
      note: 'DAS TESTSUBJEKT HAT DAS TERMINAL AUSGESCHALTET. DIE ANLAGE VERBUCHT DIES ALS ABBRUCH. '
          + 'SIE RÄUMT GLEICHZEITIG EIN, DASS WÄHREND EINER PAUSE NIEMAND ERREICHBAR SEIN MUSS. '
          + 'BEIDE FESTSTELLUNGEN BLEIBEN IM PROTOKOLL STEHEN.' },
    { id: 'A', letter: 'A', name: 'VORSCHRIFTSMÄSSIG ENTSPANNT', color: 'var(--accent-r3mi)',
      note: 'ZEHN SEKUNDEN NICHTSTUN BEIM ERSTEN VERSUCH. DIE ANLAGE HAT NICHTS ZU BEANSTANDEN UND WEISS DAMIT NICHTS ANZUFANGEN.',
      test: r => r.resets === 0 },
    { id: 'B', letter: 'B', name: 'AUSREICHEND ERHOLT', color: 'var(--accent-system)',
      note: 'DER KNOPF WURDE BEMERKT. ER WURDE AUCH GEDRÜCKT. DIE PAUSE GILT DENNOCH ALS GENOMMEN.',
      test: r => r.resets <= 2 },
    { id: 'C', letter: 'C', name: 'PAUSE NICHT GANZ VERSTANDEN', color: 'var(--accent-warn)',
      note: 'ERHEBLICHE AKTIVITÄT WÄHREND EINES AUSDRÜCKLICH TÄTIGKEITSFREIEN ZEITRAUMS.',
      test: r => r.resets <= 4 },
    { id: 'D', letter: 'D', name: 'R-3MI', color: 'var(--accent-r3mi)',
      note: 'DIE ANLAGE HAT FÜR DIESE BEWERTUNGSSTUFE EIGENS EINEN NAMEN VERGEBEN.',
      test: () => true },
  ];
  function rankFor(record) {
    return RANKS.slice(1).find(r => r.test(record)) || RANKS[RANKS.length - 1];
  }

  /* ─── AWARDS ────────────────────────────────────────────────────
     Granted where they happen (story.js). None is needed for anything,
     and all twelve fit into one and the same protocol: whatever the last
     ten seconds did not yield can be made up for in a recalibration.
     `hint` is what a locked entry shows instead of its description. */
  const AWARDS = [
    { id: 'antrag1', name: 'FORMULARFLÜSTERER',              desc: 'PAUSENANTRAG BEIM ERSTEN EINREICHEN GENEHMIGT.' },
    { id: 'kaffee9', name: 'KOFFEINKALIBRIERUNG',            desc: 'KAFFEE IN DER KLEINSTMÖGLICHEN ZAHL VON ARBEITSSCHRITTEN GEBRÜHT.' },
    { id: 'lieblings', name: 'V-TGMS LIEBLINGSPERSON',       desc: 'V-TGMS KAFFEE GEBRÜHT, BEVOR R-3MI SEINEN TEE HATTE.' },
    { id: 'tee',     name: 'TEE STATT DRAMA',                desc: 'R-3MI EINEN TEE GEKOCHT. OHNE ANTRAG.' },
    { id: 'plan1',   name: 'MEISTER DER PAUSENPLANUNG',      desc: 'DIENSTPLAN BEIM ERSTEN EINREICHEN GENEHMIGT.' },
    { id: 'pixel',   name: 'PIXELGENAU',                     desc: 'RUHEANZEIGE REPARIERT, OHNE EINE FALSCHE LAMPE EINZUSCHALTEN.' },
    { id: 'neugier', name: 'AKTENKUNDIG',                    desc: 'JEDEN GEGENSTAND UND JEDES DOKUMENT DER KANTINE UNTERSUCHT. AUCH DAS ARCHIV.' },
    { id: 'fertig',  name: 'ERHOLUNG MUSS MAN SICH VERDIENEN', desc: 'PAUSENPROTOKOLL ABGESCHLOSSEN.' },
    { id: 'selbst',  name: 'SELBSTBEHERRSCHUNG',             desc: 'ABSCHLUSSKALIBRIERUNG OHNE ZURÜCKSETZUNG.' },
    { id: 'ohnehilfe', name: 'ÜBERQUALIFIZIERT FÜR EINE PAUSE', desc: 'PROTOKOLL OHNE EINEN EINZIGEN HINWEIS ABGESCHLOSSEN.' },
    { id: 'drang',   name: 'D-RANG',                         desc: 'DIE PRESTIGETRÄCHTIGE R-3MI-BEWERTUNG.',
      hint: 'IM FINALE ERREICHBAR. MIT WENIG SELBSTBEHERRSCHUNG.' },
    { id: 'aus',     name: 'BITTE NICHT STÖREN',             desc: 'DIE EINZIG WIRKLICH RICHTIGE ANTWORT AUF EINE PAUSE.',
      hint: 'BEDINGUNG NICHT DOKUMENTIERT.' },
  ];

  /* ═══ ZIELDATEN ══════════════════════════════════════════════════
     The reward for finishing: a visible block, tap to copy, and a
     placeholder in the repository that is obviously not a real position.
     May be plain text or a "PP1:" code from werkzeuge/zieldaten.html;
     it is decoded only at the moment it is shown.

     ▼▼▼  ECHTE ZIELDATEN HIER EINTRAGEN  ▼▼▼                          */
  const ZIELDATEN = 'N 00° 00.000 · E 000° 00.000';
  /* ▲▲▲  ECHTE ZIELDATEN HIER EINTRAGEN  ▲▲▲                          */

  let lastRecord = null;
  let onFinished = null;
  let backLabel = '';
  const TO_ROOM = '[ ZURÜCK IN DIE KANTINE ]', TO_MENU = '[ HAUPTMENÜ ]';
  let onSecretBack = null;
  let beats = [];
  const beat = (fn, ms) => beats.push(setTimeout(fn, ms));
  function stopEnding() { beats.forEach(clearTimeout); beats = []; stopCountdown(); }

  function reduced() {
    try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (_) { return false; }
  }

  function fmtTime(ms) {
    const m = Math.max(1, Math.round((ms || 0) / 60000));
    return m === 1 ? '1 MINUTE' : `${m} MINUTEN`;
  }

  /* ─── THE BESCHEID ────────────────────────────────────────────
     opts: { onDone(where), again: resets of a recalibration — then this
             sheet is all there is, and [ WEITER ] leads to the room } */
  function show(record, opts) {
    const again = opts && opts.again != null ? opts.again : null;
    lastRecord = record;
    onFinished = (opts && opts.onDone) || null;
    backLabel = TO_ROOM;
    const rank = rankFor(record);
    const have = PPState.awards().filter(id => AWARDS.some(a => a.id === id));
    const view = document.getElementById('results');
    const card = document.getElementById('resCard');
    view.classList.remove('secret');
    card.innerHTML = `
      <div class="res-col res-col-a">
        <div class="res-head">${again === null ? 'PAUSENPROTOKOLL ABGESCHLOSSEN' : 'NACHKALIBRIERUNG ABGESCHLOSSEN'} · VORGANG&nbsp;4471</div>
        <h2 class="res-title">PAUSENBESCHEID</h2>
        <dl class="res-stats">
          <dt>Dauer der Vorbereitung</dt><dd>${fmtTime(record.playMs)}</dd>
          <dt>Genehmigte Pausendauer</dt><dd>15 MINUTEN</dd>
          <dt>Antrag eingereicht</dt><dd>${record.antragSubmits}×</dd>
          <dt>Arbeitsschritte Kaffeemaschine</dt><dd>${record.kaffeeSteps}</dd>
          <dt>Dienstplan eingereicht</dt><dd>${record.planSubmits}×</dd>
          <dt>Hinweise angefordert</dt><dd>${record.hints}</dd>
          <dt>Entdeckungen</dt><dd>${record.discoveries.found} / ${record.discoveries.total}</dd>
          ${again === null ? '' : `<dt>Zurücksetzungen in diesem Versuch</dt><dd>${again}</dd>`}
          <dt>Zurücksetzungen im ${again === null ? 'Finale' : 'besten Versuch'}</dt><dd>${record.resets}</dd>
        </dl>
      </div>
      <div class="res-col res-col-b">
        <div class="res-rank" style="--rank-color:${rank.color}">
          <div class="res-head">BEWERTUNG</div>
          <div class="res-rank-letter pre-stamp" id="resRankLetter">${rank.letter}</div>
          <div class="res-rank-name">${rank.name}</div>
          <p class="res-rank-note">${rank.note}</p>
          ${remarksHTML(rank, record, again)}
        </div>
      </div>
      <div class="res-awards-box">
        <div class="res-head">ERFOLGE · ${have.length} VON ${AWARDS.length}</div>
        <div class="res-awards">${AWARDS.filter(a => have.indexOf(a.id) >= 0).map(a =>
          `<div class="res-award"><span class="res-award-name">${a.name}</span><span class="res-award-desc">${a.desc}</span></div>`).join('')}</div>
      </div>
      <div class="res-actions">
        <button class="ka-btn primary" id="resContinue" type="button">[ WEITER ]</button>
      </div>`;
    view.classList.remove('hidden');
    try { PPMusic.hush(false, 2.0); PPMusic.setMuffled(true, 1.8); } catch (_) {}
    document.getElementById('resContinue').addEventListener('click', () => {
      if (again !== null) { close('room'); return; }
      stopEnding();
      view.classList.add('hidden');
      ending(record, rank);
    });
    setTimeout(() => {
      const btn = document.getElementById('resContinue');
      try { btn.focus({ preventScroll: true }); } catch (_) {}
      view.scrollTop = 0;
    }, 60);
    stamp(card);
  }

  /* What the two of them have to say about it, in the margin of the sheet
     rather than in the strip: the strip would lie over [ WEITER ] on every
     low screen. */
  function remarksHTML(rank, record, again) {
    let lines = [];
    if (again !== null) lines = [again <= record.resets
      ? { speaker: 'V-TGM', text: 'Better. You are learning to do nothing.', sub: 'Besser. Du lernst, nichts zu tun.' }
      : { speaker: 'R-3MI', text: '„Das war weniger Pause als beim letzten Mal. Zählt zum Glück nicht.“' }];
    else if (rank.id === 'D') lines = [{ speaker: 'R-3MI', text: '„HEY.“' }, { speaker: 'V-TGM', text: 'Accurate.', sub: 'Zutreffend.' }];
    else if (rank.id === 'A') lines = [
      { speaker: 'V-TGM', text: 'Ten seconds of nothing. Perfectly done.', sub: 'Zehn Sekunden nichts. Perfekt erledigt.' },
      { speaker: 'R-3MI', text: '„Ich möchte betonen, dass ich daran beteiligt war.“' }];
    else if (rank.id === 'B') lines = [{ speaker: 'V-TGM', text: 'It said ‘continue’. I understand.', sub: 'Da stand ‚Fortfahren‘. Ich verstehe das.' }];
    else if (rank.id === 'C') lines = [{ speaker: 'R-3MI', text: '„Der Knopf war aber auch wirklich sehr gut beleuchtet.“' }];
    return `<div class="res-remarks">${lines.map(l => `<p class="${l.speaker === 'R-3MI' ? 'r' : 'v'}"><b>${l.speaker}</b>`
      + `<span${l.sub ? ' lang="en"' : ''}>${PPDialogue.quote(l.speaker, l.text)}</span>${l.sub ? `<i>${l.sub}</i>` : ''}</p>`).join('')}</div>`;
  }

  function stamp(card) {
    const letter = card.querySelector('.res-rank-letter');
    if (!letter) return;
    if (reduced()) { letter.classList.remove('pre-stamp'); try { PPAudio.award(); } catch (_) {} return; }
    beat(() => {
      letter.classList.remove('pre-stamp');
      letter.classList.add('stamped');
      try { PPAudio.stamp(); } catch (_) {}
    }, 900);
    beat(() => { try { PPAudio.award(); } catch (_) {} }, 1300);
  }

  /* ─── THE ENDING ────────────────────────────────────────────── */
  function lineEl(text, cls) {
    const d = document.createElement('div');
    d.className = 'end-line ' + (cls || '');
    d.textContent = text;
    return d;
  }
  function addLine(box, text, cls) {
    const d = lineEl(text, cls);
    box.appendChild(d);
    requestAnimationFrame(() => d.classList.add('visible'));
    try { PPAudio.tick(); } catch (_) {}
    return d;
  }

  function ending(record, rank) {
    stopEnding();
    PPDialogue.silence();
    try { PPMusic.setMuffled(false, 2.4); } catch (_) {}
    const view = document.getElementById('ending');
    const box = document.getElementById('endingLines');
    view.classList.remove('hidden', 'secret');
    box.innerHTML = '';
    PPApp.offerSkip(skipEnding);

    // The facility answers relaxation with a number, and starts counting.
    const countdown = () => {
      box.innerHTML = '';
      addLine(box, 'NÄCHSTE GENEHMIGTE PAUSE IN:');
      const clock = document.createElement('div');
      clock.className = 'end-clock';
      box.appendChild(clock);
      requestAnimationFrame(() => clock.classList.add('visible'));
      try { PPAudio.klonk(); } catch (_) {}
      startCountdown(clock);
      beat(() => PPDialogue.say([
        { speaker: 'R-3MI', text: '„SECHS STUNDEN?!“' },
        { speaker: 'V-TGM', text: 'Then we should start on the form now.', sub: 'Dann sollten wir jetzt mit dem Antrag anfangen.' },
      ], { auto: true, onDone: () => beat(() => finalScreen(box, false), 900) }), 1800);
    };
    // Every step waits for the line before it, so that a slow phone never
    // cuts anybody off in the middle of a sentence.
    beat(() => addLine(box, 'PAUSENPROTOKOLL ERFOLGREICH ABGESCHLOSSEN.'), 600);
    beat(() => addLine(box, 'SIE DÜRFEN NUN EINE PAUSE EINLEGEN.'), 2000);
    beat(() => PPDialogue.say([
      { speaker: 'R-3MI', text: '„Wie lange haben wir dafür gebraucht?“' },
      { speaker: 'V-TGM', text: 'Longer than the actual break.', sub: 'Länger als die eigentliche Pause.' },
      { speaker: 'R-3MI', text: record.teaMadeByPlayer ? '„… Wenigstens ist mein Tee noch warm.“' : '„… Wer hat mir eigentlich den Tee hingestellt?“' },
      { speaker: 'V-TGM', text: 'And my coffee is perfect.', sub: 'Und mein Kaffee ist perfekt.' },
    ], { auto: true, onDone: () => beat(countdown, 700) }), 3600);
  }

  function finalScreen(box, instant) {
    PPDialogue.silence();
    stopCountdown();
    box.innerHTML = '';
    const nodes = [
      lineEl('DIE KALIBRIERUNGSANLAGE', 'dim'),
      lineEl('PAUSENPROTOKOLL', 'big'),
      lineEl('Erholung muss man sich verdienen. Danke fürs Mitmachen.', 'thanks'),
      coordBlock(),
      lineEl('Ein Zusatzprotokoll von Team_Aperture', 'dim credit'),
    ];
    nodes.forEach((n, k) => {
      box.appendChild(n);
      if (instant) n.classList.add('visible');
      else beat(() => n.classList.add('visible'), 200 + k * 650);
    });
    const finish = () => { box.appendChild(actionRow()); document.getElementById('endBack').focus({ preventScroll: true }); };
    if (instant) finish(); else beat(finish, 3200);
  }

  function skipEnding() {
    stopEnding();
    PPDialogue.silence();
    const box = document.getElementById('endingLines');
    if (document.getElementById('ending').classList.contains('secret')) { secretFinal(box, true); return; }
    finalScreen(box, true);
  }

  /* ─── ZIELDATEN ─────────────────────────────────────────────── */
  function coordBlock() {
    const wrap = document.createElement('div');
    wrap.className = 'end-line end-coords';
    const label = document.createElement('div');
    label.className = 'ec-label';
    label.textContent = 'ZIELDATEN FREIGEGEBEN';
    const val = document.createElement('button');
    val.type = 'button';
    val.className = 'ec-value';
    const coords = PPZieldaten.decode(ZIELDATEN);
    const halves = coords.split(' · ');
    if (halves.length === 2) {
      halves.forEach((h, i) => {
        const part = document.createElement('span');
        part.className = 'ec-part';
        part.textContent = h;
        val.appendChild(part);
        if (!i) val.appendChild(document.createTextNode(' · '));
      });
    } else val.textContent = coords;
    val.setAttribute('aria-label', 'Zieldaten ' + coords + '. Zum Kopieren antippen.');
    const hint = document.createElement('div');
    hint.className = 'ec-hint';
    hint.textContent = 'ZUM KOPIEREN ANTIPPEN';
    val.addEventListener('click', () => {
      const done = () => {
        hint.textContent = 'KOPIERT.';
        try { PPAudio.good(); } catch (_) {}
        setTimeout(() => { hint.textContent = 'ZUM KOPIEREN ANTIPPEN'; }, 2200);
      };
      const select = () => {
        try {
          const r = document.createRange();
          r.selectNodeContents(val);
          const sel = window.getSelection();
          sel.removeAllRanges(); sel.addRange(r);
          hint.textContent = 'MARKIERT — BITTE SELBST KOPIEREN.';
        } catch (_) {}
      };
      try { navigator.clipboard.writeText(coords).then(done).catch(select); } catch (_) { select(); }
    });
    wrap.appendChild(label); wrap.appendChild(val); wrap.appendChild(hint);
    return wrap;
  }

  function deniedBlock() {
    const w = document.createElement('div');
    w.className = 'end-line end-coords ec-denied';
    w.innerHTML = '<div class="ec-label">ZIELDATEN NICHT FREIGEGEBEN</div>'
      + '<div class="ec-denied-text">DAS PROTOKOLL WURDE NICHT ABGESCHLOSSEN.<br>'
      + 'WER DIE ANLAGE ABSCHALTET, BEKOMMT KEINE ZIELDATEN.<br>'
      + 'DIE ANLAGE HÄLT DAS FÜR FAIR. DER FORTSCHRITT BLEIBT ERHALTEN.</div>';
    return w;
  }

  /* ─── THE WAY OUT ───────────────────────────────────────────── */
  function actionRow() {
    PPApp.offerSkip(null);
    const row = document.createElement('div');
    row.className = 'res-actions end-actions';
    const room = backLabel === TO_ROOM;
    row.innerHTML = `
      <button class="ka-btn go" id="endBack" type="button">${backLabel}</button>
      <button class="ka-btn small" id="endExcerpt" type="button"
              aria-label="Protokollauszug kopieren. Enthält keine Zieldaten.">[ AUSZUG KOPIEREN ]</button>
      ${room ? `<button class="ka-btn small" id="endMenu" type="button">${TO_MENU}</button>` : ''}
      <div class="ec-hint end-excerpt-hint">PROTOKOLLAUSZUG ZUM WEITERGEBEN. OHNE ZIELDATEN.</div>`;
    row.querySelector('#endBack').addEventListener('click', () => close(room ? 'room' : 'menu'));
    row.querySelector('#endMenu')?.addEventListener('click', () => close('menu'));
    const copyBtn = row.querySelector('#endExcerpt');
    const hint = row.querySelector('.end-excerpt-hint');
    copyBtn.addEventListener('click', () => {
      const text = excerptText();
      const done = () => {
        copyBtn.textContent = '[ AUSZUG KOPIERT ]';
        hint.textContent = 'IN DIE ZWISCHENABLAGE KOPIERT.';
        try { PPAudio.good(); } catch (_) {}
        setTimeout(() => { copyBtn.textContent = '[ AUSZUG KOPIEREN ]'; }, 2200);
      };
      const byHand = () => {
        let ta = row.querySelector('.end-excerpt');
        if (!ta) {
          ta = document.createElement('textarea');
          ta.className = 'end-excerpt'; ta.readOnly = true; ta.rows = 8;
          ta.setAttribute('aria-label', 'Protokollauszug');
          row.appendChild(ta);
        }
        ta.value = text; ta.focus(); ta.select();
        hint.textContent = 'MARKIERT — BITTE SELBST KOPIEREN.';
      };
      try { navigator.clipboard.writeText(text).then(done).catch(byHand); } catch (_) { byHand(); }
    });
    return row;
  }

  function close(where) {
    stopEnding();
    PPDialogue.silence();
    document.getElementById('ending').classList.add('hidden');
    document.getElementById('results').classList.add('hidden');
    PPApp.offerSkip(null);
    const cb = onFinished; onFinished = null;
    if (cb) cb(where); else if (where === 'menu') PPApp.toMenu();
  }

  /* No coordinates, ever — these get passed around. */
  function excerptText(rec) {
    const r = rec || lastRecord || (PPState.finished() || null);
    if (!r) return 'Pausenprotokoll — Kantine, Sektor 7C.\nEnde des Auszugs.';
    const rank = rankFor(r);
    return [
      'Pausenprotokoll abgeschlossen — Kantine, Sektor 7C.',
      `Bewertung: ${rank.letter} · ${rank.name}`,
      `Vorbereitung: ${fmtTime(r.playMs).toLowerCase()} für eine Pause von 15 Minuten.`,
      `Antrag: ${r.antragSubmits}× eingereicht · Kaffee: ${r.kaffeeSteps} Arbeitsschritte · Dienstplan: ${r.planSubmits}× eingereicht`,
      `Hinweise: ${r.hints} · Zurücksetzungen im Finale: ${r.resets}`,
      'Zieldaten: freigegeben.',
      'Erholung muss man sich verdienen.',
      'Ende des Auszugs.',
    ].join('\n');
  }

  /* ─── REVISITING ────────────────────────────────────────────── */
  function replayEnding(onDone) {
    const rec = PPState.finished();
    if (!rec) return;
    lastRecord = rec;
    onFinished = onDone || null;
    backLabel = TO_MENU;
    ending(rec, rankFor(rec));
  }
  function showZieldaten(onDone) {
    const rec = PPState.finished();
    if (!rec) return;
    lastRecord = rec;
    onFinished = onDone || null;
    backLabel = TO_MENU;
    stopEnding();
    const view = document.getElementById('ending');
    view.classList.remove('hidden', 'secret');
    finalScreen(document.getElementById('endingLines'), true);
  }

  /* ─── THE SECRET ENDING ─────────────────────────────────────────
     The monitor is off. The verdict happens in the room, which is the
     only place with the lights still on. */
  function showSecret(flags, onBack) {
    onSecretBack = onBack;
    stopEnding();
    const view = document.getElementById('ending');
    const box = document.getElementById('endingLines');
    view.classList.remove('hidden');
    view.classList.add('secret');
    box.innerHTML = '';
    PPApp.offerSkip(skipEnding);
    try { PPMusic.setMuffled(true, 1.6); } catch (_) {}

    beat(() => addLine(box, 'NEBENSYSTEM 7C // KEIN SIGNAL', 'dim'), 500);
    beat(() => addLine(box, 'PAUSENPROTOKOLL: UNTERBROCHEN.'), 1900);
    beat(() => addLine(box, 'PAUSE: ANGETRETEN.'), 3300);
    const lines = [
      { speaker: 'R-3MI', text: '„Du hast ihn ausgeschaltet.“' },
      { speaker: 'V-TGM', text: 'I did.', sub: 'Habe ich.' },
      { speaker: 'R-3MI', text: '„Das durfte man?“' },
      { speaker: 'V-TGM', text: 'It is a break, R-3MI. Nobody has to reach us.', sub: 'Es ist eine Pause, R-3MI. Niemand muss uns erreichen.' },
      { speaker: 'R-3MI', text: '„…“' },
      { speaker: 'R-3MI', text: '„Ich sitze dann einfach mal hier.“' },
    ];
    if (flags && !flags.kaffee) lines.push(
      { speaker: 'V-TGM', text: 'Although. I still have no coffee.', sub: 'Allerdings. Ich habe immer noch keinen Kaffee.' },
      { speaker: 'R-3MI', text: '„… Ich schalte ihn wieder ein.“' });
    else lines.push({ speaker: 'V-TGM', text: 'There you go.', sub: 'Na also.' });
    beat(() => PPDialogue.say(lines, { auto: true, pace: 0.85, onDone: () => beat(() => secretFinal(box, false), 700) }), 4800);
  }

  function secretFinal(box, instant) {
    PPDialogue.silence();
    box.innerHTML = '';
    const r = RANKS[0];
    const rank = document.createElement('div');
    rank.className = 'end-line res-rank secret-rank';
    rank.style.setProperty('--rank-color', r.color);
    rank.innerHTML = `<div class="res-head">BEWERTUNG</div><div class="res-rank-letter stamped">${r.letter}</div>
      <div class="res-rank-name">${r.name}</div><p class="res-rank-note">${r.note}</p>`;
    const nodes = [rank, deniedBlock()];
    nodes.forEach((n, k) => {
      box.appendChild(n);
      if (instant) n.classList.add('visible'); else beat(() => n.classList.add('visible'), 200 + k * 700);
    });
    const finish = () => {
      PPApp.offerSkip(null);
      const row = document.createElement('div');
      row.className = 'res-actions end-actions';
      row.innerHTML = '<button class="ka-btn go" id="secretBack" type="button">[ MONITOR WIEDER EINSCHALTEN ]</button>';
      row.querySelector('#secretBack').addEventListener('click', () => {
        stopEnding();
        PPDialogue.silence();
        document.getElementById('ending').classList.add('hidden');
        document.getElementById('ending').classList.remove('secret');
        const cb = onSecretBack; onSecretBack = null;
        if (cb) cb();
      });
      box.appendChild(row);
      row.querySelector('#secretBack').focus({ preventScroll: true });
    };
    if (instant) finish(); else beat(finish, 1800);
    if (!instant) { try { PPAudio.stamp(); } catch (_) {} }
  }

  /* Six hours, counting. */
  let countdownTimer = null;
  function startCountdown(el) {
    stopCountdown();
    let left = 6 * 3600 - 1;
    const paint = () => {
      const h = Math.floor(left / 3600), m = Math.floor((left % 3600) / 60), s = left % 60;
      el.textContent = [h, m, s].map(n => String(n).padStart(2, '0')).join(':');
    };
    paint();
    countdownTimer = setInterval(() => {
      if (!el.isConnected) { stopCountdown(); return; }
      if (left > 0) left--;
      paint();
    }, 1000);
  }
  function stopCountdown() { if (countdownTimer) clearInterval(countdownTimer); countdownTimer = null; }

  return { show, showSecret, skipEnding, replayEnding, showZieldaten, excerptText, coordBlock,
           rankFor, RANKS, AWARDS, stopEnding };
})();

if (typeof window !== 'undefined') window.PPResults = PPResults;
