/**
 * ═══════════════════════════════════════════════════════════════
 * PAUSENPROTOKOLL — THE CANTEEN'S PAPERWORK
 * Team_Aperture
 *
 * Every document, label, object description and notebook entry in
 * Kantine 7C, in one place. Kept as data so that:
 *   - the notebook can show any document again, word for word, and
 *     nobody ever has to memorise a regulation;
 *   - the form's word list is built from what has actually been read;
 *   - tests/verify.js can check every sentence against the canon.
 *
 * House style: the facility writes its own terms in capitals. That is
 * not decoration — the Pausenantrag is built out of those terms, and
 * the capitals are how a reader can tell which words the facility
 * considers official.
 * ═══════════════════════════════════════════════════════════════
 */

const PPContent = (() => {
  'use strict';

  /* ─── DOCUMENTS ────────────────────────────────────────────────
     body: paragraphs. A paragraph starting with "§" is set as a rule
     heading + text; "—" starts a list item.
     back: what is on the other side of the paper, if anything is.
     terms: the capitalised official terms this document introduces —
     they become suggestions in the Pausenantrag once read.
     notes: notebook entries recorded on reading. */
  const DOCS = {
    pausenordnung: {
      title: 'PAUSENORDNUNG SEKTOR 7C',
      kind: 'Aushang am Schwarzen Brett',
      body: [
        '§1 Zweck. Zweck jeder Unterbrechung der Arbeit ist die ERHOLUNG der Einheit. Nicht als Zweck anerkannt werden BELOHNUNG und UNTERHALTUNG.',
        '§2 Arten. Eine genehmigte Unterbrechung von weniger als 15 Minuten ist eine KURZPAUSE. Eine genehmigte Unterbrechung von 15 Minuten oder mehr ist eine RUHEPAUSE. Eine Unterbrechung ohne Genehmigung ist LEERLAUF; sie wird erfasst. Eine Unterbrechung infolge einer Störung ist ein STILLSTAND.',
        '§3 Antrag. Jede Unterbrechung ist vor Beginn am Terminal zu beantragen (Vordruck 7C/P-1). Getränke der Kategorie Kaffee werden erst nach Genehmigung ausgegeben.',
        '§4 Tätigkeit. Jede Pause hat genau eine Haupttätigkeit. Zulässig sind SITZEN, TRINKEN und NICHTSTUN; SCHLAFEN ist unzulässig. Die Haupttätigkeit darf kein Ergebnis hervorbringen. (Ergebnis von SITZEN: ein angewärmter Stuhl. Ergebnis von TRINKEN: eine leere Tasse.)',
        '§5 Schlussbestimmung. Erholung ist zügig durchzuführen. Das Terminal ist während der Pause eingeschaltet zu lassen.',
      ],
      terms: ['ERHOLUNG', 'BELOHNUNG', 'UNTERHALTUNG', 'KURZPAUSE', 'RUHEPAUSE', 'LEERLAUF', 'STILLSTAND', 'SITZEN', 'TRINKEN', 'NICHTSTUN', 'SCHLAFEN'],
      notes: ['n_ordnung'],
    },
    raumverzeichnis: {
      title: 'RAUMVERZEICHNIS SEKTOR 7C',
      kind: 'Schild neben der Tür',
      body: [
        '— 7C-113 FLUR. Verkehrsfläche. Aufenthalt nicht vorgesehen.',
        '— 7C-114 KANTINE. Zweck: Getränkeausgabe, Nahrungsaufnahme, KURZPAUSE.',
        '— 7C-114a RUHEZONE. Teilfläche der Kantine (Tisch 2). Zweck: RUHEPAUSE. Ausstattung: ein Tisch, ZWEI Stühle.',
        '— 7C-115 LAGER. Zweck: Lagerung. Nicht zum Verweilen.',
      ],
      terms: ['FLUR', 'KANTINE', 'RUHEZONE', 'LAGER', 'ZWEI'],
      notes: ['n_ruhezone'],
    },
    getraenke: {
      title: 'GETRÄNKEVERORDNUNG 7C (AUSZUG)',
      kind: 'Aufkleber an der Kaffeemaschine',
      body: [
        'Zugelassene Getränke: WASSER, TEE, KAFFEE und KAKAO.',
        '— TEE: Zubereitung formlos am Wasserkocher.',
        '— KAFFEE: Ausgabe nur nach Kalibrierung der Maschine. Kalibrierung nur mit genehmigtem Pausenantrag.',
        '— KAKAO: nur an Feiertagen. Feiertage sind in Sektor 7C nicht vorgesehen.',
        '— WASSER: jederzeit. Wird von keiner Einheit freiwillig gewählt.',
      ],
      terms: ['WASSER', 'TEE', 'KAFFEE', 'KAKAO'],
      notes: [],
    },
    beschluss: {
      title: 'BESCHLUSS 7C/12',
      kind: 'Etikett am Blumentopf',
      body: [
        'Die Zimmerpflanze der Kantine gilt nicht als Einheit. Sie hat weder Pausen- noch Arbeitsanspruch und ist bei der Zählung pausierender Einheiten nicht mitzuzählen.',
        'Anlass: ein Pausenantrag für DREI Einheiten (zwei Einheiten, eine Pflanze). Abgelehnt.',
      ],
      terms: ['DREI'],
      notes: ['n_pflanze'],
    },
    handbuch: {
      title: 'WARTUNGSHANDBUCH KAFFEEMASCHINE KM-7 (AUSZUG)',
      kind: 'Ordner im Wartungsschrank',
      body: [
        'Die KM-7 misst in Kalibriereinheiten (KE). 1 KE entspricht 40 ml.',
        'Messkammer A fasst 4 KE, Messkammer B fasst 9 KE. Zwischenwerte sind nicht markiert und werden nicht gemessen.',
        'Zulässige Arbeitsschritte: eine Kammer aus dem Vorrat FÜLLEN (bis voll); eine Kammer in den Ablauf LEEREN; von einer Kammer in die andere UMFÜLLEN (bis die eine leer oder die andere voll ist); eine Kammer in die BRÜHKAMMER entleeren.',
        'Die Brühkammer nimmt je Brühvorgang genau eine Füllung auf. Gebrüht wird die gesamte Füllung.',
        'Kalibrierziel: genau eine Tassenfüllung, gemessen am Füllstrich der Tasse der anfordernden Einheit.',
        'Hinweis: Wasser ist nicht knapp. Geduld ist es.',
      ],
      terms: [],
      notes: ['n_ke', 'n_bruehen'],
    },
    reparatur: {
      title: 'REPARATURANLEITUNG RUHEANZEIGE RA-9',
      kind: 'Mappe im Wartungsschrank',
      body: [
        'Die Ruheanzeige besteht aus 9 × 9 Lampen. Das genehmigte Bild wird nicht gespeichert, sondern beschrieben.',
        'Die Zahlen vor jeder Zeile und über jeder Spalte nennen die Längen der zusammenhängenden leuchtenden Gruppen, in ihrer Reihenfolge — von links nach rechts beziehungsweise von oben nach unten.',
        'Zwischen zwei Gruppen liegt mindestens eine dunkle Lampe. Eine 0 bedeutet: Die ganze Zeile bleibt dunkel.',
        'Beispiel: »3 1« in einer Zeile bedeutet: drei leuchtende Lampen am Stück, mindestens eine dunkle, dann eine einzelne leuchtende.',
        'Lampen, die sicher dunkel bleiben, dürfen mit × gekennzeichnet werden. Das ändert nichts am Bild und erleichtert die Arbeit.',
        'Das Bild zeigt das genehmigte Piktogramm PAUSENMODUS. Raten ist nicht vorgesehen und auch nicht nötig.',
      ],
      terms: [],
      notes: ['n_anzeige'],
    },
    warnung: {
      title: 'ACHTUNG',
      kind: 'Zettel am Schwarzen Brett',
      body: [
        'Die unautorisierte Nutzung von V-TGMs Kaffeetasse erfolgt auf eigene Verantwortung.',
        'Die Anlage übernimmt keine Haftung. Sie hat es versucht.',
      ],
      terms: [], notes: [],
    },
    mitteilung: {
      title: 'MITTEILUNG DER VERWALTUNG',
      kind: 'Zettel am Schwarzen Brett, vergilbt',
      body: [
        'Das Meldungssystem N-NN wurde eingestellt.',
        'Die Anlage bedankt sich für 4.471 unnötige Eingriffe, 312 verschüttete Getränke und eine bemerkenswert lange Ruheserie.',
        'Pausen werden ab sofort beantragt, nicht ausgehalten.',
      ],
      terms: [], notes: [],
    },
    aushang: {
      title: 'AUSHANG 7C/40',
      kind: 'Zettel am Schwarzen Brett, beidseitig',
      body: [
        'Dieser Aushang enthält keine wichtigen Informationen.',
        'b. w.',
      ],
      back: [
        'Rückseite geprüft. Befund: leer. Recht präzise leer.',
        'Nachtrag: Durch diesen Vermerk ist sie es nicht mehr. Das ist beim nächsten Mal zu berücksichtigen.',
      ],
      terms: [], notes: [],
    },
    hinsetzen: {
      title: 'ANLEITUNG ZUM HINSETZEN (AUSGABE 4, 12 SEITEN)',
      kind: 'Laminiert, an Tisch 2 befestigt',
      body: [
        'Schritt 1: Stuhl identifizieren.',
        'Schritt 2: Stuhl auf Stuhlhaftigkeit prüfen (vier Beine, eine Sitzfläche, keine Einheit darauf).',
        'Schritt 3: Vorderseite des Stuhls ermitteln. Die Vorderseite ist die Seite ohne Lehne.',
        'Schritt 4 bis 10: siehe Seiten 2 bis 11.',
        'Schritt 11: Sitzen.',
        'Schritt 12: Nicht wieder aufstehen, ohne die Schritte 1 bis 11 in umgekehrter Reihenfolge auszuführen.',
      ],
      terms: [], notes: [],
    },
    teedose: {
      title: 'TEEDOSE',
      kind: 'Auf der Theke, neben dem Wasserkocher',
      body: [
        'Aufschrift: »EIGENTUM R-3MI. BITTE NICHT ANFASSEN.«',
        'Inhalt: Pfefferminze, Kamille und eine Sorte mit der Aufschrift »NOTFALL«.',
      ],
      terms: [], notes: [],
    },
    fundkiste: {
      title: 'FUNDSACHEN 7C',
      kind: 'Kiste unter Tisch 2',
      body: [
        '— ein Regenschirm (Sektor 7C hat keine Fenster)',
        '— eine einzelne Socke (Herkunft ungeklärt. Keine Einheit trägt Socken. R-3MI hat sehr schnell geantwortet)',
        '— ein Schild »BITTE NICHT FÜTTERN. ER TUT NUR SO.« (zuständiges Tier nicht auffindbar)',
        '— ein Puzzleteil',
      ],
      terms: [], notes: [],
    },
    planregeln: {
      title: 'DIENSTPLAN 7C — REGELN',
      kind: 'Tafel an der Wand',
      body: [
        'Pausenfenster: 12:00 bis 13:45. Jede Einheit macht genau eine Pause in voller Länge.',
        '— LEITSTAND und WARTUNG müssen jederzeit mit mindestens einer anwesenden, dafür qualifizierten Einheit besetzt sein.',
        '— 13:00 bis 13:30 Lieferung: WARTUNG doppelt besetzt (mindestens zwei Einheiten).',
        '— Die Ruhezone hat zwei Stühle: höchstens zwei Einheiten gleichzeitig in Pause.',
        '— W-04 kalibriert bis 13:00 den Leitstand: Pause frühestens ab 13:00.',
        '— R-3MI und V-TGM: gemeinsame Pause von mindestens 30 Minuten.',
      ],
      terms: [],
      notes: ['n_plan'],
    },
  };

  /* ─── NOTEBOOK ENTRIES ─────────────────────────────────────────
     Short facts in the notebook's own words. Never a solution. */
  const NOTES = {
    n_dauer:    'Systemmeldung: Pause vorgesehen, Dauer 15 Minuten.',
    n_ordnung:  'Pausenordnung: Zweck, Arten der Unterbrechung und zulässige Tätigkeiten stehen in §1, §2 und §4.',
    n_r3mi:     'R-3MI: die hochgewachsene Einheit mit Antenne. Trinkt Tee.',
    n_vtgm:     'V-TGM: die kugelförmige Einheit. Trinkt Kaffee. Mit Hingabe.',
    n_ruhezone: 'Raumverzeichnis: Die RUHEZONE ist für Ruhepausen da und hat zwei Stühle. Die KANTINE ist für Kurzpausen da.',
    n_pflanze:  'Beschluss 7C/12: Die Pflanze zählt nicht als Einheit.',
    n_tasse:    'V-TGMs Tasse: Füllstrich bei 240 ml.',
    n_ke:       'Kaffeemaschine KM-7: 1 KE = 40 ml. Messkammer A fasst 4 KE, Messkammer B fasst 9 KE.',
    n_bruehen:  'Die Brühkammer nimmt genau eine Füllung auf — die ganze Kammer auf einmal.',
    n_plan:     'Dienstplan: Besetzung, zwei Stühle, Lieferung 13:00–13:30, W-04 erst ab 13:00, gemeinsame Pause ≥ 30 Minuten.',
    n_anzeige:  'Ruheanzeige: Die Zahlen sind die Längen der leuchtenden Gruppen, in Reihenfolge, mit Lücken dazwischen.',
    n_tee:      'Optional: R-3MIs Tee braucht keinen Antrag — nur den Wasserkocher.',
  };

  /* ─── THE ROOM'S OBJECTS ───────────────────────────────────────
     Positions are percentages of the room (the wide, panning world),
     chosen to sit over the drawn props in index.html. `dot` is where on
     that area the "not looked at yet" mark sits, in percent of it, for
     things that do not fill their corner.
     `docs` are readable here; `text` is the description. */
  const OBJECTS = {
    schrank: {
      label: 'Wartungsschrank', pos: [1.6, 21, 7.4, 60],
      text: 'Ein grauer Metallschrank. Die Tür klemmt, aber nur aus Prinzip. Innen: zwei Ordner und eine einzelne Schraube mit dem Etikett »WICHTIG«.',
      docs: ['handbuch', 'reparatur'],
    },
    brett: {
      label: 'Schwarzes Brett', pos: [10.6, 17.5, 10, 23],
      text: 'Korkwand, Reißzwecken, Vorschriften. Mindestens ein Zettel ist älter als die Wand.',
      docs: ['pausenordnung', 'warnung', 'mitteilung', 'aushang'],
    },
    maschine: {
      label: 'Kaffeemaschine', pos: [13.2, 39, 10.6, 25], dot: [93, 5],
      text: 'Die Kaffeemaschine KM-7. Ihr Display meldet KALIBRIERMODUS, und zwar mit einer gewissen Genugtuung. An der Seite klebt die Getränkeverordnung.',
      docs: ['getraenke'],
      puzzle: 'kaffee',
    },
    wasserkocher: {
      label: 'Wasserkocher & Teedose', pos: [28.6, 44, 8, 18], dot: [84, 27],
      text: 'Ein Wasserkocher, der keinen Antrag braucht, und R-3MIs Teedose.',
      docs: ['teedose'],
    },
    geschirr: {
      label: 'Geschirrschrank', pos: [11.6, 62.5, 24.8, 17.5],
      text: 'Hinter den Türen der Theke: Tassen, Becher, sechs unbenutzte Gästetassen.',
    },
    tisch: {
      label: 'Tisch 2 (Ruhezone)', pos: [38.4, 55, 15.6, 20.5], dot: [50, 25],
      text: 'Tisch 2, die Ruhezone. Zwei Stühle. An der Tischkante ist eine laminierte Anleitung befestigt. Tisch 1 wurde für einen Raum mit 400 Stühlen angefordert. Er ist dort nie angekommen.',
      docs: ['hinsetzen'],
    },
    fundkiste: {
      label: 'Fundkiste', pos: [44.4, 75.8, 5.2, 6.6], dot: [94, 6],
      text: 'Eine Kiste mit der Aufschrift FUNDSACHEN. Sie wird von niemandem vermisst.',
      docs: ['fundkiste'],
    },
    radio: {
      label: 'Radio', pos: [41, 32, 8.6, 14], dot: [84, 18],
      text: 'Ein kleines Radio auf einem Wandbrett. Es läuft nicht: Der Stecker hängt neben der Steckdose.',
    },
    terminal: {
      label: 'Terminal', pos: [56.5, 30, 15, 31], dot: [95, 5],
      text: 'Das Terminal der Kantine. Hier werden Pausen beantragt, geprüft, genehmigt und in seltenen Fällen sogar genommen.',
    },
    r3mi: {
      label: 'R-3MI', pos: [50, 43, 6, 38], dot: [82, 20],
      text: 'R-3MI. Hochgewachsene Wartungseinheit mit Antenne und einem grünen Auge, das nie lange stillhält. Trinkt Tee. Hält Kaffee für ein Missverständnis.',
    },
    vtgm: {
      label: 'V-TGM', pos: [72.2, 56, 6.4, 25], dot: [90, 22],
      text: 'V-TGM. Kugelförmige Einheit mit Messröhrchen und einem roten Auge. Ruhig, präzise, belesen. Trinkt Kaffee. Kein Spielraum für Verhandlungen.',
    },
    dienstplan: {
      label: 'Dienstplantafel', pos: [73.8, 16.5, 11.4, 22.5],
      text: 'Die Dienstplantafel. Fünf Einheiten, ein Pausenfenster, mehrere Regeln und Magnete, die schon bessere Pläne gesehen haben.',
      docs: ['planregeln'],
      puzzle: 'dienstplan',
    },
    pflanze: {
      label: 'Zimmerpflanze', pos: [86.2, 43.5, 7, 27], dot: [82, 12],
      text: 'Eine Zimmerpflanze. Sie hat mehrere Protokolle überlebt und lässt sich davon nichts anmerken. Am Topf kleben ein Etikett und ein Preisschild: GRÖSSE S.',
      docs: ['beschluss'],
    },
    anzeige: {
      label: 'Ruheanzeige', pos: [86.4, 18, 6.2, 14],
      text: 'Die Statusanzeige neben der Tür. Sie soll anzeigen, dass die Kantine nicht gestört werden darf. Derzeit zeigt sie Rauschen. Gestört wird trotzdem.',
      puzzle: 'anzeige',
    },
    tuer: {
      label: 'Tür & Raumverzeichnis', pos: [93.4, 20, 6.2, 58], dot: [80, 14],
      text: 'Die Tür zum Flur. Daneben das Raumverzeichnis des Sektors. Über dem Rahmen zählt eine Anzeige mit, wer gerade hier ist. Sie zeigt: ANWESEND 3.',
      docs: ['raumverzeichnis'],
    },
  };

  /* The canteen's cups, behind the counter doors. */
  const CUPS = {
    vtgm:  'V-TGMs Tasse: schwarz, roter Rand. Aufschrift »V-TGM. NUR KAFFEE.« Innen ein Füllstrich: 240 ML.',
    r3mi:  'R-3MIs Becher: hell, grüner Rand, leicht angeschlagen. Aufschrift »TEE«. Fassungsvermögen 350 ml.',
    gaeste:'Sechs Gästetassen. Seit der Inbetriebnahme unbenutzt. Die Anlage empfängt keine Gäste.',
  };

  /* ─── WHAT TO DO NEXT ──────────────────────────────────────────
     Always visible. Says what, never how. */
  function objectives(flags) {
    const f = flags || {};
    if (!f.antrag) return ['Pausenantrag am Terminal ausfüllen und einreichen.'];
    if (!f.kaffee || !f.dienstplan) {
      const out = [];
      if (!f.kaffee) out.push('Kaffeemaschine kalibrieren und V-TGMs Kaffee brühen.');
      if (!f.dienstplan) out.push('Dienstplan aufstellen: lückenlose Besetzung, gemeinsame Pause.');
      return out;
    }
    if (!f.anzeige) return ['Ruheanzeige neben der Tür reparieren.'];
    if (!f.fertig) return ['Am Terminal die Pause beginnen.'];
    return ['Pause genießen. Das Protokoll ist abgeschlossen.'];
  }

  return { DOCS, NOTES, OBJECTS, CUPS, objectives };
})();

if (typeof window !== 'undefined') window.PPContent = PPContent;
if (typeof module !== 'undefined') module.exports = PPContent;
