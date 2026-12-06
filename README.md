# Die Kalibrierungsanlage: Pausenprotokoll

Ein kurzes Zusatzprotokoll aus der Kalibrierungsanlage. Team_Aperture.

Die Anlage hat in einem Personalarchiv Unterlagen über etwas gefunden, das dort
als **Pause** bezeichnet wird. Sie versteht, dass Pausen die Leistung angeblich
verbessern. Sie versteht nicht, wie man eine macht. Also hat sie eine
Versuchsreihe geschrieben.

Spieldauer: **10–15 Minuten.** Läuft als statische Seite, ohne Backend, ohne
Konto, ohne Datenbank.

---

## Die Kantine

Das Hauptmenü ist ein Raum. Die Kamera fährt langsam durch eine warme,
braune Kantine in Sektor 7C — Holzvertäfelung, Hängelampen mit ihren
Lichtkegeln, eine Kaffeemaschine, ein Regal mit Tassen, eine Pflanze, die
mehrere Protokolle überlebt hat. Auf einem Seitentisch steht ein Terminal
und läuft.

Auf **[ PAUSE BEGINNEN ]** erklärt erst einmal jemand, warum überhaupt
Pause ist: Die Anlage meldet den Arbeitszyklus als beendet, V-TGM weiß, was
eine Pause ist, und R-3MI kommt nicht darüber hinweg, dass ein geplanter
Vorgang keinen Inhalt haben soll. Sieben Zeilen, rund vierzehn Sekunden —
der Witz ist, dass eine Pause kurz ist und die Anlage sie lang gemacht hat;
das Intro darf das nicht auch tun.

Während die beiden reden, hört die Kamera auf zu treiben und kommt auf dem
Terminal zur Ruhe, R-3MI links und V-TGM rechts daneben — die Sprecher sind im
Bild, und das Terminal steht dort, wo die Kamera als Nächstes hinwill. Der Raum
ist ab hier auch scharf; die Unschärfe gehört nur zum Menü, damit das Logo
lesbar bleibt.

Danach fliegt die Kamera hinein. Während des Anflugs
startet das BIOS **auf dem kleinen Bildschirm**, sodass die Anlage bereits
wach ist, wenn man ankommt. Weil die Kamera so weit hineinfährt, dass der
kleine Bildschirm das Fenster in **beiden** Richtungen füllt, ragt immer ein
Teil davon über den Rand — auf einem hochkant gehaltenen Telefon zwei Drittel
der Breite. Der BIOS-Text wird deshalb in genau den Ausschnitt gesetzt, der am
Ende der Fahrt noch im Bild ist, und so groß, dass er dort lesbar ist (nie
unter 12 px). Vorher lief er am linken Rand los und auf dem Telefon fast
vollständig am Bildschirm vorbei. Der Durchlauf selbst ist auf die Fahrt
abgestimmt: Nach gut zwei Sekunden übernimmt der Monitor, und bis dahin ist
die Pointe — **NICHTSTUN** — gelandet. Am Ende der Fahrt übernimmt der echte,
ungescalte Monitor per Überblendung — das Spiel selbst wird nie skaliert
und bleibt gestochen scharf.

Danach läuft das Spiel **im Monitor**, mit der Kantine ringsum: warme Wand,
die Holzplatte des Tisches, das kalte Schirmlicht, das darauf zurückfällt.
Man verlässt den Raum nie ganz.

Die Glasscheibe selbst ist warm und sehr dunkel (`--screen-bg`), deutlich
abgesetzt vom helleren Gehäuse — sie gehört zu einer Kantine, nicht zu einem
Serverraum. Alles, was die Anlage *darauf* zeichnet, bleibt kaltes
KA-II-Grau, und genau dieser Kontrast macht die Arbeit:

| | Palette | Wo |
|---|---|---|
| **Die Kantine** | `--caf-*`, warm und braun | der Raum, das Gehäuse, die Scheibe |
| **Die Anlage** | KA-II-Tokens, kalt und grau | alles, was auf der Scheibe steht |

**R-3MI und V-TGM sitzen im Raum, nicht im Monitor.** Die Dialogleiste steht
auf dem Tisch davor — die beiden schauen auf den Bildschirm, sie waren nie
darin. Wo Platz ist, wird unter dem Monitor ein Streifen Kantine dafür frei
gehalten; auf kleineren Fenstern legt sich die Leiste über den unteren Rand
der Scheibe, und `dialogue.js` misst die tatsächliche Überlappung. Gemessen
wird dabei die **Ruheposition** der Leiste, nicht ihre aktuelle: Sie fährt
über 0,4 s ein, und live gemessen meldete sie während der ganzen Fahrt
„keine Überlappung", während sie die Meldungen bereits verdeckte.

Dass die beiden draußen stehen, hat sie nebenbei über *jede* Vollbildebene
gehoben, die das Spiel zeichnet — deshalb verschwinden sie nicht mehr hinter
der 10-Sekunden-Prüfung, der Auswertung und dem Abspann.

Man sieht sie auch. Im Menü stehen beide neben dem Terminal und warten auf
eine Pause, von der ihnen noch niemand erklärt hat, wie sie geht. Am Tisch
sitzen sie links und rechts neben der Dialogleiste — R-3MI mit seiner Tasse,
V-TGM schwebend und vollkommen ruhig —, sobald das Fenster Platz für einen
Tisch lässt (ab 1280 × 860). Beide sind in derselben Linienführung gezeichnet
wie ihre Porträts, und zwar aus **einer** Quelle (`PPDialogue.crewSVG`). Wer
spricht, leuchtet auf; solange die Zeile noch getippt wird, bewegt sich der
Mund. R-3MI zappelt, bis er die Abschlusskalibrierung bestanden hat; dann
nicht mehr. Bei einem Fehler zuckt er zusammen und V-TGM kneift das Auge
zusammen.

Die Tasse neben R-3MI ist die aus `N-03` und `N-07`: Wird ein Kaffee-Code
verpasst, kippt sie um und hinterlässt einen Fleck; ein paar Sekunden später
hat jemand eine neue geholt. Wird er gesichert, wackelt sie und bleibt stehen.
Alles davon ist Kulisse — kein Klickziel, nicht fokussierbar, und was es
zeigt, steht ohnehin auf der Karte.

Das ist der ganze Witz in Farbe: Man sitzt in einer gemütlichen Kantine und
starrt auf ein Gerät, das die Gemütlichkeit für einen Messvorgang hält.

Die Szene ist vollständig in CSS und Inline-SVG gezeichnet — keine Fotos,
kein Ladebalken. Der einzige Bilddatei-Anteil ist das Logo.

Technisch trägt `.deck-screen` ein `transform`. Das ist keine Deko: Es macht
den Bildschirm zum Bezugsrahmen für die `position: fixed`-Ebenen des Spiels,
sodass Dialogleiste, Überlagerungen und Finale **im Monitor** bleiben,
statt über die ganze Kantine auszubrechen.

Bei `prefers-reduced-motion` entfallen Fahrt und Anflug: Der Raum steht
still, das Intro läuft gekürzt, und danach wird direkt ins Terminal
geschnitten.

### Breakpoints: zweierlei

Das Spiel wohnt nicht mehr im Fenster, sondern auf einem Monitor, der
deutlich kleiner ist als das Fenster um ihn herum. Eine `@media`-Abfrage
würde der Oberfläche weiterhin 1440 px zusprechen, während sie tatsächlich
900 hat. Deshalb:

* `@container screen` — die Oberfläche **im** Monitor, misst sich an dessen
  eigener Breite
* `@media` — der Raum: Menü, Gehäuse, Sitzabstand und die Dialogleiste

---

## Bewertung

| Rang | Name | |
|---|---|---|
| **S** | BITTE NICHT STÖREN | nur über den Netzschalter erreichbar |
| **A+** | PROFESSIONELLER NICHTSTUER | fehlerfreier Durchlauf |
| **A** | VOLLSTÄNDIG ERHOLT | kein Eingriff verpasst |
| **B** | LEICHT ARBEITSSÜCHTIG | Freigabeschwelle |
| **C** | PAUSE NICHT VERSTANDEN | keine Zieldaten |
| **D** | R-3MI | keine Zieldaten |

Die Auswertung zählt ihre Zahlen hoch und stempelt dann den Rang aufs Blatt.
Hochgezählt wird nur eine für Screenreader verborgene Kopie; der echte Wert
steht von Anfang an daneben, und wer reduzierte Bewegung eingestellt hat,
bekommt die Zahlen und den Stempel sofort. Die einzige
Schaltfläche, **[ WEITER ]**, ist ab dem ersten Bild da und bedienbar. Auf
einem breiten Monitor legt sich das Blatt in zwei Spalten, damit Bewertung
und Schaltfläche gleichzeitig zu sehen sind.

Neu auf dem Blatt: die **längste Ruheserie** und die **schnellste Reaktion**
auf einen echten Code.

Es gibt genau **ein** S, und das bekommt man nicht durchs Spielen. Unterhalb
von **B** gilt die Pause als nicht bestanden und die Anlage rückt die
Koordinaten nicht heraus — eine Wiederholung ist jederzeit möglich.

Auf dem Hauptmenü listet **[ ERFOLGE ]** alle Auszeichnungen, erreichte wie
offene, über Durchläufe hinweg gespeichert. Eine davon nennt ihre Bedingung
nicht — es ist ein geheimes Ende, und eine Erfolgsliste, die verrät, wie man
es erreicht, ist eine Komplettlösung.

---

## Zieldaten

Am Ende des Abspanns stehen die Koordinaten, wie im Rest der Reihe: sichtbar,
zum Kopieren antippbar, und im Repository bewusst als Platzhalter
(`N 00° 00.000 · E 000° 00.000`) — erkennbar keine echte Position, damit
niemand versehentlich losfährt. Der Block ist in `js/results.js` mit
`▼▼▼ ECHTE CACHE-KOORDINATEN HIER EINTRAGEN ▼▼▼` markiert. Umbrochen wird die
Anzeige nur zwischen der N- und der E-Hälfte, nie mitten in einem Wert.

**Bitte nicht im Klartext eintragen.** Die Seite ist statisch, und alles, was
das Spiel anzeigen kann, steht in seinem Quelltext: Klartext-Koordinaten findet
jeder mit „Quelltext anzeigen“ und einer Suche nach „N 5“ — ohne eine einzige
Pause gemacht zu haben. Stattdessen:

1. `werkzeuge/zieldaten.html` im Browser öffnen (lokal oder auf der
   veröffentlichten Seite),
2. die Koordinaten genau so eintippen, wie sie im Abspann stehen sollen,
3. den erzeugten Code (`PP1:…`) statt des Platzhalters in
   `const ZIELDATEN = '…';` einsetzen.

Das Spiel entschlüsselt ihn erst in dem Moment, in dem die Zieldaten verdient
sind (`js/zieldaten.js`). Ehrlich gesagt ist das **Verschleierung, keine
Verschlüsselung**: Wer den Code liest und ausführt, kommt heran. Gegen den
schnellen Blick in den Quelltext und gegen eine Textsuche hilft es, mehr nicht.
Klartext funktioniert weiterhin, falls das Werkzeug nie benutzt wird.

---

## Der Netzschalter

Das kleine grüne Lämpchen auf dem Schild unter dem Monitor ist ein echter
Schalter. **Gedrückt halten**, und der Bildschirm geht aus.

Die Anlage verbucht das als Abbruch des Protokolls. Es ist gleichzeitig die
einzige vollständig richtige Antwort, die ihr das ganze Spiel über jemand
gegeben hat: Eine Pause ist ein Zeitraum, in dem man nicht erreichbar ist,
und das Testsubjekt hat sich soeben unerreichbar gemacht. Also: **Rang S —
BITTE NICHT STÖREN**.

Und **keine Koordinaten.** Das Protokoll wurde tatsächlich nie abgeschlossen,
und die Anlage ist nicht sentimental. Sie hält das für fair.

Auf dem Telefon sitzt das Lämpchen auf einer schmalen Leiste **über** dem
Bildschirm. Früher verschwand das Schild dort ganz, um jedem Pixel Platz zu
machen — und mit ihm der Schalter: Das geheime Ende war auf keinem Telefon
erreichbar. Oben statt unten, weil die Dialogleiste auf dem Telefon über dem
unteren Rand des Monitors liegt und den Schalter meistens verdeckt hätte.

Gedrückt halten statt klicken, aus demselben Grund, aus dem echte Monitore
das so machen: Einen Durchlauf durch Streifen eines 6-px-Lämpchens zu beenden
wäre ein Fehler, kein Easter Egg. Auch per Tastatur (Enter/Leertaste halten).
Die Auswertung wandert dabei aus dem Monitor **in den Raum** — dort ist als
Einziges noch Licht an.

---

## Musik

Die Datei liegt unter `assets/music/kantine-loop.mp3` — zum Wechseln einfach
ersetzen, der Code kennt nur diesen Pfad. Ein kurzer Loop (30–60 s) reicht
völlig: Der Track wird gefiltert, geduckt und geblendet, er muss die Szene
nicht allein tragen.

Ein Loop, durch den Web-Audio-Graph geführt, damit er geformt statt nur
lauter und leiser gemacht werden kann:

* **Gedämpft** im Menü (Tiefpass bei 380 Hz) — der Track klingt, als käme er
  durch die Kantinenwand. Beim Start der Pause öffnet der Filter auf 16 kHz,
  und der Raum öffnet sich mit.
* **Duckt** automatisch unter Dialog. Die Piepser von R-3MI und V-TGM sind
  absichtlich leise; statt sie lauter zu drehen — was sie nörgelig machen
  würde — geht die Musik aus dem Weg, solange jemand spricht. Die Stimmen
  selbst wurden zusätzlich leicht angehoben.
* **Gedämpft** auch auf der Auswertung — wie im Menü, weil beides Momente zum
  Lesen sind und nicht zum Drinsein.
* **Verstummt** für die Abschlusskalibrierung. Der Brief ist da eindeutig:
  Stille ist dort Spielmechanik. Der Track verschwindet ganz und kommt zur
  Auswertung zurück.

Der Tonschalter besitzt alles — Musik, SFX und Brummen.

---

## Die Mechanik

Der Spieler muss lernen, wann er **nicht** reagieren soll.

Die Anlage sendet Warnungen, Hinweise, Störungen, blinkende Schaltflächen und
scheinbare Notfälle. Die meisten davon erfordern nichts. Einige wenige schon.

**Die eine Regel, ab Runde 2 dauerhaft auf dem Bildschirm:**

> Eine Meldung erfordert genau dann einen Eingriff, wenn sie einen
> Anlagencode trägt — und der **Buchstabe** des Codes sagt, welchen.
> Meldungen ohne Code sind während der Pause nur informativ.

Ob Farbe, Größe und Lautstärke etwas bedeuten, steht **nirgends im Spiel**.
Das darf der Spieler selbst herausfinden — es ist ein Trollspiel, und die
Erkenntnis ist der halbe Spaß.

Damit das kein Ratespiel wird, ist die Regel **strukturell erzwungen** und nicht
von Hand gepflegt: `PPEvents.verify()` in `js/events.js` läuft bei jedem Start
und prüft, dass keine Meldung ohne Code irgendwo das Muster
`<N|H|E|W>-<Ziffer>` enthält und dass jede Meldung mit Code den richtigen
Buchstaben für ihre Art trägt. Meldungen, deren Text sich live ändert (siehe
unten), werden dabei über ihre **ganze** Laufzeit abgetastet — ein Countdown
kann also nie zufällig einen Code buchstabieren. Ein neuer Witz, der die Regel
bricht, meldet sich sofort in der Konsole.

### Die Codefamilie

| Code | Bedeutung | Was zu tun ist |
|---|---|---|
| `N-NN` | **N**ormal | drücken |
| `H-NN` | **H**alten | gedrückt halten |
| `E-NN` | **E**rledigt | nichts |
| `W-NN` | **W**iderruf | nichts — hebt einen früheren Code auf |

### Die Regeln kommen nach und nach

Runde 2 lehrt die Grundregel. Danach ergänzt die Anlage sie viermal, jeweils
**vor** der Runde, die sie prüft — eine Regel, die man zum ersten Mal als Strafe
kennenlernt, wäre ein Gotcha, und die macht dieses Spiel nicht.

| Runde | Neue Regel | Was sie bringt |
|---|---|---|
| 3 | **E-NN** | Ein Code, der bereits bearbeitet wurde. Trägt einen echten Code und braucht **nichts**. |
| 4 | **H-NN** | Ein Code, der dauerhaften Kontakt verlangt. Antippen genügt nicht — und wird auch nicht bestraft, sondern erklärt. |
| 5 | **W-NN** | Die Anlage nimmt eine eigene Meldung zurück. Danach ist ein Eingriff unnötige Arbeit. |
| 6 | **ZEUGE** | Jemand, der nicht eingeweiht ist, kommt in die Kantine. Solange er da ist, wird **nichts** angefasst — auch kein echter Code. Danach schon. |

Runde 7 ist der Parcours und benutzt alles davon gleichzeitig, einen Zeugen
eingeschlossen.

Ein Buchstabe trägt die ganze Entscheidung. Bei ruhigem Bildschirm ist das
trivial; bei einer Meldung alle 2,5 Sekunden ist es das ganze Spiel. Die
Darstellung einer Meldung wird dabei **zufällig** gezogen — auch bei `E-NN`,
denn ein erledigter Code, der immer grau aussähe, wäre erkennbar, ohne ihn zu
lesen, und genau das Lesen ist der Punkt.

### Kategorien

| Kategorie      | Chip     | Schaltfläche | Richtige Reaktion | Bei Fehler |
|----------------|----------|--------------|-------------------|------------|
| `INFO`         | MESSWERT | keine        | nichts tun        | — |
| `DISTRACTION`  | frei     | ja           | ignorieren        | Drücken: −5 % |
| `INTERVENTION` | `N-NN`   | ja           | drücken           | Verstreichen lassen: −8 % |
| `INTERVENTION` | `H-NN`   | ja           | **halten**        | Verstreichen lassen: −8 % |
| `CLOSED`       | `E-NN`   | ja           | ignorieren        | Drücken: −5 % |
| `REVOKE`       | `W-NN`   | nein         | —                 | stellt einen laufenden Code still |
| `SPECIAL`      | SOZIAL   | ja           | freie Wahl        | folgenlos |

Während ein **Zeuge** in der Kantine ist, kostet ein echter Code, der trotzdem
bearbeitet wird, 5 % (`BEOBACHTET`). Der Code bleibt dabei offen: Die Arbeit
muss noch getan werden, nur nicht jetzt.

`SOZIAL` gilt nicht als Arbeit — die Anlage stuft Zuwendung gegenüber R-3MI
nicht als Tätigkeit ein. Das wird beim ersten Auftreten angesagt und steht
danach in der Regelkarte.

Ein Fehler beendet nichts. Er kostet Stabilität, erzeugt die besseren Dialoge
und der Versuch läuft weiter. Jeder Durchlauf erreicht das Ende.

### Die Ruheserie

Neben der Pausenstabilität steht die **Ruheserie**: jede richtige Entscheidung
in Folge. Das ist ein echter Code, der bearbeitet wurde — aber genauso eine
Fehlmeldung, ein erledigter oder ein widerrufener Code, den man **in Ruhe
gelassen** hat. Das Spiel belohnt damit ausdrücklich das, worum es geht:
anhaltendes, bewusstes Nichtstun.

* Jede fünfte richtige Entscheidung in Folge gibt **+1 %** Stabilität zurück
  (`RUHEBONUS`). Wer einen Fehler gemacht hat, kann sich also zurückarbeiten —
  indem er nichts tut.
* Ein Fehler beendet die Serie. Die Anzeige sagt das in **Worten**
  (`VERLOREN`), nicht nur in Rot.
* Bei 5, 10, 15, 20, 30 und 40 bemerken es R-3MI und V-TGM — aber nur, wenn
  gerade niemand spricht. Die Bemerkung wartet ein paar Sekunden auf eine
  ruhige Stelle und verfällt dann; ein Lob für eine Serie, die inzwischen
  gerissen ist, wäre schlimmer als keins.
* Meldungen, die vom Bildschirm verdrängt werden, weil kein Platz mehr ist,
  zählen mit. Sonst wäre eine Serie auf dem Telefon kürzer als am Rechner.

Ein fehlerfreier Durchlauf trifft **53** Entscheidungen. Die Auszeichnung
**UNERSCHÜTTERLICH** verlangt 25 davon am Stück.

### Reaktionszeit

Ein echter Code, der bearbeitet wurde, schreibt dazu, wie lange man gebraucht
hat (`INTERVENTION KORREKT · 1,4 S`), und `KNAPP`, wenn weniger als anderthalb
Sekunden übrig waren. Bei einem `H-NN` zählt der **Beginn** des Haltens, nicht
sein Ende — die 800 ms Halten sind keine Bedenkzeit.

### Meldungen, die nicht stillhalten

Ein paar Meldungen ändern ihren Text, während sie auf dem Bildschirm stehen:

| Meldung | Was sich bewegt |
|---|---|
| SELBSTZERSTÖRUNG EINGELEITET | zählt auf null herunter. Dann passiert nichts. (Runde 4) |
| PAUSE ENDET GLEICH | zählt herunter, mit **[ PAUSE VERLÄNGERN ]**. Die Pause endet nicht. (Runde 6) |
| AKTUALISIERUNG LÄUFT | rast auf 99 % und bleibt dort |
| AKTIVITÄTSDEFIZIT ERKANNT | zählt, wie lange **der Spieler** tatsächlich nichts angefasst hat |
| PAUSENZEIT VERSTREICHT | zählt die bisherige Pause mit |

Die Zahl bewegt sich, der Chip nicht — und nur der Chip zählt. Das ist das
Spiel in seiner reinsten Form.

### Ablauf

Kantine → Intro → Anflug → acht Runden (Eingewöhnung, Grundrauschen, Anlagencodes,
Abgeschlossene Vorgänge, Dauerkontakt, Zielkonflikt, Unauffällig, Pausenstress) →
Abschlusskalibrierung → Auswertung → Abspann.

Jede Runde beginnt mit einem Titelband quer über den Bildschirm — Nummer,
Name, und in den Runden 3 bis 6 die neue Regel. Es nimmt keine Klicks an
(`pointer-events: none`), ist nach knapp zwei Sekunden wieder weg und damit
längst verschwunden, bevor die erste Meldung einer Runde etwas verlangt.

Wenn eine Entscheidung fällt, reagiert die Scheibe: ein grüner Schimmer am
Rand für einen echten Code, ein roter mit einem Störstreifen für unnötige
Arbeit, ein warmer Schweif für einen Ruhebonus. Das ist Betonung, keine
Information — alles davon steht auch auf der Karte —, und bei reduzierter
Bewegung entfällt es ganz.

Die Abschlusskalibrierung ist **zehn Sekunden nichts tun.** Nach drei Sekunden
erscheint eine Schaltfläche, nach fünf ändert sie ihre Beschriftung, nach sieben
pulsiert sie. Ein Druck darauf setzt den Zähler zurück — ohne Abzug. Das ist
Strafe genug.

---

## Für Eingeweihte

Das Spiel führt zu etwas, das draußen versteckt liegt — aber **im Universum der
Kalibrierungsanlage gibt es das Hobby dahinter nicht.** Nichts im Spiel nennt
es beim Namen oder benutzt seinen Jargon: kein Kürzel, kein Fachbegriff, kein
Name für die Leute, die nichts davon wissen. Angedeutet wird es überall, und
wer es kennt, erkennt es sofort; für alle anderen ist es einfach eine Kantine.
`verify()` hält das fest — eine Meldung oder Dialogzeile, die das Hobby oder
seine Begriffe ausspricht, meldet sich in der Konsole, und die Dialogleiste
prüft dasselbe für jede Zeile, die tatsächlich gesprochen wird.

**Der Zeuge (Runde 6).** Die eigentliche Pointe des ganzen Spiels — man lernt,
wann man *nicht* reagiert — wird hier zur Situation, die jeder Eingeweihte
kennt: Jemand, der nicht eingeweiht ist, kommt herein, und man tut so, als
wäre nichts. Die Systemleiste sagt das in Worten
(`ZEUGE IN DER KANTINE — NICHTS ANFASSEN`), ein Balken darunter läuft ab,
solange er da ist, die Scheibe bekommt einen warmen Rand, und am Rechner geht
er hinter dem Monitor durch den Raum. R-3MI dramatisiert („Ein Zeuge!“),
V-TGM nicht („Someone getting coffee. Act natural."). Keine Schaltfläche
verändert sich dabei: Eine, die sich selbst sperrt, würde dem Spieler das
Warten abnehmen.

Fair bleibt das, weil `verify()` es prüft: Die Regel wird gelehrt, bevor ein
Zeuge kommt; ein Zeuge betritt die Kantine nie, während schon ein echter Code
offen ist; ein Code, der während seines Besuchs erscheint, überlebt ihn
immer um mindestens vier Sekunden; und kein Code läuft über das Rundenende
hinaus. Beurteilt wird ab dem **Beginn** einer Handlung: Wer ein `H-NN` schon
hält, wenn der Zeuge hereinkommt, ist nicht erwischt worden.

**Ein zweiter Zeitvertreib, ohne Namen.** Neben den Pausenregelungen lag im
Personalarchiv eine Mappe über irgendetwas mit Behältern, Logbüchern und dem
Ehrgeiz, als Erster dort zu sein — die Anlage hat es unter Arbeit abgelegt und
nie gesagt, was es ist. Zwischen den üblichen Fehlmeldungen tauchen auf: ein
**neu gemeldeter Behälter**, zu dem noch niemand unterwegs ist, mit
**[ SOFORT LOSFAHREN ]**; ein volles Logbuch; ein Gegenstand mit Reiseziel auf
Tisch 3; eine springende Ortung; eine nasse Dose; und unter den Messwerten ein
magnetischer Behälter unter Tisch 3, der nicht im Inventar steht. Alles Köder,
nichts davon trägt einen Code.

**Ein verschlüsselter Hinweis.** In Runde 1 schickt die Anlage einen Hinweis in
der einfachsten Verschlüsselung, die es gibt (ROT13). Wer sie kennt, liest
`AVPUGF GHA. QNF VFG QVR NHSTNOR.` im Vorbeigehen und lacht. Wer auf
**[ ENTSCHLÜSSELN ]** drückt, erfährt dasselbe — „NICHTS TUN. DAS IST DIE
AUFGABE." — auf die teure Art.

**Der Protokollauszug.** Am Ende des Abspanns kopiert **[ AUSZUG KOPIEREN ]**
einen fertigen Text zum Weitergeben: Bewertung, Stabilität, Fehler, Ruheserie,
im Ton der Anlage. Er enthält **nie** die Zieldaten, und ein abgeschalteter
Durchlauf verrät nicht, wie abgeschaltet wurde — solche Auszüge werden
herumgereicht, und ein geheimes Ende, das in jedem zweiten erklärt wird, ist
keins mehr. Lehnt der Browser die Zwischenablage ab, steht der Text markiert
zum Selbstkopieren da.

**Die Zieldaten im Quelltext** lassen sich verschleiern — siehe *Zieldaten*.

---

## Verwandtschaft zu KA-II

Pausenprotokoll übernimmt die Designsprache von *Die Kalibrierungsanlage II:
Die Reaktivierung* — nicht als Annäherung, sondern als dieselben Werte:

* die vollständige `:root`-Token-Palette aus KA-IIs `css/global.css`
  (`--bg-deep #04080c`, `--accent-r3mi #2ecf62` grün, `--accent-vtgm #c0322c`
  rot, `--accent-system`, `--accent-warn`, Text- und Rahmenstufen)
* dieselben drei Schriften: Share Tech Mono, Rajdhani, Barlow
* dieselbe Abstandsskala (4/8/16/32/64) und dieselben Übergangszeiten
* `.bg-grid` / `.bg-scanlines` / `.bg-vignette`, die Systemleiste, das
  Boot-Terminal, das Panel-Vokabular
* die Dialogleiste mit den animierten SVG-Einheiten — R-3MI als einäugiger
  Humanoid mit unruhigem Blick, V-TGM als Kugel mit Reagenzglas und ruhigem
  Blick
* die prozedurale Web-Audio-Architektur ohne Audiodateien
* Reduced-Motion-, Fokus- und Speichermuster

**Bewusst nicht übernommen:** Kapitelstruktur, Sektorkarte, Zugangsschleuse,
Signalnischen, Kalibrierungsfragmente, portable Speichercodes, Gastfiguren, das
Point-and-Click-Szenensystem — und die Mobil-Warnung, denn hier ist das Telefon
eine vollwertige Plattform.

**KA-II selbst wurde nicht verändert.**

---

## Stabile Hitboxen

In KA-IIs Kapitel 0 wurden die Ringtasten per `transform: translate(...)`
positioniert, und der Pressed-State deklarierte `transform` erneut — was die
Positionierung **ersetzte**. Die Schaltfläche sprang zwischen `pointerdown` und
`pointerup` unter dem Zeiger weg, und der Klick ging mitunter verloren.

Für dieses Projekt gilt deshalb ausnahmslos:

> Ein Zustand (`:hover`, `:focus-visible`, `:active`, `.hit`) darf ein
> interaktives Element niemals verschieben, skalieren oder anderweitig
> transformieren. Nur eine innere Ebene reagiert.

Jede Schaltfläche ist ein nacktes, fest dimensioniertes Klickziel. Rahmen,
Hintergrund und Druckreaktion sitzen auf einem eingelassenen `::before` bei
`z-index: -1` innerhalb eines eigenen Stacking-Kontexts (`isolation: isolate`).
Die sichtbare Fläche darf sich stauchen; das Klickziel bewegt sich nicht.

Das ist hier wichtiger als irgendwo sonst in der Reihe: Das ganze Spiel ist eine
Entscheidung darüber, ob man eine Schaltfläche drückt. Ein verlorener Klick
würde sich anfühlen, als würde das Spiel schummeln.

Auch die Schaltfläche der Abschlusskalibrierung hat eine **feste** Breite, nicht
nur eine Mindestbreite — ihre Beschriftung ändert sich, während der Spieler sie
anstarrt.

Dasselbe gilt für alles, was sich jetzt bewegt: Die Stabilitätszahl zuckt,
die Ruheserie springt, die Figuren am Tisch zappeln, der Rang wird gestempelt,
die Scheibe leuchtet auf — und nichts davon ist ein Klickziel oder enthält
eins. Das Leuchten auf der Scheibe ist eine eigene Ebene über der Oberfläche;
`.deck-screen` selbst wird nie animiert, weil sein `transform` alles
zusammenhält, was im Monitor bleiben soll.

Ein zweiter Fallstrick derselben Familie: Eine laufende CSS-Animation schlägt im
Kaskadenrang eine normale Deklaration. Der pulsierende Köder verschluckte damit
den Tastaturfokusring — ausgerechnet auf den Schaltflächen, bei denen das Spiel
am meisten möchte, dass man vor der Entscheidung hinsieht. Fokus und Druck
halten die Animation deshalb an, statt gegen sie anzutreten.

---

## Wie die Zusage gehalten wird

**Jede Schaltfläche einer offenen Meldung ist ohne Scrollen erreichbar.** Das
ist keine Messung mehr, die zufällig gehalten hat, sondern eine Eigenschaft
des Spiels:

* Wie viele Meldungen gleichzeitig erscheinen dürfen, wird **gemessen** statt
  geraten. Früher hing das an der Fensterbreite — nur ein Näherungswert, denn
  die eigentliche Grenze ist, wie viel Platz die Meldungsspalte tatsächlich
  unter sich hat. Ein 1024×768-Fenster war breit genug für drei Karten und
  hatte Platz für eine.
* Der Deckel bestimmt nur das **Tempo**. Die Zusage hält `trimToFit()`: Der
  Stapel wird viermal pro Sekunde und nach jeder neuen Meldung geprüft und
  gekürzt, sobald seine unterste Schaltfläche unter den Rand rutscht — etwa
  weil die Regelkarte um eine Zeile gewachsen ist, die Dialogleiste
  hochgefahren ist oder jemand das Fenster verkleinert hat.
* Gekürzt wird nach Wert: zuerst **erledigte Karten** (die sind Quittungen),
  dann Rauschen, ältestes zuerst. Ein echter Code wird **nie** entfernt — er
  ist das, was das Kürzen schützt. Und die Reihenfolge wird nie zugunsten
  echter Codes umsortiert: Position darf nichts verraten.

* Neu gemessen wird nicht nur im Takt, sondern **sofort**, wenn sich der
  Platz ändert: wenn die Dialogleiste hochfährt oder verschwindet
  (`pp:space`) und wenn die Regelkarte eine Zeile dazubekommt. Vorher lag
  zwischen einer solchen Änderung und der nächsten Prüfung bis zu eine
  Viertelsekunde, in der eine Schaltfläche unter der Leiste stehen konnte.
* Die Zeilen des Spielrasters sind so hoch wie ihr Inhalt
  (`align-content: start`). Vorher verteilte das Raster die Resthöhe auf
  seine Zeilen, und in den einspaltigen Layouts stand unter der Statusleiste
  ein leeres Band — Platz, den die Meldungen brauchten.

Gemessen über volle Sitzungen auf 360×640, 360×740, 390×844, 412×915,
640×360, 740×360, 768×1024, 1024×768, 1280×720, 1366×768, 1440×900 und
1920×1080: **keine einzige Schaltfläche unter dem Falz.** Auf 390×844 und
360×640 zusätzlich mit vierfacher Abtastrate.

**Telefon quer** (640×360) hat einen eigenen Aufbau. Der Monitor ist dort
keine 350px hoch, und die gewöhnliche Telefonleiste ließ nach dem Hochfahren
der Dialogleiste keinen Platz für auch nur eine Meldung mit Schaltfläche.
Unterhalb von 420px Bildschirmhöhe fällt alles, woran der Spieler gemessen
wird, auf zwei dünne Zeilen zusammen: Stabilität, Serie und Uhr in der
einen, die Regeln in der anderen. Weichen muss nur Beiwerk —
Panel-Überschriften, der Kopf der Meldungsspalte, das Banner —; jede Regel
und jede Zahl bleibt. Die Dialogleiste wird dort ebenfalls flacher.

Auf kurzen Fenstern weicht dafür der Raum: Unter 820px Höhe schrumpfen
Sitzabstand und Tischband, damit der Monitor genug Platz behält — Spiel vor
Kulisse.

---

## Bedienung, Barrierefreiheit

* Tastatur: alles per Tab erreichbar, deutlich sichtbarer Fokusring, `Enter` /
  `Leertaste` lösen aus, `Esc` schließt Überlagerungen
* Touch: Ziele mindestens 44 × 44 px, auf dem Telefon volle Breite,
  `touch-action: manipulation`, keine Hover-Abhängigkeit
* Keine Information ausschließlich über Farbe — ein echter Eingriff **schreibt**
  seinen Code hin
* `prefers-reduced-motion` schaltet Animationen ab; der Köder bleibt sichtbar
  hervorgehoben, statt zu verschwinden
* Zustandsänderungen laufen über eine `aria-live`-Region — auch das Kommen und
  Gehen eines Zeugen und der Beginn jeder Runde
* Überlagerungen (Hinweise, Erfolge) öffnen **oben**: Titel und
  **[ SCHLIESSEN ]** stehen fest, nur der Inhalt dazwischen scrollt. Vorher
  scrollte der Fokus auf den Schließen-Knopf die Karte nach unten, und ein
  Telefon zeigte die Hinweise ab der Mitte. Beim Schließen geht der Fokus
  zurück auf den Knopf, der die Überlagerung geöffnet hat
* Abspann und Auswertung scrollen, wenn sie nicht auf den Bildschirm passen
  (quergehaltenes Telefon); die Auswertung öffnet beim Rang, nicht beim Knopf
* **[ ÜBERSPRINGEN ]** hält den Abspann wirklich an. Vorher liefen die noch
  ausstehenden Takte weiter und überschrieben den übersprungenen Bildschirm —
  wer zu den Koordinaten sprang, sah sie Sekunden später im
  Sechs-Stunden-Countdown verschwinden
* Auf Telefonen mit Notch oder runden Ecken hält der Monitor Abstand
  (`env(safe-area-inset-*)`)
* Ton ist optional und nie lösungsnotwendig

Auf dem Telefon schrumpft der Kantinenrahmen auf 4 px: Die Spielfläche geht
vor. Wie die Erreichbarkeits-Zusage gehalten wird, steht oben.

Die Reihenfolge der Meldungen wird dabei **nie** zugunsten echter Codes
umsortiert. Position darf nichts verraten.

---

## Ton

Prozedurales Web Audio, keine Dateien. Ein globaler Schalter, der gemerkt wird.

`KLONK` ist reserviert: etwas Physisches in der Anlage hat sich verändert — eine
gesicherte Tasse, ein stabilisierter Stuhl, eine eingeblendete Regeltafel. Eine
Schaltfläche, die nur den Bildschirm ändert, bekommt ein gewöhnliches Klicken.

Der Stempel auf der Auswertung ist bewusst **kein** KLONK, sondern ein
dumpfer, kurzer Schlag ohne Nachklang: Papier, nicht Anlage.

Echte Eingriffe klingen anders als Fehlmeldungen (ein steigender Zweiklang
gegen einen flachen Piepser). Das ist eine Zugabe, keine Voraussetzung — der
Code steht auf der Karte.

Die Abschlusskalibrierung wird **wirklich still.** Der Anlagenbrumm fährt
herunter und es gibt sieben Sekunden lang nichts zu hören. Stille ist hier
Spielmechanik.

---

## Aufbau

```
index.html
favicon.svg
assets/
  logo.png/.webp  das Logo, freigestellt
  music/          der Loop
css/
  base.css        Tokens, Reset, Schaltflächensystem (stabile Hitboxen)
  cafeteria.css   Kantine, Kamerafahrt, Anflug, Monitorrahmen
  facility.css    Systemleiste, Boot, Panels, Dialogleiste, Einheiten, Toasts
  game.css        Statusleiste, Meldungen, Abschlusskalibrierung, Auswertung
  responsive.css  Breakpoints und Reduced Motion
js/
  audio.js        prozedurales Web Audio, Brumm, KLONK
  music.js        Loop, Dämpfung, Ducking, Stille
  boot.js         das BIOS auf dem kleinen Bildschirm, auf den Anflug abgestimmt
  cafeteria.js    Kamerafahrt und Anflug
  state.js        Einstellungen, kleiner Wiederaufnahmepunkt, Auszeichnungen
  dialogue.js     R-3MI / V-TGM / SYSTEM, Gesichter, Figuren im Raum, Untertitel
  events.js       Meldungsdaten, Rundenskripte, Fairness-, Zeugen- und Kanon-Prüfung
  game.js         Rundenlauf, Bewertung, Ruheserie, Zeuge, die zehn Sekunden
  power.js        der Netzschalter am Monitor
  results.js      Auswertung, Rang, Auszeichnungen, Abspann, Protokollauszug, Zieldaten
  zieldaten.js    Verschleierung der Zieldaten (Kodieren / Dekodieren)
  app.js          Menü und Verdrahtung
werkzeuge/
  zieldaten.html  für den Betreiber: Koordinaten in einen PP1-Code verwandeln
```

Keine Frameworks, kein Build-Schritt. `index.html` in einem Browser öffnen oder
über GitHub Pages ausliefern.

## Speicherung

Ein `localStorage`-Schlüssel (`pp_state_v1`): Tonschalter, ein kleiner
Wiederaufnahmepunkt auf Rundengrenze, die verdienten Auszeichnungen. Keine
Verbindung zum KA-II-Spielstand. Ein Browser, der nichts speichert, wird
erkannt, gemeldet und spielt normal weiter.

## Figuren

**R-3MI** spricht Deutsch, findet Pausen theoretisch gut und ist praktisch
außerstande, eine zu machen. **V-TGM** spricht Englisch mit deutschem
Untertitel, wartet deutlich besser ab und kommentiert trocken.

Die beiden sprechen sich **ausschließlich mit ihrer Bezeichnung** an — R-3MI
und V-TGM, eigenes Universum, eigene Namen. Das ist nicht nur eine
Schreibregel, sondern wird geprüft: `PPEvents.verify()` geht jede Dialogzeile
der Ereignisdaten durch, und `PPDialogue.say()` prüft jede Zeile, die
tatsächlich gesprochen wird, egal aus welcher Datei sie stammt. Ein
Spitzname meldet sich in der Konsole.

Keine Gäste. Keine Sprachaufnahmen. Keine Enthüllungen. Die Anlage hat aus
irgendeinem Grund entschieden, dass auch Pausen kalibriert werden müssen — mehr
passiert hier nicht.
