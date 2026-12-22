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

Pockit kommt mit Kategorien für Ausgaben und Einnahmen. In den Einstellungen legst du eigene Kategorien mit Symbol und Farbe an, vergibst monatliche Budgets, sortierst per Pfeiltasten um und bearbeitest alles nachträglich.

### Wiederkehrende Buchungen

Feste Posten wie Miete oder Gehalt legst du einmal an – Pockit erzeugt die Buchungen zum gewählten Tag automatisch im jeweiligen Monat.

### Einstellungen

- **Darstellung:** Hell, dunkel oder automatisch der Systemeinstellung folgen
- **Sprache:** Deutsch oder Englisch, Standard folgt der Gerätesprache
- **Währung:** EUR, USD, CHF oder GBP
- **Wochenstart:** Montag oder Sonntag
- **Kategorien:** Anlegen, bearbeiten, sortieren, Budgets setzen
- **Wiederkehrende Buchungen:** Monatliche Posten automatisieren
- **Sicherheit:** Optionale 4-stellige PIN-Sperre
- **Daten:** Backup als JSON exportieren, importieren oder alles löschen

### Bedienung

- Buchung antippen bearbeiten oder löschen, mit Rückgängig-Funktion
- Suchen und nach Einnahmen/Ausgaben filtern, Liste nach Tag, Woche oder Monat gruppieren
- Beträge lassen sich mit „+" aufteilen (z. B. `3+4,90`)
- Statistik zwischen Monats- und Jahresansicht wechseln
- Mit „Teilen" aus anderen Apps übergebene Texte werden als Eintrag übernommen (Share-Target)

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
| `index.html` | Oberfläche mit drei Ansichten, Eintrag-Sheet, Sperre, Einführung und Fehlerzuständen |
| `js/app.js` | Anwendungslogik: Ansichten, Schnelleintrag, Bearbeitung, Auswertungen, Einstellungen |
| `js/util.js` | Reine Hilfsfunktionen für Beträge, Datum und Gruppierung (per Node-Tests abgesichert) |
| `js/i18n.js` | Textkatalog für Deutsch und Englisch |
| `js/db.js` | Zugriffsschicht für IndexedDB (Buchungen, Kategorien, wiederkehrende Buchungen, Einstellungen) |
| `css/styles.css` | Gestaltung mit Design-Variablen für helle und dunkle Darstellung, Media Queries für Handy, Tablet und PC |
| `manifest.webmanifest` | App-Metadaten, Icons, Screenshots, App-Shortcuts und Share-Target |
| `sw.js` | Service Worker: speichert alle Dateien lokal, aktualisiert beim nächsten Online-Besuch und meldet neue Versionen |

- **Datenspeicherung:** IndexedDB im Browser des Geräts. Es verlassen keine Daten das Gerät. Blockiert ein Browser (z. B. im privaten Modus) IndexedDB, weicht Pockit automatisch auf localStorage und zuletzt auf einen temporären Speicher aus und zeigt einen Hinweis an.
- **Offline-Fähigkeit:** Der Service Worker legt beim ersten Besuch alle Dateien im Cache ab und aktualisiert sie beim nächsten Online-Besuch.
- **Ausführen:** Jeder statische Webserver genügt, z. B. `python3 -m http.server` im Projektordner, danach `http://localhost:8000` im Browser öffnen.
- **Deployment:** Der Workflow `.github/workflows/deploy.yml` prüft bei jedem Push Syntax und Unit-Tests (`node --test`), deployt die Website-Dateien auf `main` und führt anschließend ein Lighthouse-Audit aus.

## Beitragen

Fehler gefunden oder eine Idee für ein Feature? Öffne ein Issue oder einen Pull Request in diesem Repository.
