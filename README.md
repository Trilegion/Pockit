# Pockit

Pockit ist eine installierbare PWA zur einfachen Verwaltung persönlicher Finanzen. Sie läuft komplett im Browser, speichert alle Daten lokal auf dem Gerät (IndexedDB) und benötigt keine Server-Verbindung – nur beim Laden prüft sie, ob es neue Design-Updates auf der Website gibt.

## Funktionen

1. **Schnelleintrag** – Betrag über Nummern-Pad erfassen, Kategorie auswählen, Eintrag speichern.
2. **Kategorien** – Kategorien mit Farbe und Symbol, in den Einstellungen erweiterbar.
3. **Übersicht & Statistiken** – Monatsübersicht (Einnahmen / Ausgaben / Bilanz) und Ausgaben pro Kategorie.

## Technik

- Vanilla HTML / CSS / JavaScript, kein Build-Step, keine Abhängigkeiten
- IndexedDB für alle Daten, Service Worker für Offline-Fähigkeit
- Gestaltung mit heller und dunkler Darstellung, schwebender Navigationsleiste unten
