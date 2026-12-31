# Husora – Designsprache (Stand 2026-11)

**Leitsatz:** ruhig, wohnlich, nordisch.
Husora ist das Werkzeug, mit dem Ferienhausbesitzer aus der Ferne ihr Haus in Schweden im Griff behalten. Das Design soll Ruhe und Verlässlichkeit ausstrahlen, gut lesbar sein (auch für ältere Nutzer) und nie technisch wirken.

Regler: Kreativität = sicher · Dichte = ausgewogen · Varianz = einheitlich · Bewegung = zurückhaltend.

## Was bleibt (Wiedererkennung)
- Logo und Wortmarke „HUSORA“ (Avenir Next, weit gesperrt) im dunklen Waldgrün-Band mit Landschaftsfoto.
- Farben: Waldgrün `#244b3d` / `#17372f`, Tinte `#203a33`, warmes Papier `#fffdf8`, Leinwand `#f4efe4`, Bernstein `#a9844f` als Akzent.
- Dunkelmodus (`html.dark`) mit eigener Palette.

## Tokens (in `index.html`, `:root`)
| Bereich | Tokens |
|---|---|
| Schrift | `--font-ui`: **Figtree** (lokal in `assets/fonts/`, OFL, kein Google-Server) → Avenir Next → Systemschrift |
| Schriftgrößen | `--fs-2xs` 12 · `--fs-xs` 13 · `--fs-sm` 14 · `--fs-base` 15 · `--fs-md` 16 · `--fs-lg` 18 · `--fs-xl` 22 · `--fs-2xl` 26 (px) |
| Ecken | `--r-xs` 4 · `--r-sm` 8 · `--r-md` 12 · `--r-lg` 16 (px); Pillen bleiben rund |
| Tiefe | `--shadow-sm` (Karten) · `--shadow-md` (Hover, Toast) · `--shadow-lg` (Menüs, Dialoge) – grün getönt, nie reines Schwarz |
| Fokus | `--focus-ring` – 3 px weicher grüner Ring für Tastatur und Schalter |
| Text grau | `--muted` `#5d6a62` (Kontrast 5,5 : 1 auf Papier, vorher 3,9 : 1) |

## Regeln
- Neue Schriftgrößen, Ecken und Schatten **nur** über die Tokens, keine festen px-Werte.
- Bedienelemente mindestens **44 px** hoch (Knöpfe, Eingabefelder, Symbolknöpfe).
- Eingabefelder auf dem Handy mit **16 px**, sonst zoomt iOS beim Antippen hinein.
- Ein Akzent pro Fläche: Grün für Handeln, Rot nur für Überfälliges/Fehler, Bernstein für „bald fällig“.
- Gestaltungsschicht: Block `HUSORA-DESIGN-2026` direkt vor `DARK-MODE-START` in `index.html`.

## Begriffe (überall gleich verwenden)
| Begriff | Bedeutung | Nicht verwenden |
|---|---|---|
| Ferienhaus | das Objekt des Besitzers | Objekt, Immobilie (außer im Partner-Portal) |
| Aufgabe | alles, was jemand erledigen soll | Serviceauftrag, To-do |
| Hauskontrolle | Rundgang mit Prüfpunkten | Inspektion, Check |
| Mangel | etwas, das kaputt oder auffällig ist | Schaden, Auffälligkeit (nur im Prüfbericht) |
| Reparatur | die Behebung eines Mangels | Instandsetzung |
| Servicepartner | Betrieb vor Ort | Dienstleister, Handwerker |

## Navigation
- Untere Leiste ist in jedem Tarif gleich aufgebaut: Übersicht, Aufgaben, Kalender, Mehr (ab PLUS frei belegbar). Sie wechselt nie ihren Inhalt.
- Bereiche einer Seite (z. B. Kosten: Übersicht/Ist/Plan, Einstellungen) stehen als Reiter oben unter der Überschrift (`.view-tabs`).
- Startseite „Was steht an?“ zeigt höchstens 3 Punkte mit Ampel; die Glocke zählt dieselben Punkte.

## Bedienung (Stand 2026-12)
Ziel: Jeder Knopf ist sofort verständlich, und Handeln hat einen festen Platz. Gestaltungsschicht: Block `HUSORA-BEDIENUNG-2026-12` am Ende der Styles in `index.html`.
1. **Drei Knopf-Arten:** Hauptknopf (grün gefüllt, höchstens einer pro Bildschirm), Nebenknopf (Umriss), Text-Link (grün, ohne Pfeil „→“).
2. **Anlegen über „+“:** Am Handy in der Mitte der unteren Leiste, am Computer „Neu“ im Kopf, in jedem Tarif. Das Blatt zeigt nur, was der Tarif enthält (`quickAddItems()`). Eigene „… anlegen“-Knöpfe auf Seiten tragen am Handy `hide-compact`.
3. **Aktionen an einem Eintrag über „⋯“:** öffnet das Blatt von unten (`data-sheet-open`, `SHEETS` in `index.html`). Der Hauptschritt (z. B. „Als erledigt markieren“) steht oben als Hauptknopf.
4. **Höchstens zwei Ebenen:** Reiter oben (am Handy höchstens vier Plätze, nie seitwärts scrollen; der Rest unter „Mehr“), darunter höchstens drei Schnellfilter und „Filter“ für alles Weitere.
5. **Hilfe als „?“ im Kopf** neben der Glocke, nicht als eigene Zeile auf der Seite.
6. **Antippbar heißt: Zeile mit ›.** Zustände als ruhige Liste mit farbigem Punkt (rot überfällig, bernstein bald, grün in Ordnung); der Text sagt den Zustand zusätzlich.

## Kompakt (Stand 2026-12)
Ziel: Jede Ansicht ist am Handy kurz und ruhig. Gestaltungsschicht: Block `HUSORA-KOMPAKT-2026-12` am Ende der Styles, dazu `compactPage()` nach jedem Zeichnen.
1. **Schrift am Handy eine Stufe kleiner** (bis 760 px): `--fs-2xs` 11 · `--fs-xs` 12 · `--fs-sm` 13 · `--fs-base` 14 · `--fs-md` 15 · `--fs-lg` 17 · `--fs-xl` 20 · `--fs-2xl` 23 px. Eingabefelder bleiben 16 px. Android vergrößert mit der Systemschrift ohnehin.
2. **Keine doppelte Überschrift:** Steht der Seitentitel schon im Kopf, fallen große Überschrift und Überzeile weg (`.dup-title`), am Handy auch der Untertitel.
3. **Erklärtexte über 60 Zeichen** (`.subtitle`, `.card-caption`, `.settings-hint`) sind am Handy ausgeblendet (`.long-hint`). Neue Erklärtexte deshalb kurz halten oder in die Hilfe „?“ legen.
4. **Einstellungen:** Karten lassen sich zuklappen („Alle zuklappen“), der Zustand bleibt je Gerät.
5. **Arbeitsbereiche am Handy in einer Zeile** mit Kurznamen: Aufgaben · Kontrolle · Saison · Automatik.
6. **Listen dichter:** Aufgabenkarten ohne Beschreibung (steht im Blatt), Bereiche der Startseite als eine zusammenhängende Liste.

## Hochladen (Stand 2026-12)
Jeder Knopf zum Hochladen oder Einlesen einer Datei ist ein **kleiner grüner Knopf mit „+“**, wie „Vertrag hinzufügen“ bei Verträge: `class="primary-btn upload-btn"`, Block `HUSORA-UPLOAD-2026-12`.
1. Nie volle Breite, kein gestrichelter Kasten, kein sichtbares Datei-Feld des Browsers. Das `<input type="file">` liegt im Knopf (`hidden`, oder `class="upload-input"`, wenn es `required` ist).
2. Kurze Beschriftung: „Dateien hochladen“, „PDF auswählen“, „Foto aufnehmen“. Ein Hinweis (Formate, optional) steht klein daneben.
3. Steht der Knopf in einem Formular, zeigt `<small class="upload-name">` in derselben `.upload-field` den gewählten Dateinamen.
4. Ausnahmen: Foto-Kachel einer Buchung (das Bild selbst ist der Knopf) und die Büroklammer 📎 im Chat.
