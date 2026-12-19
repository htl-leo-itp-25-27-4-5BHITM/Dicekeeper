# Manueller Screenreader-Test unter Windows mit NVDA

Diese Anleitung ist für die ausstehende manuelle Accessibility-Prüfung gedacht. Der Test darf ausschließlich mit freigegebenen lokalen Testkonten und nicht mit Produktionszugangsdaten ausgeführt werden.

## Vorbereitung

1. NVDA ausschließlich von der [offiziellen Downloadseite](https://www.nvaccess.org/download/) installieren oder die autorisierte portable Version verwenden.
2. Chrome oder Edge öffnen und die lokale Dicekeeper-Anwendung starten.
3. In NVDA unter `Einstellungen > Optionen > Sprache` eine gut verständliche Stimme wählen.
4. `NVDA+N > Werkzeuge > Sprachbetrachter` aktivieren und den gesprochenen Text für den Nachweis protokollieren.
5. Browser-Zoom zunächst auf 100 %, danach zusätzlich auf 200 % und 400 % prüfen.
6. Falls verfügbar, Windows-Animationen beziehungsweise `prefers-reduced-motion` für einen zweiten Durchlauf reduzieren.

## Bediensequenz je Ansicht

- Mit `H` und `Shift+H` Überschriften vorwärts/rückwärts prüfen.
- Mit `D` die Landmarken durchlaufen und prüfen, ob Hauptinhalt, Navigation und Dialogbereiche sinnvoll benannt sind.
- Mit `Tab`/`Shift+Tab` sämtliche interaktiven Ziele erreichen; Name, Rolle, Zustand und Fokusposition notieren.
- Mit `Enter` beziehungsweise `Space` Buttons und Schalter auslösen.
- In Formularen mit `F` zwischen Feldern wechseln; Label, Pflichtstatus, Fehlertext und Hilfetext prüfen.
- Mit `NVDA+Space` zwischen Browse- und Focus-Mode wechseln, wenn ein Formular oder eine eigene Steuerung dies erfordert.
- Dialoge öffnen und prüfen: Fokus landet im Dialog, Escape schließt, Fokus kehrt zum Auslöser zurück und Hintergrundinhalte sind nicht erreichbar.
- Live-Meldungen, Lade-/Fehler-/Erfolgszustände und SSE-Status auf ihre Ansage prüfen.
- Karten-, Würfel-, Chat-, Docking- und Table-Flächen auf verständliche textliche Alternativen prüfen; Canvas darf nicht der einzige Informationsträger sein.

## Testmatrix

- [ ] Landing, Guide, Kampagnen, Profil
- [ ] Kampagne erstellen und Kampagnendetail
- [ ] Charakter erstellen, Auswahl und Review
- [ ] DM-Cockpit und GM-Docking
- [ ] Spieler- und gemeinsame Tischansicht
- [ ] Login, Registrierung, Fehler, Recovery und Verify
- [ ] Leer-, Lade-, Fehler-, Dialog-, Hover-, Focus- und Reduced-Motion-Zustände

## Fehlerprotokoll

Für jeden Befund dokumentieren: URL, Viewport/Zoom, NVDA-Version, Browser, Tastensequenz, erwartete Ansage, tatsächliche Ansage, Screenshot beziehungsweise Sprachbetrachter-Auszug, Schweregrad und reproduzierbare Schritte. Keine Zugangsdaten oder Tokens in das Protokoll aufnehmen.
