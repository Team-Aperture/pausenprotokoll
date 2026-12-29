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

**Version 2.2** ist der Feinschliff. Am Tisch haben R-3MI und V-TGM jetzt
Beine, und im Finale steht ihnen nichts mehr im Bild: Die zehn Sekunden
zählen oben im Fenster, darunter sitzen die beiden im Lampenlicht. Die Musik
ist ein Programm von gut fünf Minuten mit Pausen statt einer Minute in
Schleife. Dazu mehr Pointen, ein aufgeräumter Pausenbescheid und ein gutes
Dutzend behobener Fehler (der Knopf im Finale sprang, sobald die beiden
redeten; am quer gehaltenen Telefon lag die erste Zeile des Terminals hinter
der Kopfleiste; Erfolgskarten lagen auf den Knöpfen; …). Die Szene nach dem
Abspann aus 2.1 gibt es nicht mehr. Rätsel, Lösungen und Zeichenstil sind
dieselben. Spielstände aus 2.0 und 2.1 gelten weiter.

**Version 2.1** behebt die Fehler von 2.0, die im Spiel auffallen konnten
(verlorener Kaffee beim Weggehen, ein totes Terminal, unsichtbare
Erfolgsmeldungen, unlesbar blasse Schrift, …), und lässt die Kantine leben:
Der Raum zeigt, was man in ihm getan hat, und die beiden Einheiten setzen
sich wirklich hin.

**Version 2.0** hat das frühere Spielprinzip vollständig ersetzt. Die alte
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
| — | Abspann | Kantine | Zieldaten. Danach bleibt die Kantine offen, und die beiden bleiben sitzen. |

Der Antrag kommt zuerst, weil er die Maschine und die Tafel freischaltet.
Kaffee und Dienstplan sind danach in beliebiger Reihenfolge lösbar; die
Ruheanzeige folgt, wenn beide genehmigt sind. Das Terminal führt die
**Pausenfreigabe** als Checkliste mit vier Punkten (✓ erledigt, ○ offen,
✕ gesperrt); sind alle vier erfüllt, steht [ PAUSE BEGINNEN ] über der Liste.
Oben im Raum steht immer das aktuelle Ziel — was zu tun ist, nie wie.

---

## Die Kantine

Der Raum ist das Spiel. Gezeichnet in CSS und Inline-SVG, warm, braun,
Lampenlicht; das Terminal ist das einzige kalte Ding darin. Die Kamera
treibt unter dem Hauptmenü durch den Raum, hält für die Einführung auf den
beiden Einheiten und gehört danach dem Spieler.

**Umsehen:** ◀ ▶ an den Rändern, Wischen/Ziehen, Mausrad oder Pfeiltasten.
Ein mit der Tastatur fokussierter Gegenstand wird automatisch ins Bild
geholt. Solange etwas gedrückt wird, steht der Raum still.

**Untersuchen:** Gegenstände sind echte Schaltflächen über der Zeichnung.
Ein Punkt mit „!“ markiert, was noch nicht angesehen wurde (und Gegenstände,
die gerade freigeschaltet wurden); ein ✓ markiert Gelöstes. Im Menü lassen
sich **Beschriftungen** für alle Gegenstände einblenden. Kein Pixelsuchen.
Daneben tippen schließt ein Blatt wieder.

| Gegenstand | Was es dort gibt |
|---|---|
| Schwarzes Brett | Pausenordnung (§1–§5), eine Warnung zu V-TGMs Tasse, eine vergilbte Mitteilung über das alte Meldungssystem, ein beidseitiger Aushang (b. w.) |
| Wartungsschrank | Handbuch der Kaffeemaschine, Reparaturanleitung der Ruheanzeige, eine Schraube mit dem Etikett WICHTIG |
| Kaffeemaschine | Getränkeverordnung; nach dem Antrag: Rätsel 2 |
| Wasserkocher & Teedose | R-3MIs Tee — freiwillig, formlos, ohne Antrag (und er erwähnt das) |
| Geschirrschrank | V-TGMs Tasse (roter Rand, Füllstrich 240 ml), R-3MIs Becher (grüner Rand), sechs unbenutzte Gästetassen |
| Tisch 2 / Ruhezone | Zwei Stühle, eine zwölfseitige Anleitung zum Hinsetzen, der Verbleib von Tisch 1 |
| Radio | Läuft nicht. Ist nicht eingesteckt. |
| Fundkiste | Ein Regenschirm, eine Socke, ein Schild, ein Puzzleteil. R-3MI: „Nein.“ |
| Terminal | Pausenfreigabe, Pausenantrag, Meldungsarchiv |
| Dienstplantafel | Regeln; nach dem Antrag: Rätsel 3 |
| Zimmerpflanze | Beschluss 7C/12 (die Pflanze zählt nicht als Einheit); gießen ist erlaubt und bleibt nicht ohne Folgen |
| Ruheanzeige | Rauschen; nach Kaffee und Dienstplan: Rätsel 4 |
| Tür & Raumverzeichnis | Räume und ihr Zweck; der Flur ist kein Pausenort; eine Anzeige zählt die Anwesenden |
| R-3MI, V-TGM | Beschreibung und, je nach Fortschritt, ein paar Worte — reihum, nicht zufällig, damit sich nichts wiederholt, solange es Neues gibt |

Der Raum hält Schritt. Was in einer Nahansicht geändert wurde, sieht man auch
von der anderen Seite der Kantine: Auf der Dienstplantafel liegen die Pausen
so, wie sie gerade geplant sind (und irgendwann der Stempel GENEHMIGT), in den
beiden Fenstern der Maschine steht das Wasser so hoch wie in den Kammern,
V-TGMs Tasse wandert vom Schrank unter die Maschine, die Statuslampe springt
von Rot auf Grün, die Pflanze wächst, die Anzeige an der Tür zeigt nach der
Reparatur das Piktogramm, der Bildschirm meldet den Stand. R-3MI und V-TGM
halten ihre Getränke (mit Dampf) — und sitzen am Ende an Tisch 2, die Tassen
vor sich. R-3MIs Füße reichen nicht bis zum Boden und schaukeln; V-TGM hat
keine Knie und streckt die Stiefel unter den Tisch. „Neu beginnen“ räumt
alles wieder auf.

Ein paar Dinge in diesem Raum werden nie erklärt. Das ist Absicht; sie sind
kein Hinweis auf eines der Rätsel, und hier stehen sie auch nicht. Wer daran
etwas einstellen möchte, findet die Stellen im Code kommentiert
(`js/story.js`, `js/room.js`).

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
mit einer Lösung. Der Knopf hat seinen eigenen Klang: sechs kurze Töne, sechs
Lämpchen neben der Überschrift im selben Takt (`js/signal.js`). Der Takt
gehört zur Serie und wird nicht verändert.

---

## Die vier Rätsel

Für jedes Pflichträtsel wurde geprüft: Was tut man körperlich? Welches
Denken braucht es? Welche Regeln und Zustandsübergänge gibt es? Ist das
grundlegend anders als in KA-I und KA-II? Gehört es in eine Kantine?
Grundlage für den Abgleich: KA-IIs `DIFFICULTY.md` und Rätselcode
(Symboltür, Rohrweg, Doppelsignal, Tau-Sequenz, Frostmuster/Partition,
Belichtung, Vierfach-Schloss mit Muster/Gewicht/Takt/Ausrichtung,
Schaltgalerie, Druckbudget, Markierung, Blackbox, Echtheitsprüfung,
Rekonstruktion), KA-Is Prüfungen (Wandpaneele mit Wahrheit und Lüge, Kerne an
Wandknoten, Rutschwürfel, Spiegelstrahl, Werte eingeben unter Zeitdruck,
Puzzle, Münzzuordnung) sowie die im Auftrag genannte Ausschlussliste. Keine
der vier Mechaniken kommt dort vor.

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
Wer während des Brühens weggeht, bekommt den Kaffee trotzdem.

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

Einen Zeitpunkt antippen, und die Pause dieser Zeile liegt dort — in jeder
Zeile, mit einem Tippen. Oder die Pause mit Finger oder Maus verschieben, mit
◀ ▶, mit den Pfeiltasten. Unter dem Plan zeigen drei Zeilen die Besetzung je
Viertelstunde als Zahl und ✓/✗. Beim Einreichen nennt die Anlage, *was*
verletzt ist, nie, was zu tun wäre. Start ist der „automatische Vorschlag der
Anlage“: alle so früh wie erlaubt, effizient und falsch.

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
sich über mehrere Lampen streichen, auf dem Telefon wird einzeln getippt
(Scrollen über das Feld schaltet nichts ein).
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
Die Kamera fährt zurück, R-3MI und V-TGM sitzen mit Tee und Kaffee an
Tisch 2, die Musik blendet aus, der Raum wird dunkler und wärmer — und die
Abschlusskalibrierung aus dem Original beginnt: **NICHTS TUN**, zehn
Sekunden, wirklich still. Die Zählung steht oben im Fenster, die beiden
sitzen darunter im Lampenlicht, und R-3MIs Füße halten ausnahmsweise still.
Nach drei Sekunden erscheint ein Knopf, der nicht gedrückt werden muss, und
wird von Sekunde zu Sekunde verlockender; bei jedem neuen Versuch lockt er
mit etwas anderem. Er steht dabei immer an derselben Stelle, auch wenn die
beiden zu reden anfangen. Wer drückt, startet **nur die zehn Sekunden** neu.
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

Was R-3MI und V-TGM davon halten, steht am Rand des Bescheids; [ WEITER ]
bleibt am unteren Fensterrand stehen, so lang das Blatt auch ist. Danach der
Abspann: R-3MI fragt, wie lange das gedauert hat („Länger als die eigentliche
Pause“), die Anlage nennt die nächste genehmigte Pause (in sechs Stunden, und
zählt herunter), dann die **Zieldaten**. **Eine normale Fertigstellung gibt
die Zieldaten immer frei**, unabhängig vom Rang. Abspann und Zieldaten lassen
sich danach jederzeit über das Hauptmenü erneut ansehen, ohne etwas zu
wiederholen; die Kantine bleibt mit allem Gelösten begehbar.

**Nachkalibrierung.** Eine zweite Pause gewährt die Anlage nicht, wohl aber
die zehn Sekunden noch einmal: nach dem Abschluss am Terminal. Es zählt der
bessere Versuch, der Rest des Bescheids bleibt, wie er war.

[ AUSZUG KOPIEREN ] kopiert einen kurzen Protokollauszug im Ton der Anlage —
nie mit Zieldaten.

### Erfolge

Zwölf, keiner ist für irgendetwas nötig, und alle zwölf passen in ein und
dasselbe Protokoll — was die ersten zehn Sekunden nicht hergegeben haben,
lässt sich in der Nachkalibrierung nachholen (auch das Gegenteil davon):
FORMULARFLÜSTERER (Antrag beim ersten Einreichen), KOFFEINKALIBRIERUNG
(kürzeste Schrittzahl), V-TGMS LIEBLINGSPERSON (der Kaffee vor R-3MIs Tee),
TEE STATT DRAMA, MEISTER DER PAUSENPLANUNG (Dienstplan beim ersten
Einreichen), PIXELGENAU (keine falsche Lampe eingeschaltet), AKTENKUNDIG
(alles untersucht, auch das Archiv), ERHOLUNG MUSS MAN SICH VERDIENEN,
SELBSTBEHERRSCHUNG (Finale ohne Zurücksetzung), ÜBERQUALIFIZIERT FÜR EINE
PAUSE (ohne Hinweis), D-RANG und — undokumentiert — BITTE NICHT STÖREN.

Ein neuer Erfolg meldet sich mit einer Karte, auch am Terminal und in jeder
Nahansicht. Eine nach der anderen, nie über einem Gespräch, einem Dialog oder
dem Ende; was gleichzeitig kommt, wartet. Die Karte legt sich unter die
Knöpfe am oberen Rand, nie darauf.

---

## Der Netzschalter

Das kleine grüne Lämpchen auf dem Schild des Terminals ist ein echter
Schalter. **Gedrückt halten**, und der Bildschirm geht aus. (Die
Pausenordnung bittet ausdrücklich darum, das Terminal während der Pause
eingeschaltet zu lassen.)

Die Anlage verbucht das als Abbruch. Es ist gleichzeitig die einzige
vollständig richtige Antwort auf eine Pause: ein Zeitraum, in dem man nicht
erreichbar ist. Also **Rang S — BITTE NICHT STÖREN**, eigene Reaktion der
beiden (V-TGM merkt an, falls der Kaffee noch fehlt), und **keine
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
Hinweise, Freiwilliges, Erfolge, Einstellungen (Ton, Musik, Beschriftungen)
und der letzte abgeschlossene Bescheid. Ein Neuladen setzt genau dort fort.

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
* **Alles, was von selbst abläuft, ist überspringbar:** Einführung und
  Abspann, immer mit demselben Knopf in derselben Ecke oder mit Escape.
* **Lesbar:** Schrift hat mindestens 4,5 : 1 Kontrast, große Überschriften
  mindestens 3 : 1. Ausgenommen sind gesperrte Schaltflächen und die Gravur
  auf dem Schild des Terminals.
* **Nie nur Farbe:** Zustände stehen als Text oder Symbol da (✓/✗/✕/○,
  BEANSTANDET, Schraffur, Zahlen).
* **Ton ist optional.** Kein Rätsel braucht Klang; jede Rückmeldung ist auch
  sichtbar. Dialogzeilen gehen vollständig an Screenreader (das
  Schreibmaschinentippen ist nur optisch).
* **Weniger Bewegung** (`prefers-reduced-motion`): keine Kamerafahrten,
  kein Tippen, keine Pulse, kein Flackern; der Lockknopf im Finale bleibt
  sichtbar markiert.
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
niemals anders; von V-TGM ist immer beim Namen die Rede. Alles bleibt
familienfreundlich.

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

**Musik:** ein eingebauter Kantinenwalzer, der im Browser entsteht
(`js/music.js`) — gedämpft im Menü (wie durch die Wand), offen in der Kantine,
geduckt unter Dialog, still im Finale. Er läuft als Programm von gut fünf
Minuten: vier Durchgänge, von denen keiner dem anderen gleicht (andere
Besetzung, einmal einen Ton höher, einmal nur die halbe Kapelle), und
dazwischen zwei Pausen, in denen die Kantine einfach still ist. Ein Viertel
der Zeit ist Ruhe. Wer lieber eine Aufnahme hat, legt sie als
`assets/music/kantine-loop.mp3` ab: Ist die Datei da, spielt sie statt des
Walzers, mit denselben Übergängen. Mehr ist nicht zu ändern. Eine kurze
Schleife nutzt sich schnell ab; eine Aufnahme von mehreren Minuten, gern mit
Stille am Ende, hält länger.

Ton und Musik haben im [ MENÜ ] je einen eigenen Schalter. Verlässt man die
Seite, verstummt alles, bis man wiederkommt.

---

## Schriften

Share Tech Mono, Rajdhani und Barlow, die drei Schriften der Serie, liegen in
`assets/fonts/` (SIL Open Font License, siehe `OFL.txt`). Das Spiel lädt
nichts von fremden Servern.

---

## Aufbau

```
index.html            Raum, HUD, Terminal, Dialoge, Finale, Abspann
css/fonts.css         die drei Schriften aus assets/fonts/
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
js/toasts.js          Erfolgskarten
js/signal.js          der Klang von [ HINWEIS ]
js/power.js           Netzschalter (halten)
js/dialogue.js        Dialogleiste, Porträts, Figuren
js/music.js           Musik: eingebauter Walzer oder eigene Datei
js/audio.js, js/boot.js, js/zieldaten.js, js/app.js
assets/fonts/         Schriften und ihre Lizenz
assets/vorschau.jpg   Bild für geteilte Links
werkzeuge/zieldaten.html   Betreiberwerkzeug: Zieldaten verschleiern
tests/verify.js       Logik, Inhalte, Dateien (Node, wenige Sekunden)
tests/ui.js           das Spiel im Browser (Playwright, gut eine Minute)
```

Jedes Rätselmodul trennt ein reines Modell (in Node ladbar) von seiner
Oberfläche; die Tests prüfen das Modell, das auch das Spiel benutzt.

---

## Veröffentlichen

GitHub Pages liefert `main` aus: **Was dort landet, ist sofort online.**

1. Zieldaten eintragen, siehe [Zieldaten](#zieldaten).
2. In `index.html` den Stempel `?v=…` an allen CSS- und JS-Dateien auf einen
   neuen, überall gleichen Wert setzen (Suchen und Ersetzen). Sonst mischen
   Browser alte Skripte mit der neuen Seite. `tests/verify.js` prüft, dass
   der Stempel überall derselbe ist.
3. Beide Tests laufen lassen.

Wird der Link geteilt, zeigen Messenger und Foren `assets/vorschau.jpg`
(1200 × 630). Die Adresse dafür steht vollständig in `index.html`, falls die
Seite einmal umzieht.

---

## Tests

```
node tests/verify.js
node tests/ui.js              alle Fälle, gut eine Minute
node tests/ui.js finale       nur Fälle mit diesem Wort im Namen
PP_ALL=1 node tests/ui.js durchlauf
                              der ganze Durchlauf in vier weiteren Fenstern
```

**`verify.js`** braucht nur Node und prüft aus den Spielmodulen selbst:
Konsistenz und Eindeutigkeit des Antragsgitters, Erreichbarkeit und kürzeste
Folge der Koffeinkalibrierung (keine Sackgassen), genau einen gültigen
Dienstplan mit notwendigen Regeln, eine eindeutige und rein logisch lösbare
Ruheanzeige, den Kanon in allen spielerseitigen Texten, dass jedes Dokument
irgendwo zu finden ist, dass jede Datei da ist und nichts von fremden Servern
kommt.

**`ui.js`** braucht zusätzlich Playwright mit Chromium (`npm i playwright`).
Es spielt das Spiel zweimal ganz durch (Rechner und Telefon) und prüft danach
jeden Fehler einzeln, der schon einmal im Spiel war und nicht wiederkommen
soll: 31 Fälle. Mit `PP_ALL=1` kommen vier Durchläufe dazu (Full HD, kleines
Telefon, Telefon quer, weniger Bewegung).

Darüber hinaus wurde 2.2 automatisch komplett durchgespielt: in Chromium bei
1920×1080, 1366×768, 1280×720 (mit reduzierter Bewegung), 390×844, 360×640
und 740×360, in Firefox 162 bei 1280×760 (und das Finale bei 390×844) und in
WebKitGTK 2.52, der Linux-Ausgabe von Safaris Technik, bei 1280×760 (und das
Finale in einem schmalen Fenster). Dazu Zufallsbedienung in acht
Fenstergrößen, 2.654 Schritte ohne Fehler.

**Das ist automatische Prüfung, kein Spieltest.** Ob die Rätsel sich gut
anfühlen, ob die Schwierigkeitswerte stimmen und ob der Humor trägt, muss ein
echter Durchlauf mit Menschen zeigen. Nicht geprüft: ein echtes iPhone, und
wie die Musik klingt — die Noten sind nachgerechnet (kein Ton reibt sich an
seinem Akkord), gehört hat sie noch niemand.

---

## Figuren

**R-3MI** — die hochgewachsene Einheit mit Antenne und grünem Auge.
Ausdrucksstark, ungeduldig, unnötig dramatisch, schnell genervt von der
Bürokratie der Anlage, liebenswert. Trinkt Tee und versteht V-TGMs
Kaffeebegeisterung nicht ganz.

**V-TGM** — die kleinere, kugelförmige Einheit mit rotem Auge und
Messröhrchen. Ruhig, klug, aufmerksam, praktisch, oft amüsiert über R-3MI,
gelegentlich sarkastisch, immer zugewandt. Mit einer Ausnahme: Kaffee. Von
einer Kaffeemaschine im Kalibriermodus lässt sich V-TGM aus der Ruhe bringen.
Von sonst fast nichts.
