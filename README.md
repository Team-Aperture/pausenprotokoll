# Die Kalibrierungsanlage: Pausenprotokoll

Ein Zusatzprotokoll aus der Kalibrierungsanlage. Team_Aperture.

> **Erholung muss man sich verdienen.**

R-3MI will Tee. V-TGM braucht Kaffee. Die Anlage hat beschlossen, dass eine
Pause ein genehmigungspflichtiges Verfahren ist — mit Antrag, kalibrierter
Kaffeemaschine, lückenlosem Dienstplan und einer funktionierenden
Statusanzeige an der Tür. Erst dann darf nichts getan werden. Zehn Sekunden
lang.

Ein kleines Rätselabenteuer in der Kantine von Sektor 7C, eine Art Escape
Room, bei dem das Ziel nicht der Ausgang ist, sondern ein Stuhl und ein
heißes Getränk.

* **Spieldauer:** etwa 15–25 Minuten beim ersten Mal (Zielwert, kein Minimum).
* **Schwierigkeit:** angepeilt 3,0 von 5 — bewusst anspruchsvoller als das
  entspanntere Fangprotokoll.
* **Technik:** statische Seite für GitHub Pages. HTML, CSS, JavaScript, kein
  Build, kein Backend, kein Konto, keine Downloads. Deutsch; R-3MI spricht
  Deutsch, V-TGM Englisch mit deutschen Untertiteln, die Anlage Deutsch.

**Version 2.0** ersetzt das frühere Spielprinzip vollständig. Die alte
Achtrunden-Meldungssimulation („lerne, nichts zu tun“) ist weg; ihr Archiv
lebt als Witz im Terminal weiter. Geblieben sind die Kantine, die beiden
Einheiten, die Kamerafahrt ins Terminal, Musik und Klang, die Zehn-Sekunden-
Abschlusskalibrierung, der Netzschalter und die Zieldaten-Verschleierung. Die
alte Version steht in der Git-Historie.

---

## Ablauf

| # | Station | Wo | Kern |
|---|---------|----|------|
| — | Einführung | Kantine | Die Anlage erklärt Pausen für antragspflichtig. V-TGM ist nicht erfreut. |
| 1 | **Der Pausenantrag** | Terminal | Gitterformular aus Fachbegriffen der Kantine |
| 2 | **Koffeinkalibrierung** | Kaffeemaschine | Exakte Menge mit zwei unmarkierten Kammern abmessen |
| 3 | **Der Dienstplan** | Dienstplantafel | Überlappende Pausen, lückenlose Besetzung |
| 4 | **Die Ruheanzeige** | Anzeige an der Tür | Bild aus Zeilen- und Spaltenzahlen rekonstruieren |
| 5 | **Endlich Ruhe** | Terminal → Tisch 2 | Zehn Sekunden nichts tun. Ein Knopf will gedrückt werden. |

Der Antrag kommt zuerst, weil er die Maschine und die Tafel freischaltet.
Kaffee und Dienstplan sind danach in beliebiger Reihenfolge lösbar; die
Ruheanzeige folgt, wenn beide genehmigt sind. Das Terminal führt die
**Pausenfreigabe** als Checkliste mit vier Punkten (✓ erledigt, ○ offen,
✕ gesperrt), oben im Raum steht immer das aktuelle Ziel — was zu tun ist,
nie wie.

---

## Die Kantine

Der Raum ist das Spiel. Gezeichnet in CSS und Inline-SVG, warm, braun,
Lampenlicht; das Terminal ist das einzige kalte Ding darin. Die Kamera
treibt unter dem Hauptmenü durch den Raum, hält für die Einführung auf den
beiden Einheiten und gehört danach dem Spieler.

**Umsehen:** ◀ ▶ an den Rändern, Wischen/Ziehen, Mausrad oder Pfeiltasten.
Ein mit der Tastatur fokussierter Gegenstand wird automatisch ins Bild
geholt.

**Untersuchen:** Gegenstände sind echte Schaltflächen über der Zeichnung.
Ein Punkt mit „!“ markiert, was noch nicht angesehen wurde (und Gegenstände,
die gerade freigeschaltet wurden); ein ✓ markiert Gelöstes. Im Menü lassen
sich **Beschriftungen** für alle Gegenstände einblenden. Kein Pixelsuchen.

| Gegenstand | Was es dort gibt |
|---|---|
| Schwarzes Brett | Pausenordnung (§1–§5), eine Warnung zu V-TGMs Tasse, eine vergilbte Mitteilung über das alte Meldungssystem |
| Wartungsschrank | Handbuch der Kaffeemaschine, Reparaturanleitung der Ruheanzeige, eine Schraube mit dem Etikett WICHTIG |
| Kaffeemaschine | Getränkeverordnung; nach dem Antrag: Rätsel 2 |
| Wasserkocher & Teedose | R-3MIs Tee — freiwillig, formlos, ohne Antrag (und er erwähnt das) |
| Geschirrschrank | V-TGMs Tasse (Füllstrich 240 ml), R-3MIs Becher, sechs unbenutzte Gästetassen |
| Tisch 2 / Ruhezone | Zwei Stühle, eine zwölfseitige Anleitung zum Hinsetzen |
| Fundkiste | Ein Regenschirm, eine Socke, ein Puzzleteil. R-3MI: „Nein.“ |
| Terminal | Pausenfreigabe, Pausenantrag, Meldungsarchiv |
| Dienstplantafel | Regeln; nach dem Antrag: Rätsel 3 |
| Zimmerpflanze | Beschluss 7C/12 (die Pflanze zählt nicht als Einheit); gießen ist erlaubt |
| Ruheanzeige | Rauschen; nach Kaffee und Dienstplan: Rätsel 4 |
| Tür & Raumverzeichnis | Räume und ihr Zweck; der Flur ist kein Pausenort |
| R-3MI, V-TGM | Beschreibung und, je nach Fortschritt, ein paar Worte |

Der Raum verändert sich mit: V-TGMs Tasse wandert unter die Maschine, die
Statuslampe der Maschine springt von Rot auf Grün, R-3MI und V-TGM halten
ihre Getränke (mit Dampf), die Anzeige an der Tür zeigt nach der Reparatur
das Piktogramm, der Bildschirm im Raum meldet den Stand — und am Ende sitzen
beide an Tisch 2.

### Notizbuch

Schreibt sich selbst. Drei Reiter:

* **Ziele** — aktuelles Ziel, die vier Punkte der Pausenfreigabe, das
  freiwillige (Tee).
* **Notizen** — kurze Fakten, die beim Untersuchen anfallen („V-TGMs Tasse:
  Füllstrich bei 240 ml“, „1 KE = 40 ml“ …).
* **Dokumente** — jedes gelesene Dokument noch einmal, Wort für Wort.

Es löst nichts: Es sagt nie, welcher Begriff in welches Feld gehört oder wie
viel umzufüllen ist. Es erspart nur den Weg zurück durch den Raum.

### Hinweise

Pro Rätsel eine Leiter mit drei Stufen, wie in KA-II: **Beobachtung**
(wo man hinsehen sollte) → **Zusammenhang/Methode** → **direkte Hilfe bei
einer konkreten Folgerung**. R-3MI und V-TGM sprechen sie in ihrer eigenen
Art. Hinweise lügen nie, kosten nichts, wirken sich nicht auf die Bewertung
aus und bleiben lesbar, solange das Rätsel offen ist. Außerhalb eines
Rätsels beantwortet [ HINWEIS ] die Frage „Was jetzt?“ mit einem Ort, nie
mit einer Lösung.

---

## Die vier Rätsel

Für jedes Pflichträtsel wurde geprüft: Was tut man körperlich? Welches
Denken braucht es? Welche Regeln und Zustandsübergänge gibt es? Ist das
grundlegend anders als in KA-I und KA-II? Gehört es in eine Kantine?
Grundlage für den Abgleich: KA-IIs `DIFFICULTY.md` und Rätselcode
(Symboltür, Rohrweg, Doppelsignal, Tau-Sequenz, Frostmuster/Partition,
Belichtung, Vierfach-Schloss mit Muster/Gewicht/Takt/Ausrichtung,
Schaltgalerie, Druckbudget, Markierung, Blackbox, Echtheitsprüfung,
Rekonstruktion) sowie die im Auftrag genannte Ausschlussliste. **Das
KA-I-Repository war in dieser Arbeitssitzung nicht zugänglich**; für KA-I
gilt daher die Liste aus dem Auftrag als Mindestausschluss.

Alle Rätsel sind von Hand entworfen (keine Zufallsgenerierung) und
maschinell geprüft, siehe [Tests](#tests).

### 1 · Der Pausenantrag — Wort- und Dokumentenlogik (≈ 2,5–3/5)

Vordruck 7C/P-1 ist ein **Gitterformular**: sieben Felder, die sich wie ein
Kreuzworträtsel Buchstaben teilen („platzsparend“, sagt die Anlage). Jedes
Feld nennt seine Quelle — Pausenordnung, Raumverzeichnis,
Getränkeverordnung, Beschluss 7C/12 — und die Quelle bietet jeweils mehrere
amtliche Begriffe an. Welcher passt, entscheidet das genaue Lesen:

* 15 Minuten sind „15 Minuten oder mehr“ → RUHEPAUSE, nicht KURZPAUSE;
* der Ort muss zum Zweck der Pausenart passen → RUHEZONE, nicht KANTINE;
* die Haupttätigkeit darf „kein Ergebnis hervorbringen“ → nicht SITZEN
  (angewärmter Stuhl), nicht TRINKEN (leere Tasse);
* die Pflanze zählt nicht → ZWEI, nicht DREI;
* „die Einheit mit Antenne“ und „die kugelförmige Einheit“ verlangen einen
  Blick auf R-3MI und V-TGM — Tee und Kaffee.

Wo zwei Felder sich kreuzen, entscheidet der gemeinsame Buchstabe zwischen
gleich langen Kandidaten. Eingabe per Tippen (Umlaute als ein Feld; AE/OE/UE
werden erkannt, ß wird SS), per Vorschlag aus den gelesenen Unterlagen oder
am Desktop direkt ins Gitter. Beim Einreichen werden falsche Felder
**BEANSTANDET** gestempelt (schraffiert, nicht nur farbig) — alle anderen
Einträge bleiben stehen.

*Warum neu:* kein Symbol- oder Codeschloss, keine Wahr/Falsch-Tafel, kein
Fragment-Zusammenbau. Die Abhängigkeit der Einträge voneinander ist der Kern.
*Geprüft:* Jede Antwort steht in einem Kantinendokument; mit allen
Dokumentbegriffen als Kandidaten lassen die Kreuzungen genau zwei Füllungen
übrig, die sich nur in KAFFEE/WASSER unterscheiden — dort braucht es V-TGM.

### 2 · Koffeinkalibrierung — Umfülllogik (≈ 3/5)

Die Kaffeemaschine KM-7 brüht erst, wenn sie genau eine Tassenfüllung der
anfordernden Einheit gebrüht hat. Sie misst mit zwei **unmarkierten**
Kammern (A = 4 KE, B = 9 KE), der Vorrat ist unbegrenzt. Arbeitsschritte:
FÜLLEN, LEEREN, UMFÜLLEN (bis eine leer oder die andere voll ist), in die
BRÜHKAMMER — und die nimmt **eine Füllung je Vorgang**, immer die ganze
Kammer. Die Menge selbst steht nirgends: V-TGMs Tasse hat einen Füllstrich
bei 240 ml, das Handbuch im Wartungsschrank sagt 1 KE = 40 ml.

Sichtbare Füllstände mit Skala und Zahl, animiertes Umfüllen, eine Vorschau,
was der nächste Schritt täte, kurze Klänge, ein Brühvorgang mit Strahl,
Tasse und Dampf. Alles per Antippen, kein Ziehen, kein Timing. Unbegrenztes
Rückgängig, Zurücksetzen kostet nichts, ein falscher Brühvorgang wird
weggeschüttet (V-TGM kommentiert). Ein nicht möglicher Schritt sagt, warum.

*Warum neu:* kein Gewichtsvergleich, kein Ressourcenbudget — der Kern ist
umkehrbares Schließen über Zustandsfolgen. *Geprüft:* Ziel erreichbar,
kürzeste Folge 9 Schritte (inkl. Brühen), kein Sackgassenzustand. Jede
gültige Folge wird akzeptiert.

### 3 · Der Dienstplan — überlappende Intervalle (≈ 3–3,5/5)

Fünf Einheiten, eine Pause je Einheit (30 oder 45 Minuten), Pausenfenster
12:00–13:45 in Viertelstunden. Regeln:

* LEITSTAND und WARTUNG jederzeit mit mindestens einer anwesenden,
  qualifizierten Einheit besetzt;
* Lieferung 13:00–13:30: WARTUNG doppelt besetzt;
* die Ruhezone hat **zwei Stühle** — höchstens zwei gleichzeitig in Pause
  (eine Anspielung auf das Raumverzeichnis aus Rätsel 1);
* W-04 kalibriert bis 13:00 den Leitstand;
* R-3MI und V-TGM: mindestens 30 Minuten gemeinsam.

Pause antippen, dann einen Zeitpunkt antippen — oder ◀ ▶, oder Pfeiltasten.
Unter dem Plan zeigen drei Zeilen die Besetzung je Viertelstunde als Zahl
und ✓/✗. Beim Einreichen nennt die Anlage, *was* verletzt ist, nie, was zu
tun wäre. Start ist der „automatische Vorschlag der Anlage“: alle so früh
wie erlaubt, effizient und falsch.

*Warum neu:* keine lineare Reihenfolge und kein Takt — es geht darum, wer
**gleichzeitig** fehlt. *Geprüft:* Von 1 800 möglichen Plänen ist genau einer
gültig, und **jede Regel ist nötig** (ohne eine beliebige gibt es mehrere).
Der Prüfer vergleicht nie mit einer gespeicherten Lösung, sondern prüft die
Regeln.

### 4 · Die Ruheanzeige — Bildlogik (≈ 3–3,5/5)

Die Anzeige neben der Tür hat ihr Bild verloren; die Anlage speichert keine
Bilder, sie beschreibt sie. 9 × 9 Lampen, Zahlen vor jeder Zeile und über
jeder Spalte nennen die Längen der leuchtenden Gruppen. Das Ergebnis ist das
genehmigte Piktogramm PAUSENMODUS: eine Tasse mit Dampf.

Werkzeuge: **● LAMPE**, **× DUNKEL** (Notiz für sicher dunkle Lampen),
**○ LÖSCHEN** — als Schaltflächen, nie nur Rechtsklick. Mit Maus/Stift lässt
sich über mehrere Lampen streichen, auf dem Telefon wird einzeln getippt.
Tastatur: Pfeiltasten, Leertaste, X, Entf. Rückgängig und Alles-Löschen.
Eine Kurzanleitung mit Mini-Beispiel ist beim ersten Öffnen aufgeklappt.

Rückmeldung bewusst leise: Eine Zahlenreihe hakt sich ab, wenn die
**eigenen** Lampen der Zeile zu ihr passen — das verrät nichts über die
Lösung. Es gibt keine Richtig/Falsch-Anzeige pro Lampe.

*Warum neu:* reine Zeilen-Spalten-Deduktion, weder Beobachtung noch
Routing noch Sortierung. *Geprüft:* genau eine Lösung; reine Zeilen- und
Spaltenlogik löst sie vollständig ohne Raten.

### Endlich Ruhe

Sind alle vier Punkte erledigt, gibt es am Terminal **[ PAUSE BEGINNEN ]**.
Die Kamera fährt zurück, R-3MI und V-TGM setzen sich mit Tee und Kaffee an
Tisch 2, der Raum wird dunkler und wärmer — und die Abschlusskalibrierung
aus dem Original beginnt: **NICHTS TUN**, zehn Sekunden. Nach drei Sekunden
erscheint ein Knopf, der nicht gedrückt werden muss, und wird von Sekunde zu
Sekunde verlockender. Wer drückt, startet **nur die zehn Sekunden** neu.
Nichts Gelöstes geht verloren.

---

## Bewertung

Der Pausenbescheid bewertet ausschließlich die letzten zehn Sekunden —
Hinweise, beanstandete Anträge oder falsch gebrühter Kaffee kosten nichts.

| Rang | Name | Bedingung |
|---|---|---|
| **A** | VORSCHRIFTSMÄSSIG ENTSPANNT | kein Druck auf den Knopf |
| **B** | AUSREICHEND ERHOLT | 1–2 Zurücksetzungen |
| **C** | PAUSE NICHT GANZ VERSTANDEN | 3–4 |
| **D** | **R-3MI** | 5 oder mehr — die Anlage hat dafür eigens einen Namen vergeben |
| **S** | BITTE NICHT STÖREN | siehe Netzschalter |

Danach der Abspann: R-3MI fragt, wie lange das gedauert hat („Länger als die
eigentliche Pause“), die Anlage nennt die nächste genehmigte Pause (in sechs
Stunden, und zählt herunter), dann die **Zieldaten**. **Eine normale
Fertigstellung gibt die Zieldaten immer frei**, unabhängig vom Rang.
Abspann und Zieldaten lassen sich danach jederzeit über das Hauptmenü erneut
ansehen, ohne etwas zu wiederholen; die Kantine bleibt mit allem Gelösten
begehbar.

[ AUSZUG KOPIEREN ] kopiert einen kurzen Protokollauszug im Ton der Anlage —
nie mit Zieldaten.

### Erfolge

Zwölf, keiner ist für irgendetwas nötig, keiner verlangt einen zweiten
Durchlauf: FORMULARFLÜSTERER (Antrag beim ersten Einreichen), KOFFEIN-
KALIBRIERUNG (kürzeste Schrittzahl), V-TGMS LIEBLINGSPERSON (ihr Kaffee vor
seinem Tee), TEE STATT DRAMA, MEISTER DER PAUSENPLANUNG (Dienstplan beim
ersten Einreichen), PIXELGENAU (keine falsche Lampe eingeschaltet),
AKTENKUNDIG (alles untersucht, auch das Archiv), ERHOLUNG MUSS MAN SICH
VERDIENEN, SELBSTBEHERRSCHUNG (Finale ohne Zurücksetzung), ÜBERQUALIFIZIERT
FÜR EINE PAUSE (ohne Hinweis), D-RANG und — undokumentiert — BITTE NICHT
STÖREN.

---

## Der Netzschalter

Das kleine grüne Lämpchen auf dem Schild des Terminals ist ein echter
Schalter. **Gedrückt halten**, und der Bildschirm geht aus. (Die
Pausenordnung bittet ausdrücklich darum, das Terminal während der Pause
eingeschaltet zu lassen.)

Die Anlage verbucht das als Abbruch. Es ist gleichzeitig die einzige
vollständig richtige Antwort auf eine Pause: ein Zeitraum, in dem man nicht
erreichbar ist. Also **Rang S — BITTE NICHT STÖREN**, eigene Reaktion der
beiden (V-TGM merkt an, falls sie noch keinen Kaffee hat), und **keine
Zieldaten**: Das Protokoll ist nicht abgeschlossen. Danach
**[ MONITOR WIEDER EINSCHALTEN ]** — zurück in die Kantine, aller
Fortschritt ist noch da, der normale Weg bleibt offen.

Gedrückt halten statt klicken (auch per Tastatur: Enter/Leertaste halten),
damit es eine Entscheidung ist und kein Versehen. Erreichbar, solange man am
Terminal ist, auf Desktop und Telefon (dort sitzt das Lämpchen auf einer
schmalen Leiste über dem Bildschirm).

---

## Zieldaten

Am Ende des Abspanns stehen die Zieldaten: sichtbar, zum Kopieren antippbar,
im Repository bewusst als Platzhalter (`N 00° 00.000 · E 000° 00.000`).
Der Block ist in `js/results.js` mit `▼▼▼ ECHTE ZIELDATEN HIER EINTRAGEN ▼▼▼`
markiert. Umbrochen wird die Anzeige nur zwischen N- und E-Hälfte.

**Bitte nicht im Klartext eintragen.** Alles, was das Spiel anzeigen kann,
steht in seinem Quelltext. Stattdessen:

1. `werkzeuge/zieldaten.html` im Browser öffnen,
2. die Koordinaten genau so eintippen, wie sie erscheinen sollen,
3. den erzeugten Code (`PP1:…`) statt des Platzhalters in
   `const ZIELDATEN = '…';` einsetzen.

Entschlüsselt wird erst im Moment der Freigabe (`js/zieldaten.js`). Das ist
**Verschleierung, keine Verschlüsselung**: gegen den schnellen Blick in den
Quelltext und eine Textsuche, nicht gegen jemanden, der den Code ausführt.
Vor der Freigabe stehen die Zieldaten nirgends im Dokument, in keiner
Meldung, keinem Log und keinem Protokollauszug.

---

## Speicherung

`localStorage`, Schlüssel `pp_state_v2`. Gespeichert werden: Fortschritt
(Freigaben, gelesene Dokumente, Notizen, der Arbeitsstand jedes Rätsels —
Formular, Kammern samt Rückgängig-Verlauf, Dienstplan, Lampen), angeforderte
Hinweise, Freiwilliges, Erfolge, Einstellungen (Ton, Beschriftungen) und der
letzte abgeschlossene Bescheid. Ein Neuladen setzt genau dort fort.

* **Alte Spielstände** (`pp_state_v1`, das Achtrundenspiel) werden nie als
  Fortschritt gelesen. Übernommen werden nur die Toneinstellung und die zwei
  Erfolge, deren Bedeutung den Umbau überlebt hat: BITTE NICHT STÖREN und
  SELBSTBEHERRSCHUNG. Der alte Schlüssel bleibt unangetastet.
* **[ NEU BEGINNEN ]** fragt nach. Erfolge und bereits freigegebene Zieldaten
  bleiben erhalten.
* Ein Browser, der nichts speichert, wird einmal leise erwähnt; gespielt
  werden kann trotzdem.

---

## Bedienung, Barrierefreiheit

* **Maus, Tastatur, Touch** — alles. Gegenstände, Formularfelder,
  Dienstplanzellen und Lampen sind echte Schaltflächen mit Beschriftung.
* **Sichtbarer Fokus** überall; Dialoge holen den Fokus hinein, halten Tab
  darin, schließen mit Escape und geben den Fokus an den Auslöser zurück.
  Escape im Raum öffnet das Menü, im Terminal geht es eine Ebene zurück.
* **Nie nur Farbe:** Zustände stehen als Text oder Symbol da (✓/✗/✕/○,
  BEANSTANDET, Schraffur, Zahlen).
* **Ton ist optional.** Kein Rätsel braucht Klang; jede Rückmeldung ist auch
  sichtbar. Dialogzeilen gehen vollständig an Screenreader (das
  Schreibmaschinentippen ist nur optisch).
* **Weniger Bewegung** (`prefers-reduced-motion`): keine Kamerafahrten,
  kein Tippen, keine Pulse; der Lockknopf im Finale bleibt sichtbar markiert.
* **Stabile Hitboxen:** Kein klickbares Element wird durch Hover, Fokus,
  Druck oder Animation verschoben oder skaliert — reagiert wird nur auf
  inneren Ebenen (`::before`, Ringe, Punkte). Auch das Hauptmenü blendet
  seine Schaltflächen nur noch ein, statt sie hineingleiten zu lassen.
* **Mobil ab 360 px**, Hoch- und Querformat, nichts erzwingt eine Richtung.
  Dialoge und Nahansichten machen der Dialogleiste Platz, statt Bedienelemente
  zu verdecken.

---

## Kanon

Die Kalibrierungsanlage hat ihre eigene Welt. Was das Spiel am Ende
ausgibt, sind **Zieldaten** im Sinne dieser Welt — das Spiel erklärt nie,
wozu man sie draußen verwenden könnte, und nennt keine Begriffe aus der
echten Welt, die diese nicht kennt. R-3MI und V-TGM heißen R-3MI und V-TGM,
niemals anders. Alles bleibt familienfreundlich.

`js/canon.js` hält die Regeln an einer Stelle: Jede gesprochene Zeile wird
zur Laufzeit geprüft (Probleme werden protokolliert, nie angezeigt), und
`tests/verify.js` prüft jeden spielerseitigen Text im Repository dagegen.

---

## Ton

Prozedurales Web Audio wie in KA-II, keine Dateien außer der Musik: kurze
Klänge für Papier, Tasten, Umfüllen, Ablauf, Brühen, Wasserkocher, Tasse,
Lampen, Stempel. Das **KLONK** bleibt reserviert für Dinge, die sich im Raum
physisch verändern (eine Freigabe, das Ausschalten des Monitors). Das
Brummen der Anlage verstummt für die Abschlusskalibrierung.

**Musik:** `assets/music/kantine-loop.mp3` — zum Wechseln ersetzen, der Code
kennt nur diesen Pfad. Gedämpft im Menü (wie durch die Wand), offen in der
Kantine, geduckt unter Dialog, still im Finale. Ohne Datei läuft das Spiel
einfach ohne Musik.

---

## Aufbau

```
index.html            Raum, HUD, Terminal, Dialoge, Finale, Abspann
css/base.css          KA-II-Tokens, Schaltflächensystem (stabile Hitboxen)
css/facility.css      Anlagen-Chrom: Systemleiste, Dialogleiste, Overlays
css/cafeteria.css     Kantine, Kamera, Hauptmenü, Monitor
css/room.css          Gegenstände, HUD, Papier, Nahansichten, Einheiten
css/game.css          Terminal-Oberfläche, Notizbuch, Hinweise, Finale, Bescheid, Abspann
css/puzzles.css       die vier Rätsel
css/responsive.css    kleine/kurze Bildschirme, weniger Bewegung
js/canon.js           Kanonregeln (Begriffe, Namen, Ton)
js/content.js         alle Dokumente, Gegenstände, Notizen, Ziele
js/state.js           Speicherung v2, Übernahme aus v1
js/story.js           der Ablauf: was Gegenstände tun, wer was sagt, Freigaben, Erfolge
js/room.js            Hotspots, HUD, Untersuchen, Nahansicht, Ruheanzeige im Raum
js/cafeteria.js       Kamera: Drift, Einführung, Umsehen, Fahrt ins Terminal und zurück
js/terminal.js        Pausenfreigabe, Antrag, Meldungsarchiv
js/puzzles/antrag.js       Rätsel 1 (Modell + Oberfläche)
js/puzzles/kaffee.js       Rätsel 2
js/puzzles/dienstplan.js   Rätsel 3
js/puzzles/anzeige.js      Rätsel 4
js/hints.js           Hinweisleitern
js/notebook.js        Notizbuch
js/finale.js          Endlich Ruhe — die zehn Sekunden
js/results.js         Ränge, Erfolge, Bescheid, Abspann, Zieldaten, geheimes Ende
js/power.js           Netzschalter (halten)
js/dialogue.js        Dialogleiste, Porträts, Figuren
js/audio.js, js/music.js, js/boot.js, js/zieldaten.js, js/app.js
werkzeuge/zieldaten.html   Betreiberwerkzeug: Zieldaten verschleiern
tests/verify.js       automatische Prüfung (Node)
```

Jedes Rätselmodul trennt ein reines Modell (in Node ladbar) von seiner
Oberfläche; die Tests prüfen das Modell, das auch das Spiel benutzt.

---

## Tests

```
node tests/verify.js
```

Prüft aus den Spielmodulen selbst: Konsistenz und Eindeutigkeit des
Antragsgitters, Erreichbarkeit und kürzeste Folge der Koffeinkalibrierung
(keine Sackgassen), genau einen gültigen Dienstplan mit notwendigen Regeln,
eindeutige und rein logisch lösbare Ruheanzeige, und den Kanon in allen
spielerseitigen Texten.

Zusätzlich wurde das Spiel in headless Chromium (Playwright) automatisch
komplett durchgespielt — bei 1920×1080, 1366×768, 1280×720 (auch mit
reduzierter Bewegung), 390×844, 360×640 und 740×360 — sowie gezielt geprüft:
Fortsetzen nach Neuladen, Übernahme eines alten Spielstands, geheimes Ende
(Fortschritt bleibt, keine Zieldaten), Hinweise und Notizbuch,
Tastaturbedienung und Fokusrückgabe, Löschen mit Nachfrage, Wiederansehen von
Abspann und Zieldaten, Zieldaten nicht vor der Freigabe im Dokument, keine
verschobenen Schaltflächen.

**Das ist automatische Prüfung, kein Spieltest.** Ob die Rätsel sich gut
anfühlen, ob die Schwierigkeitswerte stimmen und ob der Humor trägt, muss ein
echter Durchlauf mit Menschen zeigen. Nicht geprüft: echtes iOS-Safari und
Firefox.

---

## Figuren

**R-3MI** — die hochgewachsene Einheit mit Antenne und grünem Auge.
Ausdrucksstark, ungeduldig, unnötig dramatisch, schnell genervt von der
Bürokratie der Anlage, liebenswert. Trinkt Tee und versteht V-TGMs
Kaffeebegeisterung nicht ganz.

**V-TGM** — die kleinere, kugelförmige Einheit mit rotem Auge. Ruhig,
klug, aufmerksam, praktisch, oft amüsiert über R-3MI, gelegentlich
sarkastisch, immer zugewandt. Mit einer Ausnahme: Kaffee. Eine Kaffeemaschine
im Kalibriermodus ist eines der wenigen Dinge, die sie aus der Ruhe bringen.
