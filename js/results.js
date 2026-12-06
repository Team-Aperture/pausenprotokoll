/**
 * ═══════════════════════════════════════════════════════════════
 * PAUSENPROTOKOLL — RESULTS, RANK, ENDING
 * Team_Aperture
 *
 * The assessment is meant to be funny, not punishing. Even a run
 * that pressed everything gets a full ending and an award for it —
 * playing badly is supposed to be one of the more entertaining ways
 * to play. Nothing here says "failed".
 * ═══════════════════════════════════════════════════════════════
 */

const PPResults = (() => {
  'use strict';

  /* ─── RANKS ───────────────────────────────────────────────────
     Ordered best to worst; the first whose test passes is awarded. */
  const RANKS = [
    {
      id: 'OFF', letter: 'S', name: 'BITTE NICHT STÖREN',
      color: 'var(--accent-warn)',
      note: 'DAS TESTSUBJEKT HAT DAS TERMINAL AUSGESCHALTET. DIE ANLAGE VERBUCHT DIES ALS ABBRUCH. '
          + 'SIE RÄUMT GLEICHZEITIG EIN, DASS WÄHREND EINER PAUSE NIEMAND ERREICHBAR SEIN MUSS. '
          + 'BEIDE FESTSTELLUNGEN BLEIBEN IM PROTOKOLL STEHEN.',
      test: (s, st) => !!st.poweredOff,
    },
    {
      id: 'Aplus', letter: 'A+', name: 'PROFESSIONELLER NICHTSTUER',
      color: 'var(--accent-r3mi)',
      note: 'KEINE UNNÖTIGE TÄTIGKEIT. KEINE VERSÄUMTE WARTUNG. DIE ANLAGE HAT NICHTS ZU BEANSTANDEN UND WEISS DAMIT NICHTS ANZUFANGEN.',
      test: (s, st) => s >= 95 && st.missed === 0 && st.unnecessary === 0 && !(st.observed > 0),
    },
    {
      id: 'A', letter: 'A', name: 'VOLLSTÄNDIG ERHOLT',
      color: 'var(--accent-r3mi)',
      note: 'ALLE EINGRIFFE BEARBEITET. GELEGENTLICHE ÜBERMOTIVATION IM RAHMEN.',
      test: (s, st) => s >= 85 && st.missed === 0,
    },
    {
      id: 'B', letter: 'B', name: 'LEICHT ARBEITSSÜCHTIG',
      color: 'var(--accent-system)',
      note: 'MEHRERE UNNÖTIGE EINGRIFFE. DIE PAUSE WURDE ÜBERWIEGEND ÜBERSTANDEN.',
      test: (s) => s >= 70,
    },
    {
      id: 'C', letter: 'C', name: 'PAUSE NICHT VERSTANDEN',
      color: 'var(--accent-warn)',
      note: 'ERHEBLICHE AKTIVITÄT WÄHREND EINES AUSDRÜCKLICH TÄTIGKEITSFREIEN ZEITRAUMS.',
      test: (s) => s >= 45,
    },
    {
      id: 'D', letter: 'D', name: 'R-3MI',
      color: 'var(--accent-r3mi)',
      note: 'DIE ANLAGE HAT FÜR DIESE BEWERTUNGSSTUFE EIGENS EINEN NAMEN VERGEBEN.',
      test: () => true,
    },
  ];

  /* ─── AWARDS ──────────────────────────────────────────────────
     A handful, deliberately. This is a spin-off, not an achievement
     list. */
  const AWARDS = [
    { id: 'prof',   name: 'PROFESSIONELLER NICHTSTUER', desc: 'RANG A+ ERREICHT.',
      test: (s, st, rank) => rank.id === 'Aplus' },
    // These two are about parts of the protocol you have to actually
    // reach. Switching the monitor off half way is its own reward and
    // does not quietly collect the others on the way past.
    { id: 'kaffee', name: 'KAFFEE IST HEILIG',          desc: 'KEIN GETRÄNK VERLOREN.',
      test: (s, st) => !st.poweredOff && st.coffeeLost === 0 },
    { id: 'selbst', name: 'SELBSTBEHERRSCHUNG',         desc: 'ABSCHLUSSKALIBRIERUNG OHNE ZURÜCKSETZUNG.',
      test: (s, st) => !st.poweredOff && st.finalResets === 0 },
    { id: 'mitarb', name: 'MITARBEITER DES MONATS',     desc: 'NAHEZU JEDE UNNÖTIGE MASSNAHME ERGRIFFEN. PAUSENBEWERTUNG: KATASTROPHAL.',
      test: (s, st) => st.fakesOffered > 0 && st.unnecessary >= Math.max(6, Math.ceil(st.fakesOffered * 0.7)) },
    // A perfect run makes 45 calls; this asks for more than half of them
    // without a single slip in between.
    { id: 'ruhe',   name: 'UNERSCHÜTTERLICH',           desc: 'RUHESERIE VON 25 ODER MEHR.',
      test: (s, st) => !st.poweredOff && (st.bestStreak || 0) >= 25 },
    { id: 'zeuge',  name: 'UNAUFFÄLLIG',                desc: 'KEIN EINGRIFF VOR ZEUGEN.',
      test: (s, st) => !st.poweredOff && !(st.observed > 0) },
    { id: 'drang',  name: 'D-RANG',                     desc: 'DIE PRESTIGETRÄCHTIGE R-3MI-BEWERTUNG.',
      test: (s, st, rank) => rank.id === 'D' },
    // `hint` is what the list shows before it has been earned. This one
    // keeps its method to itself: it is a secret ending, and an
    // achievement list that spells out how to reach it is a walkthrough.
    { id: 'aus',    name: 'BITTE NICHT STÖREN',
      desc: 'DIE EINZIG WIRKLICH RICHTIGE ANTWORT AUF EINE PAUSE.',
      hint: 'BEDINGUNG NICHT DOKUMENTIERT.',
      test: (s, st) => !!st.poweredOff },
  ];

  let onReplay = null;
  let lastRun = null;          // what the excerpt is written from

  function rankFor(stability, stats) {
    return RANKS.find(r => r.test(stability, stats)) || RANKS[RANKS.length - 1];
  }

  function show(run) {
    const stability = Math.round(run.stability);
    const stats = run.stats;
    const rank = rankFor(stability, stats);
    const earned = AWARDS.filter(a => a.test(stability, stats, rank));
    lastRun = { stability, stats, rank };

    PPState.clearRun();
    PPState.countPlay();
    earned.forEach(a => PPState.grant(a.id));

    const view = document.getElementById('results');
    const card = document.getElementById('resCard');
    // With the monitor off there is no screen to be on any more.
    view.classList.toggle('in-room', !!stats.poweredOff);
    document.getElementById('ending').classList.toggle('in-room', !!stats.poweredOff);
    const tier = stability >= 70 ? '' : stability >= 40 ? 'mid' : 'low';

    const fastest = stats.fastest
      ? `${(stats.fastest / 1000).toFixed(1).replace('.', ',')} S` : '—';

    // Numbers are written into the page as their FINAL values and only
    // then animated up from zero (see presentVerdict), so a screen reader
    // or a player with motion switched off gets the real figure at once.
    card.innerHTML = `
      <div class="res-col res-col-a">
        <div class="res-head">PAUSENPROTOKOLL ABGESCHLOSSEN</div>
        <h2 class="res-title">AUSWERTUNG</h2>

        <div>
          <div class="res-head">PAUSENSTABILITÄT</div>
          <div class="res-stab ${tier}"><span data-count="${stability}">${stability}</span><span class="unit">%</span></div>
        </div>

        <dl class="res-stats">
          <dt>Unnötige Eingriffe</dt><dd data-count="${stats.unnecessary}">${stats.unnecessary}</dd>
          <dt>Korrekte Interventionen</dt><dd data-count="${stats.correct}">${stats.correct}</dd>
          <dt>Verpasste Interventionen</dt><dd data-count="${stats.missed}">${stats.missed}</dd>
          <dt>Kaffeeverluste</dt><dd data-count="${stats.coffeeLost}">${stats.coffeeLost}</dd>
          <dt>Längste Ruheserie</dt><dd data-count="${stats.bestStreak || 0}">${stats.bestStreak || 0}</dd>
          <dt>Schnellste Reaktion</dt><dd>${fastest}</dd>
          <dt>Eingriffe vor Zeugen</dt><dd data-count="${stats.observed || 0}">${stats.observed || 0}</dd>
          <dt>Zurücksetzungen im Finale</dt><dd data-count="${stats.finalResets}">${stats.finalResets}</dd>
        </dl>
      </div>

      <div class="res-col res-col-b">
        <div class="res-rank" style="--rank-color:${rank.color}">
          <div class="res-head">BEWERTUNG</div>
          <div class="res-rank-letter" id="resRankLetter">${rank.letter}</div>
          <div class="res-rank-name">${rank.name}</div>
          <p class="res-rank-note">${rank.note}</p>
        </div>

        ${earned.length ? `
        <div>
          <div class="res-head">SONDERAUSZEICHNUNGEN</div>
          <div class="res-awards">
            ${earned.map(a => `
              <div class="res-award">
                <span class="res-award-name">${a.name}</span>
                <span class="res-award-desc">${a.desc}</span>
              </div>`).join('')}
          </div>
        </div>` : ''}
      </div>

      <div class="res-actions">
        <button class="ka-btn primary" id="resContinue" type="button">[ WEITER ]</button>
      </div>
    `;

    view.classList.remove('hidden');
    // Back in for the verdict, but through the wall again — the same
    // treatment the menu gets, because both are moments to read rather
    // than moments to be in.
    PPMusic.hush(false, 2.0);
    PPMusic.setMuffled(true, 1.8);
    document.getElementById('resContinue').addEventListener('click', () => {
      // A stamp still due would otherwise land in the middle of the ending.
      verdictTimers.forEach(clearTimeout);
      verdictTimers = [];
      view.classList.add('hidden');
      ending(stats, rank);
    });

    // Move focus to the results so a keyboard player is not left behind
    // on a button that no longer exists.
    // Focus goes to [ WEITER ], but the sheet is held on the verdict: left
    // to scroll to the button, a phone showed the bottom of the sheet and
    // the rank was stamped somewhere above, out of sight.
    setTimeout(() => {
      const btn = document.getElementById('resContinue');
      try { btn?.focus({ preventScroll: true }); } catch (_) { btn?.focus(); }
      view.scrollTop = 0;
      const verdict = card.querySelector('.res-rank');
      if (verdict && view.scrollHeight > view.clientHeight + 4) {
        const v = verdict.getBoundingClientRect(), r = view.getBoundingClientRect();
        view.scrollTop = Math.max(0, v.top - r.top - (r.height - v.height) / 2);
      }
    }, 60);

    presentVerdict(card);

    // The two lines the D rank exists for.
    const lines = [];
    if (rank.id === 'D') {
      lines.push({ speaker: 'R-3MI', text: '„HEY.“' });
      lines.push({ speaker: 'V-TGM', text: 'Accurate.', sub: 'Zutreffend.' });
    } else if (rank.id === 'Aplus') {
      lines.push({ speaker: 'V-TGM', text: 'You did nothing. Perfectly.', sub: 'Du hast nichts getan. Perfekt.' });
      lines.push({ speaker: 'R-3MI', text: '„Ich möchte betonen, dass ich daran beteiligt war.“' });
    } else if (stats.missed > 0 && stats.unnecessary > 0) {
      lines.push({ speaker: 'R-3MI', text: '„Wir haben das Falsche gedrückt und das Richtige nicht.“' });
      lines.push({ speaker: 'V-TGM', text: 'Symmetrical, at least.', sub: 'Immerhin symmetrisch.' });
    }
    if (earned.some(a => a.id === 'mitarb')) {
      lines.push({ speaker: 'SYSTEM', text: 'SONDERAUSZEICHNUNG: MITARBEITER DES MONATS.' });
      lines.push({ speaker: 'V-TGM', text: 'That is not a compliment.', sub: 'Das ist kein Kompliment.' });
      lines.push({ speaker: 'R-3MI', text: '„Ich nehme sie trotzdem.“' });
    }
    if (earned.some(a => a.id === 'ruhe') && rank.id !== 'Aplus') {
      lines.push({ speaker: 'R-3MI', text: '„Ich war die ganze Zeit sehr erschütterlich. Innen drin.“' });
      lines.push({ speaker: 'V-TGM', text: 'Nobody could tell.', sub: 'Man hat es nicht gemerkt.' });
    }
    if (lines.length) verdictTimers.push(setTimeout(() => PPDialogue.say(lines, { auto: true }), 1200));
  }

  /* ═══ THE VERDICT, DELIVERED ════════════════════════════════════
     The figures count up, then the rank letter is stamped onto the
     sheet. Nothing here is a control: the only button on the sheet
     ([ WEITER ]) is in place and usable from the first frame, and the
     animation never touches it. */
  let verdictTimers = [];
  function presentVerdict(card) {
    verdictTimers.forEach(clearTimeout);
    verdictTimers = [];
    const letter = card.querySelector('.res-rank-letter');
    const still = (() => {
      try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; }
      catch (_) { return false; }
    })();
    if (still) { PPAudio.award(); return; }

    // The count runs in an aria-hidden copy; the real figure sits beside
    // it, visually hidden, so a screen reader never hears the numbers
    // on their way up. Once the count lands, the plain value is put
    // back and the scaffolding goes.
    const nums = [...card.querySelectorAll('[data-count]')];
    const COUNT_MS = 700;
    nums.forEach((n, k) => {
      const target = Number(n.dataset.count) || 0;
      n.innerHTML = `<span class="visually-hidden">${target}</span><span aria-hidden="true">0</span>`;
      const shown = n.lastChild;
      const begin = 250 + k * 110;
      verdictTimers.push(setTimeout(() => {
        const t0 = performance.now();
        const step = () => {
          if (!n.isConnected) return;
          const p = Math.min(1, (performance.now() - t0) / COUNT_MS);
          const eased = 1 - Math.pow(1 - p, 3);
          shown.textContent = String(Math.round(target * eased));
          if (p < 1) requestAnimationFrame(step);
          else n.textContent = String(target);
        };
        requestAnimationFrame(step);
      }, begin));
    });

    if (letter) {
      letter.classList.add('pre-stamp');
      const at = 250 + nums.length * 110 + COUNT_MS + 150;
      verdictTimers.push(setTimeout(() => {
        letter.classList.remove('pre-stamp');
        letter.classList.add('stamped');
        try { PPAudio.stamp(); } catch (_) {}
      }, at));
      verdictTimers.push(setTimeout(() => { try { PPAudio.award(); } catch (_) {} }, at + 380));
    } else {
      PPAudio.award();
    }
  }

  /* ═══ ENDING ════════════════════════════════════════════════════
     The ending is a chain of timed beats, and every one of them is
     tracked. They used to be fire-and-forget, so [ ÜBERSPRINGEN ] showed
     the final screen and then the beats still due wiped it and played on
     regardless — skip to copy the coordinates, and a few seconds later
     they vanished into the six-hour countdown. */
  let beats = [];
  function beat(fn, ms) { beats.push(setTimeout(fn, ms)); }
  function stopEnding() { beats.forEach(clearTimeout); beats = []; }

  function ending(stats, rank) {
    stopEnding();
    // Switching the monitor off is a real ending, not a shortcut to the
    // real one: the protocol genuinely never finished, so there are no
    // Zieldaten. The Anlage says so itself, without malice.
    if (stats.poweredOff) return endingPoweredOff();
    return endingNormal(stats, rank);
  }

  function endingPoweredOff() {
    PPDialogue.silence();
    const view = document.getElementById('ending');
    const box  = document.getElementById('endingLines');
    view.classList.remove('hidden');
    box.innerHTML = '';

    const line = (text, cls, delay) => beat(() => {
      const d = document.createElement('div');
      d.className = 'end-line ' + (cls || '');
      d.textContent = text;
      box.appendChild(d);
      requestAnimationFrame(() => d.classList.add('visible'));
      try { PPAudio.tick(); } catch (_) {}
    }, delay);

    line('NEBENSYSTEM 7C // KEIN SIGNAL',            'dim',  600);
    line('PAUSENPROTOKOLL: ABGEBROCHEN.',            '',     2400);
    line('PAUSE: ABGESCHLOSSEN.',                    '',     4200);

    beat(() => {
      PPDialogue.say([
        { speaker: 'R-3MI', text: '„Du hast ihn ausgeschaltet.“' },
        { speaker: 'V-TGM', text: 'I did.', sub: 'Habe ich.' },
        { speaker: 'R-3MI', text: '„Das durfte man?“' },
        { speaker: 'V-TGM', text: 'It is a break, R-3MI. Nobody has to reach us.', sub: 'Es ist eine Pause, R-3MI. Niemand muss uns erreichen.' },
        // A pause, not a quotation. R-3MI has stopped talking.
        { speaker: 'R-3MI', text: '…' },
        { speaker: 'R-3MI', text: '„Ich sitze einfach mal hier.“' },
        { speaker: 'V-TGM', text: 'There you go.', sub: 'Na also.' },
      ], { auto: true });
    }, 6000);

    beat(() => {
      box.innerHTML = '';
      const a = document.createElement('div');
      a.className = 'end-line dim';
      a.textContent = 'DIE KALIBRIERUNGSANLAGE';
      const b = document.createElement('div');
      b.className = 'end-line big';
      b.textContent = 'PAUSENPROTOKOLL';
      const c = document.createElement('div');
      c.className = 'end-line thanks';
      c.textContent = 'Danke fürs Nichtstun. Wirklich diesmal.';
      [a, b, c].forEach((n, k) => {
        box.appendChild(n);
        beat(() => n.classList.add('visible'), 200 + k * 700);
      });
    }, 22000);

    // The joke, and the honest reason.
    beat(() => {
      const w = document.createElement('div');
      w.className = 'end-line end-coords ec-denied';
      w.innerHTML = '<div class="ec-label">ZIELDATEN NICHT FREIGEGEBEN</div>'
                  + '<div class="ec-denied-text">DAS PROTOKOLL WURDE NICHT ABGESCHLOSSEN.<br>'
                  + 'WER DIE ANLAGE ABSCHALTET, BEKOMMT KEINE KOORDINATEN.<br>'
                  + 'DIE ANLAGE HÄLT DAS FÜR FAIR.</div>';
      box.appendChild(w);
      requestAnimationFrame(() => w.classList.add('visible'));
      try { PPAudio.wrong(); } catch (_) {}
    }, 25200);

    beat(() => {
      box.appendChild(actionRow());
      document.getElementById('endAgain').focus();
    }, 27500);

    document.getElementById('endSkip').classList.remove('hidden');
  }

  function endingNormal(stats, rank) {
    PPMusic.setMuffled(false, 2.4);
    PPDialogue.silence();
    const view = document.getElementById('ending');
    const box  = document.getElementById('endingLines');
    view.classList.remove('hidden');
    box.innerHTML = '';

    const cue = (text, cls) => ({ text, cls: cls || '' });

    const script = [
      cue('PAUSENPROTOKOLL ERFOLGREICH.'),
      cue('MENSCHLICHE REGENERATION: VERSTANDEN.'),
      cue('PRODUKTIVITÄTSSTEIGERUNG: 3.1 %', 'dim'),
    ];

    let i = 0;
    const push = (b, delay) => beat(() => {
      const d = document.createElement('div');
      d.className = `end-line ${b.cls}`;
      d.textContent = b.text;
      box.appendChild(d);
      requestAnimationFrame(() => d.classList.add('visible'));
      PPAudio.tick();
    }, delay);

    script.forEach((b, n) => push(b, 700 + n * 1500));

    beat(() => {
      PPDialogue.say([
        { speaker: 'R-3MI', text: '„Dafür haben wir das alles gemacht?“' },
        { speaker: 'V-TGM', text: 'Three point one percent.', sub: 'Drei Komma eins Prozent.' },
        { speaker: 'R-3MI', text: '„Ich brauche jetzt erstmal eine Pause.“' },
      ], { auto: true });
    }, 5600);

    // The facility answers that with a number — and then, because it is
    // a facility, it starts counting it down in front of you. A frozen
    // clock reads as a graphic; a running one reads as a sentence.
    beat(() => {
      box.innerHTML = '';
      const label = document.createElement('div');
      label.className = 'end-line';
      label.textContent = 'NÄCHSTE GENEHMIGTE PAUSE IN:';
      const clock = document.createElement('div');
      clock.className = 'end-clock';
      box.appendChild(label);
      box.appendChild(clock);
      requestAnimationFrame(() => { label.classList.add('visible'); clock.classList.add('visible'); });
      PPAudio.klonk();
      startCountdown(clock);
    }, 15000);

    beat(() => {
      PPDialogue.say([
        { speaker: 'R-3MI', text: '„SECHS STUNDEN?!“' },
        { speaker: 'V-TGM', text: 'Back to work.', sub: 'Zurück an die Arbeit.' },
      ], { auto: true });
    }, 16800);

    // Title card, the coordinates, then the last joke.
    beat(() => {
      PPDialogue.silence();
      box.innerHTML = '';
      const a = document.createElement('div');
      a.className = 'end-line dim';
      a.textContent = 'DIE KALIBRIERUNGSANLAGE';
      const b = document.createElement('div');
      b.className = 'end-line big';
      b.textContent = 'PAUSENPROTOKOLL';
      const c = document.createElement('div');
      c.className = 'end-line thanks';
      c.textContent = 'Danke fürs Nichtstun.';
      const d = coordBlock(rank);
      [a, b, c, d].forEach((n, k) => {
        box.appendChild(n);
        beat(() => n.classList.add('visible'), 200 + k * 700);
      });
    }, 22500);

    beat(() => {
      const d = document.createElement('div');
      d.className = 'end-line';
      d.style.marginTop = 'var(--sp-lg)';
      d.textContent = 'PAUSENZEIT ÜBERSCHRITTEN. BITTE ARBEIT WIEDER AUFNEHMEN.';
      box.appendChild(d);
      requestAnimationFrame(() => d.classList.add('visible'));
      PPAudio.alarm();
    }, 27500);

    // And the way back, once the joke has landed.
    beat(() => {
      box.appendChild(actionRow());
      document.getElementById('endAgain').focus();
    }, 30000);

    // Skipping ahead is always allowed; the credits are not a test.
    const skip = document.getElementById('endSkip');
    skip.classList.remove('hidden');
  }

  /* ═══ ZIELDATEN ═════════════════════════════════════════════════
     The reward for finishing, following the same convention as the
     rest of the series: a visible block, tap to copy, and a
     placeholder in the repository that is obviously not a real
     position so nobody drives anywhere on it.

     ▼▼▼  ECHTE CACHE-KOORDINATEN HIER EINTRAGEN  ▼▼▼               */
  const ZIELDATEN = 'N 00° 00.000 · E 000° 00.000';
  /* ▲▲▲  ECHTE CACHE-KOORDINATEN HIER EINTRAGEN  ▲▲▲               */

  /* Ranks that count as having passed. Below B the break was not
     survived in any meaningful sense, and the Anlage does not hand out
     Zieldaten for a protocol it considers failed. */
  const PASSING = ['Aplus', 'A', 'B'];

  function coordBlock(rank) {
    const wrap = document.createElement('div');
    wrap.className = 'end-line end-coords';

    if (rank && PASSING.indexOf(rank.id) < 0) {
      wrap.classList.add('ec-denied');
      wrap.innerHTML = '<div class="ec-label">ZIELDATEN NICHT FREIGEGEBEN</div>'
        + '<div class="ec-denied-text">BEWERTUNG UNTERHALB DER FREIGABESCHWELLE (RANG B).<br>'
        + 'DIE PAUSE GILT ALS NICHT BESTANDEN.<br>'
        + 'EINE WIEDERHOLUNG IST JEDERZEIT MÖGLICH.</div>';
      return wrap;
    }

    const label = document.createElement('div');
    label.className = 'ec-label';
    label.textContent = 'ZIELDATEN FREIGEGEBEN';

    const val = document.createElement('button');
    val.type = 'button';
    val.className = 'ec-value';
    // Decoded here, at the moment they are earned, and not a moment
    // before: until now they existed only in their encoded form.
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
    } else {
      val.textContent = coords;
    }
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
      // Clipboard access can be refused outright; falling back to a
      // selection means the player can still copy it by hand.
      try {
        navigator.clipboard.writeText(coords).then(done).catch(select);
      } catch (_) { select(); }
      function select() {
        try {
          const r = document.createRange();
          r.selectNodeContents(val);
          const sel = window.getSelection();
          sel.removeAllRanges(); sel.addRange(r);
          hint.textContent = 'MARKIERT — BITTE SELBST KOPIEREN.';
        } catch (_) {}
      }
    });

    wrap.appendChild(label);
    wrap.appendChild(val);
    wrap.appendChild(hint);
    return wrap;
  }

  /* ═══ THE WAY OUT — and an excerpt to pass on ═══════════════════
     One row, built in one place, for all three ways the ending can
     finish (played through, switched off, skipped). Besides going again
     or back to the menu it offers an excerpt of the protocol to pass
     on — the result, in the facility's own voice, without the Zieldaten. */
  function actionRow() {
    // Once the way out is on screen there is nothing left to skip.
    document.getElementById('endSkip').classList.add('hidden');
    const row = document.createElement('div');
    row.className = 'res-actions end-actions';
    row.innerHTML = `
      <button class="ka-btn go" id="endAgain" type="button">[ NOCHMAL PAUSE MACHEN ]</button>
      <button class="ka-btn small" id="endExcerpt" type="button"
              aria-label="Protokollauszug kopieren. Enthält keine Zieldaten.">[ AUSZUG KOPIEREN ]</button>
      <button class="ka-btn small" id="endMenu" type="button">[ HAUPTMENÜ ]</button>
      <div class="ec-hint end-excerpt-hint">PROTOKOLLAUSZUG ZUM WEITERGEBEN. OHNE ZIELDATEN.</div>`;
    row.querySelector('#endAgain').addEventListener('click', () => onReplay && onReplay('again'));
    row.querySelector('#endMenu').addEventListener('click', () => onReplay && onReplay('menu'));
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
      // Clipboard access can be refused; then the text is shown,
      // selected, for copying by hand.
      const byHand = () => {
        let box = row.querySelector('.end-excerpt');
        if (!box) {
          box = document.createElement('textarea');
          box.className = 'end-excerpt';
          box.readOnly = true;
          box.rows = 7;
          box.setAttribute('aria-label', 'Protokollauszug');
          row.appendChild(box);
        }
        box.value = text;
        box.focus(); box.select();
        hint.textContent = 'MARKIERT — BITTE SELBST KOPIEREN.';
      };
      try { navigator.clipboard.writeText(text).then(done).catch(byHand); }
      catch (_) { byHand(); }
    });
    return row;
  }

  /* The excerpt never contains the coordinates, and a switched-off run
     does not say how it was switched off: these get passed around, and a
     secret ending explained in every second one is not a secret. */
  function excerptText() {
    const run = lastRun || { stability: 0, stats: {}, rank: RANKS[RANKS.length - 1] };
    const { stability, stats: st, rank } = run;
    const out = [rank.id === 'OFF' ? 'Pausenprotokoll — Kantine, Sektor 7C.'
                                   : 'Pausenprotokoll absolviert — Kantine, Sektor 7C.'];
    if (rank.id === 'OFF') {
      out.push('Bewertung: S. Zum Verfahren äußert sich die Anlage nicht.');
    } else {
      out.push(`Bewertung: ${rank.letter} · ${rank.name}`);
      out.push(`Pausenstabilität: ${stability} %`);
      out.push(`Unnötige Eingriffe: ${st.unnecessary || 0} · Verpasste Codes: ${st.missed || 0} · Eingriffe vor Zeugen: ${st.observed || 0}`);
      out.push(`Längste Ruheserie: ${st.bestStreak || 0}`);
      out.push(PASSING.indexOf(rank.id) >= 0
        ? 'Zieldaten: freigegeben.'
        : 'Zieldaten: nicht freigegeben. Wiederholung jederzeit möglich.');
    }
    out.push('Die Anlage bedankt sich für die Pause. Die nächste ist in sechs Stunden genehmigt.');
    out.push('Ende des Auszugs.');
    return out.join('\n');
  }

  /* Six hours, counting. Stops itself when the element leaves the page,
     so a replay never leaves a stray timer running. */
  let countdownTimer = null;
  function startCountdown(el) {
    stopCountdown();
    let left = 6 * 3600 - 1;                 // 05:59:59
    const paint = () => {
      const h = Math.floor(left / 3600);
      const m = Math.floor((left % 3600) / 60);
      const s = left % 60;
      el.textContent = [h, m, s].map(n => String(n).padStart(2, '0')).join(':');
    };
    paint();
    countdownTimer = setInterval(() => {
      if (!el.isConnected) { stopCountdown(); return; }
      if (left > 0) left--;
      paint();
    }, 1000);
  }
  function stopCountdown() {
    if (countdownTimer) clearInterval(countdownTimer);
    countdownTimer = null;
  }

  function setReplayHandler(fn) {
    onReplay = (kind) => { stopEnding(); stopCountdown(); fn(kind); };
  }

  /* Jump straight to the buttons at the end of the ending. */
  function skipEnding(poweredOff, rank) {
    stopEnding();
    const box = document.getElementById('endingLines');
    box.innerHTML = '';
    stopCountdown();
    PPDialogue.silence();
    const a = document.createElement('div');
    a.className = 'end-line dim visible';
    a.textContent = 'DIE KALIBRIERUNGSANLAGE';
    const b = document.createElement('div');
    b.className = 'end-line big visible';
    b.textContent = 'PAUSENPROTOKOLL';
    const c = document.createElement('div');
    c.className = 'end-line thanks visible';
    c.textContent = poweredOff ? 'Danke fürs Nichtstun. Wirklich diesmal.' : 'Danke fürs Nichtstun.';
    let co;
    if (poweredOff) {
      co = document.createElement('div');
      co.className = 'end-line end-coords ec-denied visible';
      co.innerHTML = '<div class="ec-label">ZIELDATEN NICHT FREIGEGEBEN</div>'
                   + '<div class="ec-denied-text">WER DIE ANLAGE ABSCHALTET, BEKOMMT KEINE KOORDINATEN.</div>';
    } else {
      co = coordBlock(rank);
      co.classList.add('visible');
    }
    [a, b, c, co, actionRow()].forEach(n => box.appendChild(n));
    document.getElementById('endAgain').focus();
  }

  return { show, rankFor, setReplayHandler, skipEnding, coordBlock, excerptText, RANKS, AWARDS };
})();

if (typeof window !== 'undefined') window.PPResults = PPResults;
