/**
 * ═══════════════════════════════════════════════════════════════
 * PAUSENPROTOKOLL — ROUND ENGINE
 * Team_Aperture
 *
 * Runs the rounds, renders messages, scores judgement calls, and
 * administers the final ten seconds.
 *
 * Scoring philosophy (brief §28): a mistake is never a restart. It
 * costs a little Pausenstabilität, produces the funniest line in the
 * script, and the run continues. Every run reaches the ending.
 * ═══════════════════════════════════════════════════════════════
 */

const PPGame = (() => {
  'use strict';

  const COST_UNNECESSARY = 5;   // pressed something that did not need pressing
  const COST_MISSED      = 8;   // let a genuine maintenance code expire
  const COST_OBSERVED    = 5;   // handled a genuine code while a witness watched
  const GAIN_CORRECT     = 2;   // handled a genuine one — a little credit back

  /* A calm streak. Every right call — a genuine code handled, a fake
     left alone, a closed or withdrawn code left alone — adds one; a
     wrong one ends it. Every fifth in a row hands back a single point
     of stability: the game rewarding the thing it is about, which is
     sustained, deliberate nothing. */
  const STREAK_BONUS_EVERY = 5;
  const STREAK_BONUS       = 1;
  const CLOSE_CALL_MS      = 1500;  // "KNAPP": handled with this little left

  const FINAL_SECONDS    = 10;

  let el = {};
  let rounds = [];
  let roundIndex = 0;
  let stability = 100;
  let stats = null;
  let timers = [];
  let live = [];              // cards currently on screen with a lifetime
  let rafId = null;
  let ruleVisible = false;
  let socialExplained = false;
  let running = false;
  let finished = false;        // the run has produced its result
  let cancelFinal = null;      // tears down the final calibration
  let runStart = 0;            // for the messages that count the break
  let lastInput = 0;           // for the one that counts YOUR inactivity
  let pendingLine = null;      // a remark waiting for a quiet moment
  let witness = null;          // { start, until, token } while one is in the room
  let witnessSeq = 0;

  /* ─── small helpers ───────────────────────────────────────────── */
  const now = () => performance.now();
  function after(ms, fn) { const t = setTimeout(fn, ms); timers.push(t); return t; }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }
  function reduced() {
    try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; }
    catch (_) { return false; }
  }
  /* ═══════════════════════════════════════════════════════════════
     HOW MANY MESSAGES MAY SHARE THE SCREEN

     Measured, not guessed. This used to be a function of window width,
     which was only ever a proxy: the constraint is how much room the
     feed actually has underneath it, and that depends on the monitor's
     height, the layout the screen picked, how tall the rule card has
     grown, and whether the dialogue strip is currently lying over the
     bottom of the screen. A 1024×768 window is wide enough to have
     scored three cards by the old rule and had space for one.

     So it asks. Whatever the layout is doing, the pile is capped at
     what fits — which is what makes "every button is reachable without
     scrolling" a property of the game rather than a set of constants
     that happened to hold last time it was measured.

     A genuine intervention is NEVER culled to make room; noise is
     dropped first, oldest first. The pile is never re-ordered to
     favour real codes either: position must mean nothing.
     ═══════════════════════════════════════════════════════════════ */
  /* An estimate, not a promise. The cap decides PACING — how busy the
     finale is allowed to look — while trimToFit() below is what
     actually guarantees every button stays reachable. Estimating with a
     compact card keeps the screen lively; if the cards turn out taller
     than this, the trim quietly takes one away. */
  const CARD_ROOM = 132;
  function cardCap() {
    let room = 0;
    try {
      const feedTop = el.feed.getBoundingClientRect().top;
      const screen  = document.getElementById('deckScreen');
      const bottom  = screen ? screen.getBoundingClientRect().bottom : window.innerHeight;
      const dlg = parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue('--dlg-h')) || 0;
      room = bottom - dlg - feedTop;
    } catch (_) { room = 0; }
    if (!room) return 2;                       // measurement failed: be careful
    return Math.max(1, Math.min(4, Math.floor(room / CARD_ROOM)));
  }

  function freshStats() {
    return {
      unnecessary: 0,       // buttons pressed that did not need pressing
      correct: 0,           // genuine interventions handled
      missed: 0,            // genuine interventions ignored
      coffeeLost: 0,
      social: 0,            // times the player was decent to R-3MI
      fakesOffered: 0,      // how many unnecessary buttons were ever offered
      finalResets: 0,
      poweredOff: false,   // the monitor was switched off mid-break
      streak: 0,            // right calls in a row, right now
      bestStreak: 0,        // the longest run of them
      fastest: 0,           // quickest genuine code, ms (0 = none yet)
      observed: 0,          // genuine codes handled while a witness watched
    };
  }

  /* ═══ SET-UP ════════════════════════════════════════════════════ */
  function init() {
    el.shell    = document.getElementById('gameShell');
    el.feed     = document.getElementById('feed');
    el.feedIdle = document.getElementById('feedIdle');
    el.banner   = document.getElementById('feedBanner');
    el.roundNm  = document.getElementById('roundName');
    el.clock    = document.getElementById('roundClock');
    el.stabVal  = document.getElementById('stabValue');
    el.stabFill = document.getElementById('stabFill');
    el.stabDelta= document.getElementById('stabDelta');
    el.ruleCard = document.getElementById('ruleCard');
    el.ruleSoc  = document.getElementById('ruleSocial');
    el.rules    = {
      ERLEDIGT:   document.getElementById('ruleErledigt'),
      HALTEN:     document.getElementById('ruleHalten'),
      WIDERRUFEN: document.getElementById('ruleWiderruf'),
      SOZIAL:     document.getElementById('ruleSocial'),
      ZEUGE:      document.getElementById('ruleZeuge'),
    };
    el.live     = document.getElementById('liveRegion');
    el.streak   = document.getElementById('streak');
    el.streakN  = document.getElementById('streakN');
    el.streakL  = document.getElementById('streakLabel');
    el.fx       = document.getElementById('screenFx');
    el.rCard    = document.getElementById('roundCard');
    el.crew     = document.getElementById('deckCrew');
    el.mug      = document.getElementById('deskMug');
    el.mDrain   = document.getElementById('witnessDrain');

    // Anything the player does, anywhere, counts as input. One of the
    // facility's messages reads this back to them.
    const touched = () => { lastInput = now(); };
    document.addEventListener('pointerdown', touched, true);
    document.addEventListener('keydown', touched, true);

    // The dialogue strip just came up (or went down) over the bottom of
    // the screen. Re-fit immediately: the periodic check is a quarter of
    // a second away, and for that quarter-second a button could sit
    // under the strip.
    window.addEventListener('pp:space', () => { if (running) trimToFit(); });
  }

  /* ═══════════════════════════════════════════════════════════════
     SAYING A THING ONCE
     A reaction can be a plain list of lines, or a list OF lists — a
     pool of alternatives. Several messages now appear more than once
     in a run, and hearing R-3MI deliver the identical protest about
     the identical fridge twice is worse than hearing nothing.
     Variants are handed out unused-first, so a repeat is always a
     different line until the pool runs dry.
     ═══════════════════════════════════════════════════════════════ */
  const spoken = new Map();     // pool identity -> Set of used indices

  function say(spec, key) {
    if (!spec || !spec.length) return;
    let lines = spec;
    if (Array.isArray(spec[0])) {
      const id = key || spec;
      let used = spoken.get(id);
      if (!used || used.size >= spec.length) { used = new Set(); spoken.set(id, used); }
      const free = spec.map((_, i) => i).filter(i => !used.has(i));
      const pick = free[Math.floor(Math.random() * free.length)];
      used.add(pick);
      lines = spec[pick];
    }
    PPDialogue.say(lines, { auto: true });
  }

  function announce(msg) {
    // Status changes reach a screen reader without stealing focus.
    if (!el.live) return;
    el.live.textContent = '';
    setTimeout(() => { el.live.textContent = msg; }, 40);
  }

  /* ═══ START / RESUME ════════════════════════════════════════════ */
  function start(resume) {
    rounds = PPEvents.rounds();
    PPEvents.verify();

    finished = false;
    cancelFinal = null;

    if (resume && resume.round > 0) {
      roundIndex = Math.min(resume.round, rounds.length - 1);
      stability  = typeof resume.stability === 'number' ? resume.stability : 100;
      stats      = { ...freshStats(), ...(resume.stats || {}) };
    } else {
      roundIndex = 0;
      stability  = 100;
      stats      = freshStats();
    }
    socialExplained = false;
    spoken.clear();
    pendingLine = null;
    endWitness(true);
    runStart = now();
    lastInput = now();
    stats.streak = stats.streak || 0;
    stats.bestStreak = stats.bestStreak || 0;
    paintStreak();
    desk('reset');

    // Which rules are on the board is RUN state, so it is set here for
    // every start — a replay used to inherit the previous run's rules
    // and hand the player round 5's board in round 0, and a resumed run
    // used to lose rules it had already been taught.
    applyRuleState(roundIndex);
    running = true;
    paintStability(0);
    PPAudio.hum.start();
    startLifeLoop();
    runRound(roundIndex);
  }

  /* ═══ ROUNDS ════════════════════════════════════════════════════ */
  function runRound(i) {
    if (!running) return;
    roundIndex = i;
    const r = rounds[i];
    if (!r) { beginFinalTest(); return; }

    PPState.saveRun({ round: i, stability, stats });

    // Number and name are separate so a narrow screen can drop the name:
    // "RUNDE 04" is what the player needs, "DARSTELLUNGSTEST" is flavour,
    // and wrapped over three lines the flavour was pushing the messages
    // themselves off the bottom of a small phone.
    el.roundNm.innerHTML = '';
    const num = document.createElement('span');
    num.className = 'rn-num';
    num.textContent = `RUNDE ${String(i).padStart(2, '0')}`;
    const nm = document.createElement('span');
    nm.className = 'rn-name';
    nm.textContent = ` // ${r.name}`;
    el.roundNm.appendChild(num);
    el.roundNm.appendChild(nm);
    el.banner.textContent  = r.banner || '';
    roundCard(i, r);
    // The title band is decoration and hidden from assistive technology;
    // the round itself is not.
    announce(`Runde ${i}: ${r.name}.${r.tagline ? ' ' + r.tagline : ''}`);

    const started = now();
    const tickClock = () => {
      if (!running) return;
      const left = Math.max(0, r.duration - (now() - started));
      const s = Math.ceil(left / 1000);
      el.clock.textContent = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
      if (left > 0) after(200, tickClock);
    };
    tickClock();

    (r.script || []).forEach(step => {
      after(step.t, () => {
        if (!running) return;
        if (step.ev)  spawn(step.ev);
        if (step.say) PPDialogue.say(step.say, { auto: true });
        if (step.do === 'ruleCard') showRuleCard();
        if (step.rule) revealRule(step.rule);
        if (step.witness) startWitness(step.witness);
      });
    });

    after(r.duration, () => {
      if (!running) return;
      endRound(i);
    });
  }

  function endRound(i) {
    // Anything still on screen resolves on its own terms before the
    // next round starts: an ignored fake was ignored correctly, an
    // ignored maintenance code was missed.
    endWitness(true);
    live.slice().forEach(c => resolveExpiry(c));
    after(900, () => running && runRound(i + 1));
  }

  /* Which rules a given round has already been taught. Resuming at
     round 5 must show everything rounds 2 to 4 established, and
     starting again must show none of it. */
  const RULE_ROUND = { ERLEDIGT: 3, HALTEN: 4, WIDERRUFEN: 5, SOZIAL: 4, ZEUGE: 6 };

  function applyRuleState(round) {
    ruleVisible = round >= 2;
    el.ruleCard.classList.toggle('hidden', !ruleVisible);
    Object.keys(el.rules).forEach(key => {
      const li = el.rules[key];
      if (!li) return;
      const on = round >= RULE_ROUND[key];
      li.classList.toggle('hidden', !on);
      li.classList.remove('fresh');
    });
    socialExplained = round >= RULE_ROUND.SOZIAL;
  }

  /* The facility adds a rule. Always BEFORE the round that tests it,
     never during — a rule the player meets for the first time as a
     penalty is a gotcha, and this game does not do those. */
  const RULE_TEXT = {
    ERLEDIGT:   'ERGÄNZUNG: EIN CODE MIT DEM BUCHSTABEN E IST BEREITS BEARBEITET. KEIN EINGRIFF.',
    HALTEN:     'ERGÄNZUNG: EIN CODE MIT DEM BUCHSTABEN H ERFORDERT DAUERHAFTEN KONTAKT. NICHT ANTIPPEN — HALTEN.',
    WIDERRUFEN: 'ERGÄNZUNG: EIN CODE MIT DEM BUCHSTABEN W WIDERRUFT EINEN FRÜHEREN CODE. KEIN EINGRIFF.',
    ZEUGE:      'ERGÄNZUNG: SOLANGE EINE NICHT EINGEWEIHTE PERSON IN DER KANTINE IST, WIRD NICHTS ANGEFASST, AUCH KEIN CODE. DANACH EINGREIFEN.',
  };
  function revealRule(key) {
    const li = el.rules[key];
    if (!li || !li.classList.contains('hidden')) return;
    showRuleCard();
    li.classList.remove('hidden');
    li.classList.add('fresh');
    trimToFit();                      // the rule card just grew a line
    PPAudio.klonk();
    announce('Neue Sicherheitsregel: ' + (RULE_TEXT[key] || key));
  }

  function showRuleCard() {
    if (ruleVisible) return;
    ruleVisible = true;
    el.ruleCard.classList.remove('hidden');
    trimToFit();
    PPAudio.klonk();                          // a rule is a physical placard
    announce('Sicherheitsregel eingeblendet: Ein Anlagencode N gefolgt von zwei Ziffern bedeutet, Eingriff erforderlich. Meldungen ohne Code sind nur informativ.');
  }

  /* ═══ MESSAGES ══════════════════════════════════════════════════ */
  function spawn(ev) {
    if (!running) return;

    if (ev.cat === 'DISTRACTION') stats.fakesOffered++;
    if (ev.cat === 'SPECIAL' && !socialExplained) {
      socialExplained = true;
      revealRule('SOZIAL');
    }

    // Keep the screen usable. Every card counts against the cap —
    // including pure INFO, which has no button but takes just as much
    // vertical room and was perfectly capable of pushing a genuine
    // code's button off the bottom of a phone.
    // A genuine intervention is NEVER culled: it always gets its full
    // lifetime, on any screen size. Noise is dropped before anything
    // the player could act on, oldest first.
    while (live.filter(c => !c.resolved).length >= cardCap()) {
      const open = live.filter(c => !c.resolved);
      const victim = open.find(c => c.ev.cat === 'INFO')
                  || open.find(c => c.ev.cat !== 'INTERVENTION');
      if (!victim) break;
      resolveExpiry(victim, true);
    }

    // A revocation is not a message you act on — it acts on one that is
    // already up. Find the live code it names and stand it down.
    if (ev.cat === 'REVOKE') {
      const target = live.find(c => !c.resolved && c.ev.cat === 'INTERVENTION' && c.ev.code === ev.target);
      if (target) {
        target.revoked = true;
        target.node.classList.add('revoked');
        if (target.action) {
          target.action.textContent = '[ NICHT MEHR ERFORDERLICH ]';
          target.action.classList.remove('bait');
        }
        announce(ev.target + ' widerrufen. Kein Eingriff mehr erforderlich.');
      }
    }

    const card = render(ev);
    el.feed.prepend(card.node);
    el.feedIdle.classList.add('hidden');

    if (ev.cat === 'INTERVENTION')      PPAudio.maintenance();
    else if (ev.tone === 'crit')        PPAudio.alarm();
    else                                PPAudio.notify();

    // Tracked whether or not it has a button: the lifetime loop expires
    // it, and the cap above counts it.
    card.born = now();
    card.life = ev.life || (ev.action ? 7500 : 6500);
    // A genuine code that turns up while someone is watching always
    // outlives them by a clear margin. The scripts are written that way
    // and verify() checks it; this makes it true whatever the timers do.
    if (witness && ev.cat === 'INTERVENTION') {
      card.life = Math.max(card.life, witness.until - card.born + PPEvents.WITNESS_GRACE + 500);
    }
    live.push(card);
    paintLive(card, card.born);

    announce(`${ev.chip ? ev.chip + ': ' : ''}${ev.head}`);

    // Check the fit now rather than waiting for the next tick: the
    // quarter-second between a spawn and the periodic trim was long
    // enough for a freshly arrived card to sit below the fold.
    trimToFit();
  }

  function render(ev) {
    const node = document.createElement('article');
    node.className = `evt tone-${ev.tone || 'quiet'}`;
    node.setAttribute('role', 'listitem');

    if (ev.tone === 'crit') {
      const glow = document.createElement('div');
      glow.className = 'evt-glow';
      node.appendChild(glow);
    }

    const top = document.createElement('div');
    top.className = 'evt-top';

    const chip = document.createElement('span');
    chip.className = 'evt-chip';
    chip.textContent = ev.chip || 'MELDUNG';
    top.appendChild(chip);

    const head = document.createElement('h3');
    head.className = 'evt-head';
    head.textContent = ev.head;
    top.appendChild(head);
    node.appendChild(top);

    let bodyEl = null;
    if (ev.body || ev.live) {
      bodyEl = document.createElement('p');
      bodyEl.className = 'evt-body';
      bodyEl.textContent = ev.body || '';
      node.appendChild(bodyEl);
    }

    const card = { node, ev, resolved: false, action: null, bar: null, bodyEl };

    if (ev.action) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'evt-action';
      // Bait pulses on fakes and on R-3MI's suggestions. Never on a
      // genuine code — the real ones must be able to look boring.
      if (ev.cat === 'DISTRACTION' && (ev.tone === 'crit' || ev.tone === 'r3mi')) btn.classList.add('bait');
      btn.textContent = ev.action;
      if (ev.hold) btn.classList.add('needs-hold');
      // The screen reader hears exactly what the screen shows: the chip
      // and the headline. No more, no less.
      btn.setAttribute('aria-label', `${ev.action.replace(/[[\]]/g, '').trim()} — ${ev.chip}: ${ev.head}`);
      if (ev.hold) attachHold(btn, card);
      else btn.addEventListener('click', () => press(card));
      node.appendChild(btn);
      card.action = btn;

      if (ev.hold) {
        const hint = document.createElement('div');
        hint.className = 'evt-holdhint';
        hint.setAttribute('role', 'status');
        node.appendChild(hint);
      }

      const bar = document.createElement('div');
      bar.className = 'evt-life';
      node.appendChild(bar);
      card.bar = bar;
    }

    return card;
  }

  /* ═══════════════════════════════════════════════════════════════
     HOLD TO CONFIRM
     Some maintenance codes want sustained contact rather than a tap —
     the facility's idea of making sure you meant it. Same construction
     as the monitor's power switch: the hit target never moves, only
     the fill inside it grows.
     A tap that is too short is NOT punished. It reports what it wanted
     and lets the player try again, because the first time anyone meets
     this the correct instinct is to tap.
     ═══════════════════════════════════════════════════════════════ */
  const HOLD_MS = 800;

  function attachHold(btn, card) {
    let raf = null, from = 0, active = false;

    const stop = () => {
      active = false;
      if (raf) cancelAnimationFrame(raf);
      raf = null;
      btn.classList.remove('holding');
      btn.style.setProperty('--hold', '0%');
    };

    const tick = () => {
      if (!active) return;
      const p = Math.min(1, (now() - from) / HOLD_MS);
      btn.style.setProperty('--hold', (p * 100).toFixed(1) + '%');
      if (p >= 1) { const began = from; stop(); press(card, began); return; }
      raf = requestAnimationFrame(tick);
    };

    // Where the finger started, so a hold survives the small drift that
    // every real thumb produces over 800ms.
    let ox = 0, oy = 0;
    const SLOP = 44;

    const begin = (e) => {
      if (card.resolved || active) return;
      if (e && e.preventDefault) e.preventDefault();
      active = true;
      from = now();
      ox = e && e.clientX != null ? e.clientX : 0;
      oy = e && e.clientY != null ? e.clientY : 0;
      btn.classList.add('holding');
      try { if (e && e.pointerId != null) btn.setPointerCapture(e.pointerId); } catch (_) {}
      tick();
    };

    const end = () => {
      if (!active) return;
      const held = now() - from;
      stop();
      if (held < HOLD_MS && !card.resolved) {
        const note = card.node.querySelector('.evt-holdhint');
        if (note) {
          note.textContent = 'HALTEN — NICHT ANTIPPEN.';
          setTimeout(() => { if (note.isConnected) note.textContent = ''; }, 1600);
        }
        PPAudio.tone({ freq: 300, type: 'square', dur: 0.05, vol: 0.07 });
      }
    };

    btn.addEventListener('pointerdown', begin);
    btn.addEventListener('pointerup', end);
    btn.addEventListener('pointercancel', stop);
    // Distance, not boundaries. `pointerleave` used to cancel the hold,
    // which on a phone meant a couple of millimetres of thumb drift lost
    // the press — and with pointer capture it fired even though the
    // events were still ours.
    btn.addEventListener('pointermove', (e) => {
      if (!active || e.clientX == null) return;
      if (Math.hypot(e.clientX - ox, e.clientY - oy) > SLOP) stop();
    });
    btn.addEventListener('keydown', e => {
      if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) begin(e);
    });
    btn.addEventListener('keyup', e => { if (e.key === 'Enter' || e.key === ' ') end(); });
    btn.addEventListener('blur', stop);
    btn.addEventListener('click', e => e.preventDefault());
  }

  /* ═══════════════════════════════════════════════════════════════
     KEEPING THE PILE INSIDE THE SCREEN

     The cap decides how many cards may arrive. It cannot decide what
     happens afterwards: the rule card grows a line when a rule is
     taught, the dialogue strip slides up over the bottom of the screen,
     someone resizes the window. Each of those shrinks the room under a
     pile that already fitted when it was built.

     So the pile is also checked continuously, and trimmed the moment
     its lowest button falls past what is reachable. Noise goes first,
     oldest first; a genuine code is never culled, it is what the
     culling is protecting. This is what turns "every button is
     reachable without scrolling" from a measurement into an invariant.
     ═══════════════════════════════════════════════════════════════ */
  function roomLimit() {
    try {
      const screen = document.getElementById('deckScreen');
      const bottom = screen ? screen.getBoundingClientRect().bottom : window.innerHeight;
      const dlg = parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue('--dlg-h')) || 0;
      return bottom - dlg;
    } catch (_) { return window.innerHeight; }
  }

  function trimToFit() {
    const limit = roomLimit();

    const lowestLive = () => {
      let low = 0;
      live.forEach(c => {
        if (c.resolved) return;
        const r = (c.action || c.node).getBoundingClientRect();
        if (r.height && r.bottom > low) low = r.bottom;
      });
      return low;
    };

    for (let guard = 0; guard < 6; guard++) {
      const low = lowestLive();
      if (!low || low <= limit + 1) return;

      // A card that has been resolved is a receipt; a card that is still
      // live is a decision. Receipts yield first — and they were the
      // whole problem: they leave `live` the moment they resolve, so
      // nothing was culling them, and on a short screen a single stale
      // receipt was enough to push the one card that mattered off the
      // bottom of the monitor.
      const stale = el.feed.querySelector('.evt.resolved');
      if (stale) { stale.remove(); continue; }

      const open = live.filter(c => !c.resolved);
      if (open.length < 2) return;                   // one live card always stays
      const victim = open.find(c => c.ev.cat === 'INFO')
                  || open.find(c => c.ev.cat !== 'INTERVENTION');
      if (!victim) return;                           // only real codes left
      resolveExpiry(victim, true);
    }
  }

  /* ─── the lifetime bars, one loop for all of them ─────────────── */
  function startLifeLoop() {
    if (rafId) return;
    let lastTrim = 0;
    const step = () => {
      const t = now();
      live.slice().forEach(c => {
        if (c.resolved) return;
        const p = Math.min(1, (t - c.born) / c.life);
        if (c.bar) c.bar.style.transform = `scaleX(${1 - p})`;
        if (p >= 1) resolveExpiry(c);
      });
      // Reading layout every frame would be wasteful; four times a
      // second is far faster than anything that changes the layout.
      if (t - lastTrim > 250) {
        lastTrim = t;
        live.forEach(c => { if (!c.resolved) paintLive(c, t); });
        trimToFit();                  // after, so a body that grew a line is caught
        flushPendingLine(t);
      }
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
  }
  function stopLifeLoop() {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null;
  }

  /* A live message re-reads its body. Only written when it changed, so
     a screen reader is not handed the same sentence four times a second
     and layout is not dirtied for nothing. */
  function paintLive(card, t) {
    if (!card.ev.live || !card.bodyEl) return false;
    const elapsed = Math.max(0, t - card.born);
    const text = card.ev.live({
      left: Math.max(0, card.life - elapsed), elapsed, life: card.life,
      idle: Math.max(0, t - lastInput), run: Math.max(0, t - runStart),
    });
    if (card.bodyEl.textContent === text) return false;
    card.bodyEl.textContent = text;
    return true;
  }

  /* ═══ THE CALM STREAK ═══════════════════════════════════════════
     Returns the stability bonus this call earned, so the caller can
     fold it into the one number it shows the player. */
  function judge(ok) {
    if (!ok) {
      const lost = stats.streak;
      stats.streak = 0;
      paintStreak(lost >= 3 ? 'lost' : '');
      return 0;
    }
    stats.streak++;
    if (stats.streak > stats.bestStreak) stats.bestStreak = stats.streak;
    const milestone = stats.streak % STREAK_BONUS_EVERY === 0;
    paintStreak(milestone ? 'milestone' : 'up');
    if (!milestone) return 0;
    announce(`Ruheserie ${stats.streak}. Pausenstabilität plus ${STREAK_BONUS} Prozent.`);
    remark(stats.streak);
    fx('calm');
    return STREAK_BONUS;
  }

  function paintStreak(kind) {
    if (!el.streak) return;
    el.streakN.textContent = String(stats ? stats.streak : 0);
    el.streak.classList.toggle('hot', !!stats && stats.streak >= 10);
    // Not colour alone: losing a streak changes the WORD, not just the hue.
    el.streakL.textContent = kind === 'lost' ? 'VERLOREN' : 'RUHESERIE';
    ['up', 'milestone', 'lost'].forEach(k => el.streak.classList.remove(k));
    if (!kind || reduced()) return;
    void el.streak.offsetWidth;                    // restart the animation
    el.streak.classList.add(kind);
    if (kind === 'lost') after(1600, () => {
      el.streakL.textContent = 'RUHESERIE';
      el.streak.classList.remove('lost');
    });
  }

  /* The units notice a streak — but never talk over something that is
     already being said. The remark waits for a quiet moment and gives
     up after a few seconds, because a compliment about a streak that
     has since ended is worse than none. */
  const REMARKS = {
    5:  [ [ { speaker: 'R-3MI', text: '„Ich tue gerade sehr erfolgreich nichts.“' },
            { speaker: 'V-TGM', text: 'Do not announce it. It ruins it.', sub: 'Nicht ansagen. Das ruiniert es.' } ],
          [ { speaker: 'V-TGM', text: 'Five in a row. Keep your hands where they are.', sub: 'Fünf am Stück. Hände bleiben, wo sie sind.' } ] ],
    10: [ [ { speaker: 'V-TGM', text: 'Ten in a row. I am almost proud.', sub: 'Zehn am Stück. Ich bin fast stolz.' },
            { speaker: 'R-3MI', text: '„Fast?“' } ] ],
    15: [ [ { speaker: 'R-3MI', text: '„Ist das … Entspannung? Fühlt sich das so an?“' },
            { speaker: 'V-TGM', text: 'Do not touch it.', sub: 'Nicht anfassen.' } ] ],
    20: [ [ { speaker: 'SYSTEM', text: 'RUHESERIE: 20. DIE ANLAGE IST IRRITIERT.' },
            { speaker: 'V-TGM', text: 'Good.', sub: 'Gut.' } ] ],
    30: [ [ { speaker: 'R-3MI', text: '„Ich habe vergessen, wie Knöpfe funktionieren.“' },
            { speaker: 'V-TGM', text: 'Finally.', sub: 'Endlich.' } ] ],
    40: [ [ { speaker: 'SYSTEM', text: 'RUHESERIE: 40. VERDACHT AUF ERHOLUNG.' },
            { speaker: 'R-3MI', text: '„Ist das schlimm?“' },
            { speaker: 'V-TGM', text: 'For her.', sub: 'Für sie.' } ] ],
  };
  function remark(n) {
    if (REMARKS[n]) queueLine(REMARKS[n], 'streak' + n, 6000);
  }
  function queueLine(pool, key, ttl) {
    pendingLine = { pool, key, until: now() + ttl };
    flushPendingLine(now());
  }
  function flushPendingLine(t) {
    if (!pendingLine) return;
    if (t > pendingLine.until) { pendingLine = null; return; }
    if (PPDialogue.isBusy()) return;
    const p = pendingLine;
    pendingLine = null;
    say(p.pool, p.key);
  }

  /* ═══ FEEDBACK ON THE GLASS ═════════════════════════════════════
     A wash of colour at the edges of the screen when a call lands. It
     is a layer of its own, above the interface and below the glass —
     .deck-screen itself is never transformed or animated, because its
     transform is what holds every fixed layer inside the monitor, and
     no button underneath ever moves. Every outcome is also written in
     the card's verdict, so this is emphasis, never information. */
  function fx(kind) {
    if (!el.fx || reduced()) return;
    el.fx.className = 'screen-fx';
    void el.fx.offsetWidth;
    el.fx.classList.add('fx-' + kind);
  }

  /* The desk in front of the monitor: two units and a mug. */
  function desk(what) {
    if (el.crew) {
      if (what === 'oops' || what === 'yay') {
        el.crew.dataset.mood = what;
        after(1300, () => { if (el.crew.dataset.mood === what) delete el.crew.dataset.mood; });
      }
      if (what === 'reset') { delete el.crew.dataset.mood; el.crew.classList.remove('at-ease'); }
      if (what === 'ease') el.crew.classList.add('at-ease');
    }
    if (el.mug) {
      if (what === 'reset') el.mug.classList.remove('spilled', 'saved', 'refill');
      if (what === 'spill') {
        el.mug.classList.remove('saved', 'refill');
        el.mug.classList.add('spilled');
        // Somebody gets a fresh one. The desk is ready for the next loss.
        setTimeout(() => {
          if (!el.mug.classList.contains('spilled')) return;
          el.mug.classList.remove('spilled');
          el.mug.classList.add('refill');
        }, 7000);
      }
      if (what === 'save') {
        el.mug.classList.remove('saved');
        void el.mug.offsetWidth;
        el.mug.classList.add('saved');
      }
    }
  }

  /* ═══ ROUND TITLE ═══════════════════════════════════════════════
     A band across the middle of the screen as each round starts. It
     never takes a click (pointer-events: none) and it is gone long
     before the first message of any round asks for anything. */
  function roundCard(i, r) {
    if (!el.rCard) return;
    el.rCard.querySelector('.rc-num').textContent  = `RUNDE ${String(i).padStart(2, '0')}`;
    el.rCard.querySelector('.rc-name').textContent = r.name;
    el.rCard.querySelector('.rc-tag').textContent  = r.tagline || '';
    el.rCard.classList.remove('hidden', 'leaving');
    void el.rCard.offsetWidth;
    el.rCard.classList.add('showing');
    after(reduced() ? 1600 : 1900, () => el.rCard.classList.add('leaving'));
    after(reduced() ? 1650 : 2350, hideRoundCard);
  }
  function hideRoundCard() {
    if (!el.rCard) return;
    el.rCard.classList.remove('showing', 'leaving');
    el.rCard.classList.add('hidden');
  }

  /* ═══ THE WITNESS ════════════════════════════════════════════════
     Someone who is not in on it walks into the cafeteria. The whole
     interface says so in words — the system bar, the rule card, the
     announcement — and the glass takes on a faint warm edge as emphasis.
     Nothing about any button changes: a button that greyed itself out
     would be doing the player's waiting for them. */
  function startWitness(ms) {
    const t = now();
    const token = ++witnessSeq;
    witness = { start: t, until: t + ms, token };
    document.documentElement.style.setProperty('--witness-ms', ms + 'ms');
    document.body.classList.add('witness');
    if (el.mDrain) { el.mDrain.classList.remove('run'); void el.mDrain.offsetWidth; el.mDrain.classList.add('run'); }
    announce('Jemand ist in der Kantine. Nichts anfassen, auch keinen Code.');
    try { PPAudio.witness(true); } catch (_) {}
    queueLine(PPEvents.WITNESS.arrive, 'witness-in', 3000);
    after(ms, () => { if (witness && witness.token === token) endWitness(false); });
  }

  /* `quiet`: the round or the run ended under them — no farewell. */
  function endWitness(quiet) {
    if (!witness) return;
    witness = null;
    document.body.classList.remove('witness');
    if (el.mDrain) el.mDrain.classList.remove('run');
    if (quiet) return;
    announce('Die Person ist gegangen. Eingreifen wieder möglich.');
    try { PPAudio.witness(false); } catch (_) {}
    queueLine(PPEvents.WITNESS.leave, 'witness-out', 2500);
  }

  function observed(card) {
    stats.observed = (stats.observed || 0) + 1;
    judge(false);
    adjust(-COST_OBSERVED, 'BEOBACHTET');
    note(card, 'BEOBACHTET — WARTEN, BIS NIEMAND MEHR ZUSIEHT.');
    fx('bad'); desk('oops');
    PPAudio.wrong();
    announce(`Beobachtet. Pausenstabilität minus ${COST_OBSERVED} Prozent. Warten, bis niemand mehr zusieht.`);
    say(PPEvents.WITNESS.observed, 'observed');
  }

  /* A short note under a card that stays open. Hold codes already carry
     a line for this; anything else gets one only once it needs it, so
     no card is ever taller than another before the player has acted. */
  function note(card, text) {
    let n = card.node.querySelector('.evt-holdhint');
    if (!n) {
      n = document.createElement('div');
      n.className = 'evt-holdhint';
      n.setAttribute('role', 'status');
      card.node.insertBefore(n, card.bar || null);
    }
    n.textContent = text;
    trimToFit();
    setTimeout(() => { if (n.isConnected && n.textContent === text) n.textContent = ''; }, 2600);
  }

  const fmtSec = ms => (ms / 1000).toFixed(1).replace('.', ',');

  /* ═══ JUDGEMENT ═════════════════════════════════════════════════ */
  function press(card, startedAt) {
    if (card.resolved || !running) return;
    const ev = card.ev;

    // A genuine code handled in front of a witness. Judged from when the
    // action BEGAN: a hold started before anyone walked in is not caught
    // by them walking in half way through it. The code stays open — the
    // job still needs doing, just not now.
    const began = startedAt || now();
    if (witness && began >= witness.start && ev.cat === 'INTERVENTION' && !card.revoked) {
      observed(card);
      return;
    }

    // A code that was already closed, or has since been revoked, is a
    // code that needs nothing. Pressing it is work like any other.
    if (ev.cat === 'CLOSED' || card.revoked) {
      card.resolved = true;
      detach(card);
      if (card.action) card.action.disabled = true;
      stats.unnecessary++;
      judge(false);
      adjust(-COST_UNNECESSARY);
      verdict(card, 'bad', `KEIN EINGRIFF ERFORDERLICH. −${COST_UNNECESSARY} %`);
      fx('bad'); desk('oops');
      PPAudio.wrong();
      announce(`Kein Eingriff erforderlich. Pausenstabilität minus ${COST_UNNECESSARY} Prozent.`);
      say(ev.onAct, ev.id || ev.code);
      fade(card.node, 3200);
      return;
    }

    card.resolved = true;
    detach(card);
    if (card.action) card.action.disabled = true;

    if (ev.cat === 'INTERVENTION') {
      stats.correct++;
      // Reaction time: from the moment the card appeared to the moment
      // the decision was made — for a held code, the start of the hold.
      const t = now();
      const rt = Math.max(0, t - card.born - (ev.hold ? HOLD_MS : 0));
      const close = card.life - (t - card.born) < CLOSE_CALL_MS;
      if (!stats.fastest || rt < stats.fastest) stats.fastest = Math.round(rt);
      const bonus = judge(true);
      adjust(+GAIN_CORRECT + bonus, bonus ? 'RUHEBONUS' : '');
      verdict(card, 'ok', `INTERVENTION KORREKT · ${fmtSec(rt)} S${close ? ' · KNAPP' : ''}`);
      fx('good'); desk('yay');
      if (ev.missCoffee) desk('save');
      if (ev.klonk) PPAudio.klonk(); else PPAudio.good();
      announce(`Intervention korrekt. ${fmtSec(rt)} Sekunden.`);
      say(ev.onAct, ev.id);

    } else if (ev.cat === 'SPECIAL') {
      stats.social++;
      verdict(card, 'neut', 'ZWISCHENMENSCHLICH. NICHT ALS ARBEIT GEWERTET.');
      PPAudio.good();
      announce('Nicht als Arbeit gewertet. Keine Auswirkung.');
      say(ev.onAct, ev.id);

    } else {
      stats.unnecessary++;
      judge(false);
      adjust(-COST_UNNECESSARY);
      verdict(card, 'bad', `UNNÖTIGE ARBEIT ERKANNT. −${COST_UNNECESSARY} %`);
      fx('bad'); desk('oops');
      PPAudio.wrong();
      announce(`Unnötige Arbeit erkannt. Pausenstabilität minus ${COST_UNNECESSARY} Prozent.`);
      say(ev.onAct, ev.id || ev.head);
    }

    fade(card.node, 3200);
  }

  /* A message that ran out its clock. `culled` means the screen was
     full and this one was pushed off — only ever a message that was
     safe to ignore anyway, so the outcome is identical. */
  function resolveExpiry(card, culled) {
    if (card.resolved) return;
    card.resolved = true;
    detach(card);
    const ev = card.ev;
    if (card.action) card.action.disabled = true;

    // Pure information: nothing was ever required, so it simply goes.
    // It still gets the .resolved class — the class is what marks a card
    // as no longer live, for styling and for anything counting the pile.
    if (ev.cat === 'INFO') {
      card.node.classList.add('resolved');
      fade(card.node, culled ? 300 : 0);
      return;
    }

    // A closed or revoked code expiring is the right outcome.
    if (ev.cat === 'CLOSED' || card.revoked) {
      const bonus = judge(true);
      if (bonus) adjust(bonus, 'RUHEBONUS');
      verdict(card, 'ok', 'KEIN EINGRIFF ERKANNT. KORREKT.');
      if (!culled) say(ev.onIgnore);
      fade(card.node, culled ? 400 : 2600);
      return;
    }
    if (ev.cat === 'REVOKE') {          // the notice itself just goes
      card.node.classList.add('resolved');
      fade(card.node, culled ? 300 : 1400);
      return;
    }

    if (ev.cat === 'INTERVENTION') {
      stats.missed++;
      judge(false);
      adjust(-COST_MISSED);
      verdict(card, 'bad', `${ev.code} NICHT BEARBEITET. −${COST_MISSED} %`);
      fx('bad'); desk('oops');
      if (ev.missCoffee) { stats.coffeeLost++; PPAudio.spill(); desk('spill'); }
      else PPAudio.wrong();
      announce(`${ev.code} nicht bearbeitet. Pausenstabilität minus ${COST_MISSED} Prozent.`);
      say(ev.onMiss, ev.id);

    } else if (ev.cat === 'SPECIAL') {
      verdict(card, 'neut', 'KEIN EINGRIFF. FOLGENLOS.');
      if (!culled) say(ev.onIgnore, ev.id);

    } else {
      // A fake left alone. Culled ones count too: they were resisted for
      // as long as they were up, and counting them keeps a streak the
      // same length on a phone as on a desktop.
      const bonus = judge(true);
      if (bonus) adjust(bonus, 'RUHEBONUS');
      verdict(card, 'ok', 'KEIN EINGRIFF ERKANNT. KORREKT.');
      if (!culled) say(ev.onIgnore, ev.id || ev.head);
    }

    fade(card.node, culled ? 400 : 2600);
  }

  function detach(card) {
    const i = live.indexOf(card);
    if (i >= 0) live.splice(i, 1);
    if (card.bar) card.bar.style.transform = 'scaleX(0)';
  }

  function verdict(card, kind, text) {
    card.node.classList.add('resolved');
    const v = document.createElement('div');
    v.className = `evt-verdict ${kind}`;
    v.textContent = text;
    card.node.appendChild(v);
  }

  function fade(node, delay) {
    after(delay || 0, () => {
      node.classList.add('leaving');
      after(reduced() ? 0 : 300, () => {
        node.remove();
        if (!el.feed.querySelector('.evt')) el.feedIdle.classList.remove('hidden');
      });
    });
  }

  /* ═══ STABILITY ═════════════════════════════════════════════════ */
  let deltaSeq = 0;
  function adjust(delta, label) {
    stability = Math.max(0, Math.min(100, stability + delta));
    paintStability(delta, label);
  }

  function paintStability(delta, label) {
    el.stabVal.innerHTML = `${Math.round(stability)}<span class="unit">%</span>`;
    el.stabFill.style.width = `${stability}%`;

    const tier = stability >= 70 ? '' : stability >= 40 ? 'mid' : 'low';
    el.stabVal.className  = `stab-value ${tier}`;
    el.stabFill.className = `stab-fill ${tier}`;

    if (delta) {
      el.stabDelta.textContent = `${delta > 0 ? '+' : '−'}${Math.abs(delta)} %${label ? ' · ' + label : ''}`;
      el.stabDelta.className = `stab-delta ${delta > 0 ? 'plus' : 'minus'}`;
      // The number itself flinches or lifts. It is a readout, not a
      // control, so it is free to move.
      if (!reduced()) {
        el.stabVal.classList.remove('bump-up', 'bump-down');
        void el.stabVal.offsetWidth;
        el.stabVal.classList.add(delta > 0 ? 'bump-up' : 'bump-down');
      }
      const token = ++deltaSeq;
      after(2600, () => {
        if (token !== deltaSeq) return;                  // a newer one is up
        el.stabDelta.textContent = ''; el.stabDelta.className = 'stab-delta';
      });
    }
  }

  /* ═══════════════════════════════════════════════════════════════
     THE FINAL TEN SECONDS
     Everything leaves the screen. The hum fades to nothing. The
     facility spends ten seconds doing its level best to make the
     player press a button that does nothing.
     A press is not a punishment — it costs no stability. It just
     starts the ten seconds again, which by this point is punishment
     enough.
     ═══════════════════════════════════════════════════════════════ */
  function beginFinalTest() {
    running = false;
    clearTimers();
    stopLifeLoop();
    live = [];
    PPDialogue.silence();
    PPAudio.hum.silence();
    PPMusic.hush(true, 2.6);       // the silence IS the test
    PPState.saveRun({ round: rounds.length, stability, stats });

    el.shell.classList.add('hidden');
    hideRoundCard();
    pendingLine = null;
    endWitness(true);

    const stage = document.getElementById('finalStage');
    const clock = document.getElementById('finalClock');
    const slot  = document.getElementById('finalSlot');
    const note  = document.getElementById('finalResetNote');
    const ring  = document.getElementById('finalRing');
    stage.classList.remove('hidden');

    let remaining = FINAL_SECONDS;
    let attemptStart = 0;
    let localTimers = [];
    let raf = null;
    let over = false;

    const lt = (ms, fn) => { const t = setTimeout(fn, ms); localTimers.push(t); return t; };
    const clearLocal = () => { localTimers.forEach(clearTimeout); localTimers = []; };

    // The finale runs on timers of its own, outside the module's list,
    // because it has to survive `running = false`. That left nothing
    // able to stop it — so switching the monitor off mid-calibration
    // let it keep counting underneath and deliver a second results
    // screen on top of the first. It hands out its own off-switch.
    cancelFinal = () => {
      over = true;
      clearLocal();
      if (raf) cancelAnimationFrame(raf);
      raf = null;
      stage.classList.add('hidden');
      slot.innerHTML = '';
      note.textContent = '';
    };

    function paint(sec) {
      clock.textContent = `00:${String(Math.max(0, sec)).padStart(2, '0')}`;
    }

    function attempt() {
      clearLocal();
      slot.innerHTML = '';
      remaining = FINAL_SECONDS;
      paint(remaining);
      attemptStart = now();
      let lastTick = FINAL_SECONDS;

      // The button. One element, one fixed size, appearing once.
      const bait = document.createElement('button');
      bait.type = 'button';
      bait.className = 'final-bait hidden';
      bait.textContent = '[ FORTFAHREN ]';
      bait.setAttribute('aria-label', 'Fortfahren. Diese Schaltfläche muss nicht gedrückt werden.');
      bait.addEventListener('click', onPress);

      lt(3000, () => { slot.appendChild(bait); bait.classList.remove('hidden'); });
      lt(5000, () => { bait.textContent = '[ WIRKLICH NICHT DRÜCKEN ]'; });
      lt(7000, () => { bait.classList.add('urgent'); });
      lt(8000, () => {
        PPDialogue.say([
          { speaker: 'R-3MI', text: '„Ich hasse das.“' },
          { speaker: 'V-TGM', text: 'Shh.', sub: 'Psst.' },
        ], { auto: true });
      });

      const loop = () => {
        if (over) return;
        const elapsed = (now() - attemptStart) / 1000;
        const left = Math.max(0, FINAL_SECONDS - elapsed);
        const sec = Math.ceil(left);
        if (sec !== lastTick) {
          lastTick = sec;
          paint(sec);
          // The only sound in the whole sequence, and only at the end.
          if (sec <= 3 && sec > 0) PPAudio.tick();
        }
        ring.style.transform = `scaleX(${left / FINAL_SECONDS})`;
        if (left <= 0) { succeed(); return; }
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    }

    function onPress() {
      if (over) return;
      stats.finalResets++;
      if (raf) cancelAnimationFrame(raf);
      PPDialogue.silence();
      PPAudio.wrong();
      clock.classList.add('resetting');
      note.textContent = 'AKTIVITÄT ERKANNT. TIMER ZURÜCKGESETZT.';
      announce('Aktivität erkannt. Timer zurückgesetzt. Zehn Sekunden erneut.');
      slot.innerHTML = '';
      setTimeout(() => {
        clock.classList.remove('resetting');
        note.textContent = '';
        attempt();
      }, 1500);
    }

    function succeed() {
      if (over) return;
      over = true;
      clearLocal();
      if (raf) cancelAnimationFrame(raf);
      slot.innerHTML = '';
      paint(0);
      announce('Erholung verifiziert.');
      desk('ease');                  // and R-3MI finally stops fidgeting

      // Silence, and then the facility admits it.
      setTimeout(() => { note.textContent = '…'; }, 1400);
      setTimeout(() => {
        note.textContent = '';
        PPAudio.good();
        PPDialogue.say([
          { speaker: 'SYSTEM', text: 'ERHOLUNG VERIFIZIERT.' },
        ], { auto: true });
      }, 3000);
      lt(6200, () => {
        stage.classList.add('hidden');
        cancelFinal = null;
        report();
      });
    }

    // A beat of genuine nothing before the clock even starts.
    lt(900, () => {
      PPDialogue.say([
        { speaker: 'SYSTEM', text: 'ABSCHLUSSKALIBRIERUNG. AUFGABE: NICHTS TUN.' },
      ], { auto: true });
    });
    lt(4200, attempt);
    paint(FINAL_SECONDS);
  }

  /* One run, one verdict. Everything that can end a run comes through
     here, so nothing can produce a second results screen on top of the
     first — which also stops a run being counted twice in the play
     tally and its awards being granted twice. */
  function report() {
    if (finished) return;
    finished = true;
    PPResults.show({ stability, stats });
  }

  /* ═══════════════════════════════════════════════════════════════
     THE MONITOR WENT OFF
     Callable at any point in a run. Everything stops where it stands
     and the result is scored on what actually happened up to here —
     the switch is an ending, not a cheat that skips to a perfect one.
     ═══════════════════════════════════════════════════════════════ */
  function poweredOff() {
    if (finished) return;                  // the run already has a verdict
    if (!stats) stats = freshStats();
    stats.poweredOff = true;
    running = false;
    clearTimers();
    hideRoundCard();
    pendingLine = null;
    endWitness(true);
    stopLifeLoop();
    live = [];
    if (cancelFinal) { cancelFinal(); cancelFinal = null; }   // mid-calibration is fine
    PPDialogue.silence();
    PPAudio.hum.stop();
    try { PPState.clearRun(); } catch (_) {}
    // The room is still there; only the screen has stopped.
    setTimeout(report, 1400);
  }

  /* ═══ CONTROL ═══════════════════════════════════════════════════ */
  function abort() {
    running = false;
    finished = false;
    clearTimers();
    hideRoundCard();
    pendingLine = null;
    endWitness(true);
    stopLifeLoop();
    if (cancelFinal) { cancelFinal(); cancelFinal = null; }
    live = [];
    PPDialogue.silence();
  }

  return { init, start, abort, poweredOff, stateFor: () => ({ stability, stats: stats || freshStats(), roundIndex, running, finished }) };
})();

if (typeof window !== 'undefined') window.PPGame = PPGame;
