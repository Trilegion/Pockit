# Pockit

Pockit ist eine installierbare PWA zur einfachen Verwaltung persönlicher Finanzen. Sie läuft komplett im Browser, speichert alle Daten lokal auf dem Gerät (IndexedDB) und benötigt keine Server-Verbindung – nur beim Laden prüft sie, ob es neue Design-Updates auf der Website gibt.

## Geplante Grundfunktionen

1. **Schnelleintrag** – Betrag über Nummern-Pad erfassen, Kategorie antippen, fertig.
2. **Kategorien** – eigene Kategorien mit Farbe und Symbol, frei erweiterbar.
3. **Übersicht & Statistiken** – Monatsrückblick (Einnahmen / Ausgaben / Bilanz) und Ausgaben pro Kategorie.

## Technik

- Vanilla HTML / CSS / JavaScript, kein Build-Step, keine Abhängigkeiten
- IndexedDB für alle Daten, Service Worker für Offline-Fähigkeit
- iOS-inspiriertes Design mit heller und dunkler Darstellung
