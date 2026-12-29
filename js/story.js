/**
 * ═══════════════════════════════════════════════════════════════
 * PAUSENPROTOKOLL — THE PROTOCOL
 * Team_Aperture
 *
 * "A game in which the player must overcome an absurd number of
 * obstacles just to finally be allowed to do nothing."
 *
 * This file is the story: what using each object in the canteen does,
 * when R-3MI and V-TGM have something to say about it, what unlocks
 * what, and what the facility files about it. The rooms, sheets and
 * puzzles are other files; this one decides.
 *
 *   1  Der Pausenantrag        terminal          (first; unlocks 2 + 3)
 *   2  Koffeinkalibrierung     coffee machine    (needs V-TGM's cup)
 *   3  Der Dienstplan          roster board      (2 and 3 in any order)
 *   4  Die Ruheanzeige         display by door   (after 2 and 3)
 *   5  Endlich Ruhe            terminal → Tisch 2
 *
 * Coffee is V-TGM's. Tea is R-3MI's, optional, and needs no form —
 * which he will mention.
 *
 * A few things in this canteen are never explained. That is deliberate.
 * They are not clues to any of the puzzles, and no line in this file may
 * turn them into one.
 * ═══════════════════════════════════════════════════════════════
 */

const PPStory = (() => {
  'use strict';

  const F = () => PPState.progress().flags;
  let playClock = null, lastTick = 0;
  let active = false;
  let breaking = false;          // from the walk to the table until the verdict

  /* Anything that is going to happen in a moment. Leaving for the main
     menu calls all of it off. */
  let pending = [];
  function later(fn, ms) { const t = setTimeout(() => { pending = pending.filter(x => x !== t); fn(); }, ms); pending.push(t); }
  function callOff() { pending.forEach(clearTimeout); pending = []; }

  /* ─── SAYING THINGS ─────────────────────────────────────────── */
  const R = text => ({ speaker: 'R-3MI', text });
  const V = (text, sub) => ({ speaker: 'V-TGM', text, sub });
  const S = text => ({ speaker: 'SYSTEM', text });
  function say(lines, opts) { PPDialogue.say(lines, { auto: true, ...(opts || {}) }); }

  /* Things worth saying only once per save. */
  function once(key, fn) {
    if (PPState.flag('said_' + key)) return false;
    PPState.flag('said_' + key, true);
    fn();
    return true;
  }

  /* ─── THE INTRODUCTION ──────────────────────────────────────── */
  const INTRO = [
    S('ARBEITSZYKLUS 4471 ABGESCHLOSSEN. PAUSE VORGESEHEN: 15 MINUTEN.'),
    R('„Pause! Endlich. Ich mache mir einen Tee.“'),
    V('Coffee. I need coffee.', 'Kaffee. Ich brauche Kaffee.'),
    S('HINWEIS: PAUSEN SIND ANTRAGSPFLICHTIG. KAFFEEMASCHINE IM KALIBRIERMODUS.'),
    V('…Excuse me?', '…Wie bitte?'),
    R('„Es ist nur eine Kaffeemaschine.“'),
    V('Choose your next words very carefully.', 'Überleg dir deine nächsten Worte sehr genau.'),
    R('„… Ich fülle den Antrag aus.“'),
  ];

  /* ─── START / RESUME ────────────────────────────────────────── */
  function start(fresh) {
    active = true;
    PPState.begin();
    PPAudio.resume();
    PPAudio.hum.start();
    PPMusic.start();
    PPState.addNote('n_dauer');
    if (fresh) {
      PPToasts.clear();
      refresh();
      PPCafeteria.playIntro(INTRO, () => enter(true));
      PPApp.offerSkip(skipIntro);
    } else {
      PPMusic.setMuffled(false, 1.4);
      enter(false);
      say(welcomeBack());
    }
    startClock();
  }
  function skipIntro() {
    if (PPCafeteria.getMode() !== 'intro') return;
    PPDialogue.silence();
    enter(true);
  }
  function welcomeBack() {
    const f = F();
    if (f.fertig) return pick([
      [V('We are still on our break.', 'Wir haben immer noch Pause.')],
      [R('„Setz dich. Also: such dir etwas zum Hinsetzen. Beide Stühle sind belegt.“')],
      [R('„Wir sitzen immer noch. Ich glaube, ich kann das jetzt.“'), V('Do not jinx it.', 'Beschrei es nicht.')],
    ]);
    if (f.antrag && f.kaffee && f.dienstplan && f.anzeige) return [V('One button. We were one button away.', 'Ein Knopf. Es hat nur noch ein Knopf gefehlt.')];
    return pick([
      [R('„Wo waren wir? Ah ja. Bürokratie.“')],
      [R('„Zurück an die Pause. Also: an die Arbeit für die Pause.“')],
      [R('„Du warst weg! War das etwa eine Pause? Ohne Antrag?“'), V('We will not report it.', 'Wir melden es nicht.')],
    ]);
  }

  function enter(first) {
    PPApp.offerSkip(null);
    PPCafeteria.enterRoom({ frame: first });
    PPRoom.showHud(true);
    PPMusic.hush(false, 1.4);
    PPMusic.setMuffled(false, 1.4);
    refresh();
    if (first) {
      PPRoom.toast('Gegenstände antippen, um sie zu untersuchen. ◀ ▶ oder Wischen, um sich umzusehen.', 6000);
      later(() => PPRoom.hotspot('terminal')?.focus({ preventScroll: true }), 300);
    }
  }

  function stop() {
    active = false;
    breaking = false;
    callOff();
    stopClock();
    PPRoom.radioQuiet();
    PPFinale.abort();
    PPRoom.closeSheet();
    PPRoom.closeCloseup();
    PPDialogue.silence();
  }

  /* Time actually spent in the protocol, for the results sheet. */
  function startClock() {
    stopClock();
    lastTick = performance.now();
    playClock = setInterval(() => {
      const t = performance.now();
      if (!document.hidden) { PPState.addPlayTime(t - lastTick); radioTick(); }
      lastTick = t;
    }, 5000);
  }
  function stopClock() {
    if (playClock) { clearInterval(playClock); playClock = null; PPState.addPlayTime(performance.now() - lastTick); }
  }

  /* ─── STATE → EVERYTHING ────────────────────────────────────── */
  function refresh() {
    const f = F();
    PPRoom.setGoal(PPContent.objectives(f));
    PPRoom.paintHotspots();
    PPRoom.paintRoom(f, breaking);
    PPTerminal.refresh();
  }

  function isDone(id) {
    const f = F();
    return (id === 'maschine' && f.kaffee) || (id === 'dienstplan' && f.dienstplan) || (id === 'anzeige' && f.anzeige);
  }
  /* An object that just became usable gets its "look at me" dot back. */
  function isNewlyActive(id) {
    const f = F();
    if (id === 'maschine') return f.antrag && !f.kaffee && !PPState.seen('active:maschine');
    if (id === 'dienstplan') return f.antrag && !f.dienstplan && !PPState.seen('active:dienstplan');
    if (id === 'anzeige') return f.kaffee && f.dienstplan && !f.anzeige && !PPState.seen('active:anzeige');
    if (id === 'terminal') return f.anzeige && !f.fertig && !PPState.seen('active:terminal');
    return false;
  }

  /* `filed`: it is about to be listed on the Pausenbescheid anyway. */
  function award(id, filed) {
    if (!PPState.grant(id)) return;
    const a = PPResults.AWARDS.find(x => x.id === id);
    if (a && !filed) PPToasts.push(a);
  }

  function discovered(id) {
    PPState.markSeen('obj:' + id);
    checkCurious();
  }
  function readDoc(id) {
    const fresh = PPState.markSeen('doc:' + id);
    const d = PPContent.DOCS[id];
    (d.notes || []).forEach(n => PPState.addNote(n));
    if (fresh) { try { PPAudio.paper(); } catch (_) {} }
    checkCurious();
  }
  function checkCurious() {
    const objs = Object.keys(PPContent.OBJECTS).every(id => PPState.seen('obj:' + id));
    const docs = Object.keys(PPContent.DOCS).every(id => PPState.seen('doc:' + id));
    if (objs && docs && PPState.seen('obj:archiv')) award('neugier');
  }

  /* ─── USING THINGS ──────────────────────────────────────────── */
  function use(id) {
    const o = PPContent.OBJECTS[id];
    if (!o) return;
    const f = F();
    PPState.markSeen('obj:' + id);
    PPRoom.paintHotspots();
    checkCurious();
    try { PPAudio.click(); } catch (_) {}

    switch (id) {
      case 'terminal':   return useTerminal();
      case 'maschine':   return f.antrag ? openPuzzle('kaffee') : lockedMachine(o);
      case 'dienstplan': return f.antrag ? openPuzzle('dienstplan') : sheet(o, { html: `${o.text} <em>Bearbeitung erst nach Genehmigung des Pausenantrags.</em>` });
      case 'anzeige':    return (f.kaffee && f.dienstplan) ? openPuzzle('anzeige') : lockedDisplay(o);
      case 'geschirr':   return cupboard(o);
      case 'wasserkocher': return kettle(o);
      case 'pflanze':    return plant(o);
      case 'r3mi':       return talk('R-3MI', o);
      case 'vtgm':       return talk('V-TGM', o);
      case 'tuer':       return door(o);
      case 'radio':      return radio(o);
      case 'tisch':
        sheet(o);
        once('tisch', () => say([V('Page twelve is my favourite.', 'Seite zwölf ist meine liebste.')]));
        return;
      case 'fundkiste':
        sheet(o);
        once('fundkiste', () => say([R('„Ein Puzzleteil.“'), R('„… Nein.“'), V('Wise.', 'Weise.')]));
        return;
      case 'schrank':
        sheet(o);
        once('schrank', () => say([R('„Eine Schraube mit dem Etikett WICHTIG. Wofür?“'), V('Nobody knows. That is why it is important.', 'Weiß niemand. Darum ist sie wichtig.')]));
        return;
      default:
        sheet(o);
    }
  }

  function sheet(o, extra) {
    PPRoom.inspect({
      title: o.label.toUpperCase(),
      kind: 'KANTINE 7C',
      html: o.text,
      docs: o.docs || [],
      onRead: readDoc,
      onTurn: () => once('bw', () => say([
        R('„Da hat wirklich jemand die Rückseite geprüft.“'),
        V('First, by the look of the dust.', 'Und zwar zuerst, dem Staub nach.'),
      ])),
      ...(extra || {}),
    });
  }

  function useTerminal() {
    const f = F();
    if (f.anzeige && !f.fertig) PPState.markSeen('active:terminal');
    PPTerminal.enter();
    // Not if the monitor has been switched off in the meantime: nobody reads a form on a dark screen.
    once('terminal', () => later(() => { if (PPTerminal.isOpen() && !PPPower.isOff()) say([R('„Vordruck 7C/P-1. Natürlich gibt es einen Vordruck.“')]); }, 2600));
  }

  function lockedMachine(o) {
    sheet(o, { html: `${o.text} <em>Display: KALIBRIERUNG NUR MIT GENEHMIGTEM PAUSENANTRAG.</em>` });
    once('maschine_locked', () => say([
      S('KAFFEEVERSORGUNG VORÜBERGEHEND NICHT VERFÜGBAR.'),
      V('This is unacceptable.', 'Das ist inakzeptabel.'),
      R('„Seit wann bist DU hier so ungeduldig?“'),
    ]));
  }

  function lockedDisplay(o) {
    const f = F();
    sheet(o, { html: `${o.text} <em>Aufkleber: Reparatur erst nach Freigabe von Getränkeversorgung und Dienstplan.${f.antrag ? '' : ' Beides erst nach dem Pausenantrag.'}</em>` });
    once('anzeige_locked', () => say([R('„Rauschen. Sehr erholsam. Nicht.“')]));
  }

  function door(o) {
    sheet(o, {
      actions: [{ label: '[ IN DEN FLUR GEHEN ]', cls: 'small', onClick: () => {
        PPRoom.closeSheet();
        say(next('flur', [
          [R('„Ich mache die Pause einfach im Flur.“'), S('DER FLUR IST KEIN PAUSENORT. AUFENTHALT NICHT VORGESEHEN.'), R('„… Natürlich nicht.“')],
          [R('„Und wenn ich im Flur nur ganz kurz stehe?“'), S('STEHEN IST AUFENTHALT.'), R('„Gehen?“'), S('GEHEN IST VERKEHR. VERKEHR IST KEINE PAUSE.')],
          [R('„Ich frage nicht noch einmal.“'), S('DIE TÜR NIMMT DAS ZUR KENNTNIS.'), V('It is the most polite thing in this sector.', 'Sie ist das Höflichste in diesem Sektor.')],
        ]));
      } }],
    });
    once('tuer', () => say([
      R('„Drei? Du, ich und …“'),
      V('Our test subject.', 'Unsere Testperson.'),
      R('„Ach ja. Entschuldige. Du sagst immer so wenig.“'),
    ]));
  }

  /* The radio. A normal radio; it is not even plugged in. Every twenty
     minutes or so it beeps anyway (PPRoom.radioBeep), for the first time
     after ten. Nothing points at it and nobody brings it up. Only whoever
     goes and looks afterwards is told, in writing, how normal it is. */
  const RADIO_FIRST = 10 * 60000, RADIO_EVERY = 20 * 60000;
  const RADIO_NORMAL = [
    'Ein ganz normales Radio. Der Stecker hängt neben der Steckdose. Auf dem Gehäuse klebt ein frischer Prüfaufkleber: »GEPRÜFT. NORMAL.«',
    'Ein ganz normales Radio. Der Stecker hängt weiterhin neben der Steckdose. Inzwischen kleben zwei Prüfaufkleber darauf: »GEPRÜFT. NORMAL.« und »ERNEUT GEPRÜFT. WEITERHIN NORMAL.«',
    'Ein ganz normales Radio. Drei Prüfaufkleber: »GEPRÜFT. NORMAL.«, »ERNEUT GEPRÜFT. WEITERHIN NORMAL.« und »BITTE NICHT MEHR NACHFRAGEN.«',
  ];
  function radioTick() {
    const p = PPState.progress();
    let due = p.flags.radio_next;
    if (typeof due !== 'number') due = PPState.flag('radio_next', Math.max(RADIO_FIRST, p.playMs + RADIO_EVERY / 4));
    if (p.playMs < due || breaking || !PPRoom.radioFree()) return;
    PPState.flag('radio_next', p.playMs + RADIO_EVERY);
    PPState.flag('radio_piep', (p.flags.radio_piep || 0) + 1);
    PPRoom.radioBeep();
  }
  function radio(o) {
    const f = F(), n = Math.min(f.radio_piep || 0, RADIO_NORMAL.length);
    const justNow = PPState.progress().playMs - ((Number(f.radio_next) || 0) - RADIO_EVERY) < 60000;
    PPRoom.radioQuiet();           // it never does it while anybody is looking closely
    // The sticker it mentions is on the radio by the time the sheet is put down.
    if (n) PPState.flag('radio_geprueft', n);
    sheet(o, n ? { html: RADIO_NORMAL[n - 1], onClose: refresh } : null);
    if (n) once('radio_normal', () => say([
      R(justNow ? '„Das hat eben gepiept! Es ist nicht mal eingesteckt!“' : '„Das hat vorhin gepiept! Es ist nicht mal eingesteckt!“'),
      S('BEI DEM RADIO HANDELT ES SICH UM EIN NORMALES RADIO.'),
      R('„Normale Radios piepen nicht von allein.“'),
      V('Then this one is exceptionally normal.', 'Dann ist dieses eben außergewöhnlich normal.'),
    ]));
    else once('radio', () => say([
      R('„Musik! Wir könnten einfach … nein. Dafür gibt es bestimmt auch einen Vordruck.“'),
      V('Form 7C/R-1. Eleven pages.', 'Vordruck 7C/R-1. Elf Seiten.'),
    ]));
  }

  /* The cupboard: V-TGM's cup, R-3MI's mug, six guest cups. */
  function cupboard(o) {
    const f = F();
    PPState.addNote('n_tasse');
    const C = PPContent.CUPS;
    const cupLine = f.kaffee ? 'V-TGMs Tasse ist nicht hier. V-TGM hat sie. Mit Kaffee.'
      : f.cup ? 'V-TGMs Tasse steht schon unter der Kaffeemaschine.'
      : C.vtgm;
    PPRoom.inspect({
      title: 'GESCHIRRSCHRANK', kind: 'KANTINE 7C · UNTER DER THEKE',
      html: `${o.text}<ul class="sheet-list"><li>${cupLine}</li><li>${f.teeAmEnde ? 'R-3MIs Becher: in Benutzung. Inzwischen leer.' : f.tee ? 'R-3MIs Becher: in Benutzung. Mit Tee.' : C.r3mi}</li><li>${C.gaeste}</li></ul>`,
      actions: (!f.cup && !f.kaffee) ? [{ label: '[ V-TGMS TASSE NEHMEN ]', cls: 'primary', onClick: takeCup }] : [],
    });
    once('gaeste', () => say([
      R('„Sechs Gästetassen. Wir hatten noch nie Gäste.“'),
      V('Not yet.', 'Noch nicht.'),
    ]));
  }
  function takeCup() {
    PPState.flag('cup', true);
    try { PPAudio.cup(); } catch (_) {}
    PPRoom.closeSheet();
    PPRoom.setMood('V-TGM', 'alert');
    say([
      V('Careful. That cup has been through more calibrations than you have.', 'Vorsicht. Diese Tasse hat mehr Kalibrierungen hinter sich als du.'),
      R('„Eine Beziehung. Zu einer Tasse.“'),
      V('A good one.', 'Eine gute.'),
    ]);
    PPRoom.toast('V-TGMs Tasse steht jetzt unter der Kaffeemaschine.');
    refresh();
  }

  /* R-3MI's tea: optional, formless, and he knows it. If nobody made it
     before the break, somebody put a cup in front of him — and there is
     still time to make him one afterwards. */
  function kettle(o) {
    const f = F(), his = f.tee && !f.teeAmEnde;
    PPState.addNote('n_tee');
    sheet(o, {
      html: his ? 'Der Wasserkocher ist noch warm. R-3MI hat seinen Tee.'
        : f.teeAmEnde ? 'Ein Wasserkocher, der keinen Antrag braucht. R-3MIs Becher ist inzwischen leer. Er würde das nie erwähnen. Er hat es schon zweimal erwähnt.'
        : o.text,
      actions: his ? [] : [{ label: '[ TEE KOCHEN ]', cls: 'go', onClick: makeTea }],
    });
  }
  function makeTea() {
    const f = F();
    if (f.tee && !f.teeAmEnde) return;
    const refill = !!f.teeAmEnde;
    PPState.flag('tee', true);
    PPState.flag('teeAmEnde', false);
    if (!f.kaffee) PPState.flag('teeVorKaffee', true);
    try { PPAudio.kettle(); } catch (_) {}
    PPRoom.closeSheet();
    PPRoom.setMood('R-3MI', 'yay');
    award('tee');
    const lines = refill
      ? [R('„Für mich? Ohne Antrag?“'), V('He is speechless. Quick, somebody file this.', 'Er ist sprachlos. Schnell, das muss jemand abheften.')]
      : [R('„Wasser. Heiß. Beutel rein. Fertig. Ganz ohne Antrag.“'), V('Show-off.', 'Angeber.')];
    if (!f.kaffee) lines.push(R('„Soll ich dir auch einen …“'), V('No.', 'Nein.'));
    say(lines);
    refresh();
  }

  function plant(o) {
    const f = F();
    sheet(o, {
      html: f.gegossen ? 'Eine Zimmerpflanze. Sie wirkt zufrieden. Am Topf kleben ein Etikett und ein Preisschild: GRÖSSE M. Vorhin stand da noch ein S.' : o.text,
      actions: f.gegossen ? [] : [{ label: '[ GIESSEN ]', cls: 'small', onClick: () => {
        PPState.flag('gegossen', true);
        try { PPAudio.pour(0.3); } catch (_) {}
        PPRoom.closeSheet();
        PPRoom.toast('Die Pflanze nimmt das Wasser an. Sie wirkt nicht überrascht.');
        say([R('„Sie zählt nicht als Einheit, bekommt aber Wasser. Ich bekomme ein Formular.“')]);
        refresh();
      } }],
    });
    if (f.gegossen) once('pflanze_m', () => say([
      R('„War die vorhin nicht kleiner?“'),
      V('Plants grow. It is in the regulations.', 'Pflanzen wachsen. So steht es in der Vorschrift.'),
      R('„In drei Minuten?“'),
    ]));
  }

  /* ─── THE TWO OF THEM ───────────────────────────────────────── */
  const TALK = {
    'R-3MI': f => {
      if (f.fertig) return next('r_ende', [
        [R('„Ich sitze. Ich trinke Tee. Niemand will etwas von mir. Ist das … Erholung?“')],
        [R('„Wir sollten mal ein Spiel bauen. Für den Pausenraum. Etwas Gemütliches!“'), V('With cups.', 'Mit Tassen.'), R('„Mit Tassen! Und ganz viel Licht. Was soll da schiefgehen?“')],
        [R('„Meine Füße kommen nicht bis auf den Boden. Diese Stühle sind für jemand Größeren gebaut.“'), V('Mine have never reached anything.', 'Meine sind noch nie irgendwo angekommen.')],
      ]);
      if (f.anzeige) return [R('„Alles genehmigt. Ich traue dem Frieden nicht. Drück auf den Knopf am Terminal, bevor die Anlage es sich anders überlegt.“')];
      if (f.kaffee && f.dienstplan) return [R('„Die Anzeige an der Tür. Dann haben wir es. Glaube ich. Hoffe ich.“')];
      if (f.kaffee) return next('r_kaffee', [
        [R('„V-TGM hat seit drei Minuten nicht geblinzelt. Ich glaube, das ist Glück.“')],
        [R('„Als Nächstes der Dienstplan. Fünf Einheiten, zwei Stühle. Ich habe mal in einem Raum mit 400 Stühlen gestanden. Da war auch keiner frei.“'), V('He sat on all of them.', 'Er hat auf jedem gesessen.')],
      ]);
      if (f.antrag) return [R('„Genehmigt. Und trotzdem keine Pause. Das ist die Anlage, wie ich sie kenne.“'), ...(f.tee ? [] : [R('„Mein Tee braucht übrigens keinen Antrag. Nur den Wasserkocher.“')])];
      return next('r_anfang', [
        [R('„Ein Antrag. Für eine Pause. Ich habe Wartungsprotokolle geschrieben, die kürzer waren.“')],
        [R('„Die Begriffe für das Formular stehen irgendwo in dieser Kantine. Die Anlage liebt Aushänge.“')],
        [R('„Die Lampe an der Tür flackert wieder. Wackelkontakt.“'), V('A very regular one.', 'Ein sehr regelmäßiger.')],
        [R('„Ich bin übrigens die Einheit mit Antenne. Falls das irgendwo gefragt wird.“')],
      ]);
    },
    'V-TGM': f => {
      if (f.fertig) return next('v_ende', [
        [V('This coffee is exactly right. Do not touch anything.', 'Dieser Kaffee ist genau richtig. Bitte nichts anfassen.')],
        [V('Six hours until the next break. I have started on the form.', 'Sechs Stunden bis zur nächsten Pause. Ich habe mit dem Antrag schon angefangen.')],
        [V('I have counted the ceiling tiles. There are still forty-one.', 'Ich habe die Deckenplatten gezählt. Es sind immer noch einundvierzig.'), R('„Das ist nicht nichts tun!“'), V('It is very close.', 'Es ist sehr nah dran.')],
      ]);
      if (f.kaffee) return next('v_kaffee', [
        [V('This is the best thing that has happened in this sector.', 'Das ist das Beste, was in diesem Sektor je passiert ist.'), R('„Es ist Kaffee.“'), V('Exactly.', 'Eben.')],
        [V('I am calm now. Ask me anything. Except for my cup.', 'Ich bin jetzt ruhig. Frag mich alles. Außer nach meiner Tasse.')],
      ]);
      if (f.antrag) return [V('The machine is unlocked. Every second from here on is a choice.', 'Die Maschine ist entsperrt. Ab jetzt ist jede Sekunde eine Entscheidung.')];
      return next('v_anfang', [
        [V('The form. Then the machine. Then coffee. Focus.', 'Das Formular. Dann die Maschine. Dann Kaffee. Konzentration.')],
        [V('I am the round one. Not that the form would ever describe me so rudely.', 'Ich bin die Runde. Nicht, dass das Formular mich je so unhöflich beschreiben würde.')],
      ]);
    },
  };
  /* One after the other instead of at random: nobody hears the same line
     twice while there is one they have not heard. */
  function next(key, list) { return list[(PPState.count('talk_' + key, 1) - 1) % list.length]; }
  function talk(unit, o) {
    PPState.addNote(unit === 'R-3MI' ? 'n_r3mi' : 'n_vtgm');
    sheet(o);
    say(TALK[unit](F()));
  }

  function pick(list) { return list[Math.floor(Math.random() * list.length)]; }

  /* ─── PUZZLES ───────────────────────────────────────────────── */
  const MODULES = { antrag: () => PPAntrag, kaffee: () => PPKaffee, dienstplan: () => PPDienstplan, anzeige: () => PPAnzeige };
  const TITLES = { kaffee: 'KAFFEEMASCHINE KM-7 · KOFFEINKALIBRIERUNG', dienstplan: 'DIENSTPLANTAFEL', anzeige: 'RUHEANZEIGE RA-9' };

  function openPuzzle(id) {
    PPState.markSeen('active:' + (id === 'kaffee' ? 'maschine' : id));
    if (id === 'dienstplan') readDoc('planregeln');
    if (id === 'kaffee') readDoc('getraenke');
    PPRoom.closeup(TITLES[id], MODULES[id](), makeApi(id), { onClose: () => { refresh(); } });
    PPRoom.paintHotspots();
    if (id === 'kaffee') once('kaffee_open', () => say([V(F().cup ? 'Six… no. Read the manual first. Then measure.' : 'My cup. The machine will not brew without it. Cupboard, under the counter.',
                                                          F().cup ? 'Sechs… nein. Erst das Handbuch lesen. Dann messen.' : 'Meine Tasse. Ohne sie brüht die Maschine nicht. Geschirrschrank, unter der Theke.')]));
    if (id === 'dienstplan') once('plan_open', () => say([S('AUTOMATISCHER VORSCHLAG DER ANLAGE: ALLE PAUSEN SO FRÜH WIE ERLAUBT. BEGRÜNDUNG: EFFIZIENT.'), V('Four units on two chairs. Efficient.', 'Vier Einheiten auf zwei Stühlen. Effizient.')]));
    if (id === 'anzeige') once('anzeige_open', () => say([R('„Kein Bild. Nur Zahlen. Die Anlage speichert keine Bilder, sie BESCHREIBT sie.“'), V('Then we read the description.', 'Dann lesen wir die Beschreibung.')]));
  }

  function makeApi(id) {
    return {
      load: () => PPState.puzzle(id),
      save: s => PPState.puzzle(id, s),
      solved: () => !!PPState.flag(id),
      count: (k, by) => PPState.count(k, by),
      terms: () => PPNotebook.knownTerms(),
      hasCup: () => !!PPState.flag('cup'),
      noCup: () => say([V('My cup. Cupboard. Under the counter. Now, please.', 'Meine Tasse. Geschirrschrank. Unter der Theke. Jetzt, bitte.')]),
      onSolved: info => solved(id, info || {}),
      onRejected: n => rejected(id, n),
      onWrongBrew: kind => say(kind === 'low' ? next('brew_low', [
        [V('That is not a cup of coffee. That is a suggestion.', 'Das ist keine Tasse Kaffee. Das ist ein Vorschlag.')],
        [V('I can see the bottom of my cup. I should never see the bottom of my cup.', 'Ich sehe den Boden meiner Tasse. Den sollte ich nie sehen.')],
        [V('Closer. The way the moon is closer than the sun.', 'Schon näher dran. So wie der Mond näher ist als die Sonne.')],
      ]) : next('brew_high', [
        [V('It is running over my cup. My cup, R-3MI.', 'Er läuft über meine Tasse. Meine Tasse, R-3MI.')],
        [V('Coffee belongs in the cup. I did not think that needed a regulation.', 'Kaffee gehört in die Tasse. Ich dachte nicht, dass es dafür eine Vorschrift braucht.'), R('„Gib der Anlage fünf Minuten.“')],
        [R('„Ich wische das auf.“'), V('You do.', 'Das tust du.')],
      ])),
    };
  }

  function rejected(id, n) {
    const c = PPState.count(id === 'antrag' ? 'antragSubmits' : 'planSubmits');
    if (id === 'antrag') {
      say([c >= 3
        ? V('The crossings, R-3MI. Where two fields meet, they must agree.', 'Die Kreuzungen, R-3MI. Wo zwei Felder sich treffen, müssen sie übereinstimmen.')
        : R(n === 1 ? '„Ein Feld beanstandet. Ein einziges. Die Anlage hat Spaß daran.“' : '„Beanstandet. Das Wort klingt sogar gestempelt.“')]);
    } else if (id === 'dienstplan') {
      say([c >= 3 ? V('Look at who is away at the same time, not at the order.', 'Schau, wer gleichzeitig weg ist — nicht auf die Reihenfolge.')
                  : R(c === 2 ? '„Die Anlage zählt Stühle. Ich hätte nie gedacht, dass mich das einmal persönlich trifft.“'
                              : '„Unterbesetzt. Also: zu viele Pausen auf einmal. Das Problem kenne ich sonst nicht.“')]);
    }
  }

  function solved(id, info) {
    PPState.flag(id, true);
    try { PPAudio.klonk(); } catch (_) {}
    PPApp.announce({
      antrag: 'Pausenantrag genehmigt.', kaffee: 'Kaffeemaschine kalibriert. Kaffee gebrüht.',
      dienstplan: 'Dienstplan genehmigt.', anzeige: 'Ruheanzeige repariert.',
    }[id]);
    const f = F();
    if (id === 'antrag') {
      if (info.firstTry) award('antrag1');
      say([
        S('PAUSENANTRAG 4471 GENEHMIGT.'),
        R('„Genehmigt! Dann beginnt die Pause jetzt …“'),
        S('VORAUSSETZUNGEN FÜR PAUSENBEGINN: GETRÄNKEVERSORGUNG, DIENSTPLAN, RUHEANZEIGE.'),
        R('„… natürlich.“'),
        V('The coffee machine is unlocked. Excuse me.', 'Die Kaffeemaschine ist entsperrt. Entschuldigt mich.'),
      ]);
    }
    if (id === 'kaffee') {
      if (info.steps === PPKaffee.SHORTEST) award('kaffee9');
      if (!f.teeVorKaffee) award('lieblings');
      PPRoom.setMood('V-TGM', 'yay');
      say([
        V('Beautiful. Absolutely beautiful.', 'Wunderschön. Absolut wunderschön.'),
        R('„Es ist Kaffee.“'),
        V('Exactly.', 'Eben.'),
        R(f.tee ? '„… Ich bleibe bei meinem Tee.“' : '„… Ich bleibe bei meinem Tee. Den ich übrigens noch nicht habe.“'),
      ], { pace: 1.1 });
    }
    if (id === 'dienstplan') {
      if (info.firstTry) award('plan1');
      say([
        S('DIENSTPLAN GENEHMIGT. GEMEINSAME PAUSE R-3MI UND V-TGM: 12:45 BIS 13:15.'),
        R('„Eine halbe Stunde. Zusammen. Offiziell.“'),
        V('Try not to cry.', 'Bitte nicht weinen.'),
        R('„Ich weine nie. Das ist Kondenswasser.“'),
      ]);
    }
    if (id === 'anzeige') {
      if (info.clean) award('pixel');
      say([
        S('RUHEANZEIGE AKTIV: PAUSENMODUS. ROUTINEANFRAGEN AN KANTINE 7C WERDEN ZURÜCKGEHALTEN.'),
        V('Do you hear that? Nothing.', 'Hörst du das? Nichts.'),
        R('„Das ist … unheimlich. Schön unheimlich.“'),
        V('The terminal. One button left.', 'Das Terminal. Ein Knopf noch.'),
      ]);
    }
    refresh();
  }

  function openHint(id) {
    PPHints.open(id, {});
  }

  /* ─── THE BREAK ───────────────────────────────────────────────
     Once per protocol. Afterwards the facility allows a recalibration:
     the ten seconds again, the better attempt counts, nothing else is
     touched. That is also what keeps every award within reach of one
     and the same protocol, the steady one and the very unsteady one. */
  function beginBreak() {
    const f = F();
    if (breaking || !(f.antrag && f.kaffee && f.dienstplan && f.anzeige)) return;
    const again = !!f.fertig;
    breaking = true;
    callOff();
    PPRoom.radioQuiet();
    PPRoom.paintRoom(f, true);            // they are sitting by the time the room is back in view
    PPTerminal.leave();
    PPRoom.showHud(false);
    PPCafeteria.leaveRoom();
    later(() => {
      PPCafeteria.look(document.getElementById('cafTable'), true, 900);
      PPFinale.run({ again, onDone: finished });
    }, 1500);
  }

  function finished(resets) {
    breaking = false;
    const before = PPState.finished();
    if (resets === 0) award('selbst', true);
    if (resets >= 5) award('drang', true);
    if (F().fertig && before) {
      const record = { ...before, resets: Math.min(before.resets, resets) };
      PPState.amend(record);
      refresh();
      PPResults.show(record, { again: resets, onDone: () => backAtTheTable() });
      return;
    }
    stopClock();
    PPState.flag('fertig', true);
    /* Both had a drink on the table, whatever happened with the kettle. A
       tea nobody made is filed only now, with the break: somebody who shuts
       the window during the ten seconds comes back to a canteen in which
       R-3MI still has no tea, and can still make him one. */
    if (!F().tee) { PPState.flag('tee', true); PPState.flag('teeAmEnde', true); }
    const p = PPState.progress();
    const record = {
      resets,
      hints: PPState.totalHints(),
      playMs: p.playMs,
      antragSubmits: PPState.count('antragSubmits'),
      planSubmits: PPState.count('planSubmits'),
      kaffeeSteps: ((PPState.puzzle('kaffee') || {}).history || []).length,
      teaMadeByPlayer: !p.flags.teeAmEnde,
      discoveries: discoveryCount(),
    };
    award('fertig', true);
    if (record.hints === 0) award('ohnehilfe', true);
    PPState.finish(record);
    document.body.classList.remove('finale-on');
    refresh();
    PPResults.show(record, { onDone: afterEnding });
  }

  function discoveryCount() {
    const ids = [...Object.keys(PPContent.OBJECTS).map(i => 'obj:' + i), ...Object.keys(PPContent.DOCS).map(i => 'doc:' + i), 'obj:archiv'];
    return { found: ids.filter(i => PPState.seen(i)).length, total: ids.length };
  }

  /* After the credits: back into the room, where everything is solved and
     still there to look at, and the two of them are sitting down. */
  function afterEnding(where) {
    if (where === 'menu') PPApp.toMenu(); else backAtTheTable();
  }
  function backAtTheTable() {
    enter(false);
    PPCafeteria.look(document.getElementById('cafTable'), false);
    PPAudio.hum.start();
    startClock();
    say([V('Nothing left to do. That was the point.', 'Nichts mehr zu tun. Darum ging es.')]);
  }

  /* ─── THE MONITOR WENT OFF ──────────────────────────────────────
     The secret ending. Progress is untouched; the Zieldaten are not
     part of it. */
  function poweredOff() {
    award('aus');
    PPDialogue.silence();
    PPResults.showSecret(F(), () => {
      PPPower.reset();
      PPTerminal.leave();
    });
  }

  /* Coming back out of the terminal into the room. */
  function backInRoom() {
    if (breaking) { PPCafeteria.leaveRoom(); return; }
    PPRoom.showHud(true);
    refresh();
    later(() => PPRoom.hotspot('terminal')?.focus({ preventScroll: true }), 50);
  }

  return {
    backInRoom,
    start, stop, use, refresh, isDone, isNewlyActive, discovered, readDoc,
    openPuzzle, openHint, beginBreak, poweredOff, makeApi, award, discoveryCount,
    INTRO, isActive: () => active,
  };
})();

if (typeof window !== 'undefined') window.PPStory = PPStory;
