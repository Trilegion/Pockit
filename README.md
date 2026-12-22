# Pockit

**Dein Geld. Deine Daten. Dein Gerät.**

Pockit ist eine kostenlose Web-App für persönliche Finanzen. Ausgaben erfassen in Sekunden, Einnahmen im Blick, alles übersichtlich auf einem Bildschirm – und zwar komplett offline. Kein Konto, keine Anmeldung, kein Hochladen deiner Daten: Was du eingibst, bleibt auf deinem Gerät.

## Warum Pockit?

- **Blitzschnell** – Ausgabe antippen, Betrag eintippen, Kategorie wählen, fertig. Kein Formular, kein Registrieren.
- **Komplett offline** – Pockit funktioniert ohne Internetverbindung, jederzeit und überall.
- **Deine Daten bleiben bei dir** – Alle Buchungen werden ausschließlich lokal auf deinem Gerät gespeichert. Es gibt kein Backend und keine Synchronisierung.
- **Kostenlos & werbefrei** – Keine Kosten, keine Werbung, keine versteckten Features.
- **Installierbar wie eine App** – Pockit lässt sich direkt vom Browser auf den Startbildschirm legen und öffnet sich danach wie eine native App, ohne Browserleiste.

## So startest du

1. **[Pockit öffnen](https://trilegion.github.io/Pockit/)** – im Browser deines Handys oder Computers.
2. **Installieren** (optional, empfohlen):
   - Auf dem Handy: Teilen-Menü → „Zum Startbildschirm hinzufügen".
   - Am Computer: Install-Symbol in der Adressleiste des Browsers.
3. **Loslegen** – Tippe auf das **+**, gib deinen ersten Betrag ein. Fertig.

## So funktioniert Pockit

### Schnelleintrag

Tippe auf das runde **+** unten in der Mitte. Es öffnet sich ein Eingabefeld:

1. Betrag über das große Nummern-Pad eintippen
2. Oben zwischen **Ausgabe** und **Einnahme** wählen
3. Kategorie antippen (die zuletzt genutzte ist bereits vorausgewählt)
4. Optional einen kurzen Namen eingeben, z. B. „Supermarkt"
5. **Eintrag speichern** – fertig

### Startseite

Die Startseite zeigt für den gewählten Monat drei Karten: **Einnahmen**, **Ausgaben** und **Bilanz**. Darunter liegen alle Buchungen nach Tagen gruppiert. Mit den Pfeiltasten oben rechts blätterst du zwischen Monaten.

### Statistik

Im Statistik-Tab siehst du als Balkendiagramm, wie viel du pro Kategorie ausgegeben hast – mit Betrag und Prozentanteil. Auch hier kannst du den Monat wechseln.

### Kategorien

Pockit kommt mit sechs Kategorien: Lebensmittel, Freizeit, Transport, Wohnen, Restaurant und Sonstiges. In den Einstellungen legst du eigene Kategorien mit Emoji und Farbe an oder entfernst nicht mehr benötigte.

### Einstellungen

- **Darstellung:** Hell, dunkel oder automatisch der Systemeinstellung folgen
- **Kategorien verwalten:** Hinzufügen und Löschen
- **Daten:** Alle gespeicherten Daten auf einmal löschen

## Design

- Helle Darstellung: weiße Flächen auf grauem Grund mit warmem Akzentton
- Dunkle Darstellung: schwarzer Hintergrund mit feinen Rahmenlinien und hoher Kontrastwirkung
- Überschriften und Beträge in Serifenschrift, Oberflächentexte in serifenloser Schrift
- Symbole durchgehend als Liniengrafiken (SVG), schwebende Navigationsleiste unten mit den wichtigsten Ansichten
- Darstellung passt sich per Media Queries an verschiedene Bildschirmgrößen an: einspaltig auf dem Handy, drei Karten nebeneinander und breitere Inhaltsfläche auf Tablet und PC

## Technik

Pockit ist eine statische Web-App (PWA) ohne Backend:

| Baustein | Aufgabe |
|---|---|
| `index.html` | Oberfläche mit drei Ansichten: Start, Statistik, Einstellungen |
| `js/app.js` | Anwendungslogik: Ansichten, Schnelleintrag, Auswertungen |
| `js/db.js` | Zugriffsschicht für IndexedDB (Buchungen, Kategorien, Einstellungen) |
| `css/styles.css` | Gestaltung mit Design-Variablen für helle und dunkle Darstellung |
| `manifest.webmanifest` | App-Metadaten und Icons für die Installation |
| `sw.js` | Service Worker: speichert alle Dateien lokal, damit Pockit offline funktioniert |

- **Datenspeicherung:** IndexedDB im Browser des Geräts. Es verlassen keine Daten das Gerät.
- **Offline-Fähigkeit:** Der Service Worker legt beim ersten Besuch alle Dateien im Cache ab und aktualisiert sie beim nächsten Online-Besuch.
- **Ausführen:** Jeder statische Webserver genügt, z. B. `python3 -m http.server` im Projektordner, danach `http://localhost:8000` im Browser öffnen.
- **Deployment:** Bei jedem Push auf `main` deployt der Workflow `.github/workflows/deploy.yml` die Website-Dateien automatisch.

## Beitragen

Fehler gefunden oder eine Idee für ein Feature? Öffne ein Issue oder einen Pull Request in diesem Repository.
