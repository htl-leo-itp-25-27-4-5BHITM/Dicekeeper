# Etappe C – KOR-14.2 Charakterauswahl harmonisieren

## Status

`REVIEW` – Umsetzung und technische Prüfung abgeschlossen; persönliche visuelle Freigabe steht aus.

## Umsetzung

- Äußerer sichtbarer Pergament-Wrapper der Charakterauswahl ist jetzt rein strukturell: kein Hintergrund, Rahmen, Schatten oder zusätzlicher Innenabstand.
- Die innere verzierte Hauptbox bleibt als einzige sichtbare Pergamentbox erhalten.
- Vorhandene längliche goldene Eckornamente bleiben vollständig erhalten.
- Hauptaktion „Neuen Charakter erstellen“ verwendet das bordeauxrote primäre Dicekeeper-Buttondesign.
- Kampagnenkarte, Charakterkarten, Auswahlzustände, leerer Zustand und untere Aktionen bleiben funktional erhalten.
- Bibliotheks-Hintergrundbild, Navigation, Rollen, Berechtigungen und Geschäftslogik wurden nicht verändert.
- Charaktererstellung wurde nicht begonnen oder geändert.

## Verwendeter Sub-Agent

- Implementierungs-Sub-Agent: `gpt-5.6-luna`, Low Reasoning (Schrodinger)
- QA: Haupt-Agent mit gezielten Browser- und Low-Reasoning-Testläufen
- Keine teureren Modelle verwendet

## Browser- und Testergebnisse

| Zustand | Viewport | Hauptbox links/rechts | Ergebnis |
| --- | ---: | ---: | --- |
| leer | 1440 px | 360 / 360 px | zentriert, 4 Ornamente |
| mehrere Charaktere | 1440 px | 360 / 360 px | zentriert, Auswahl aktiviert |
| leer | 390 px | 12 / 12 px | responsiv, 4 Ornamente |
| mehrere Charaktere | 390 px | 12 / 12 px | responsiv, Auswahl aktiviert |

Zusätzlich geprüft:

- Wrapper: `background-image: none`, `border: 0px`.
- Keine horizontale Überbreite.
- Leerer Zustand und gefüllter Zustand vollständig sichtbar.
- Einreichen-Button im leeren Zustand deaktiviert und nach Auswahl aktiviert.
- `CharacterSelectView.js`: Syntaxprüfung bestanden.
- Relevante Charakterauswahl-/Responsive-E2E-Prüfung: 2/2 bestanden.

## Screenshot-Nachweise

Vorher:

- [Vorher – bestehender Charakterauswahl-Baseline-Screenshot](/home/tanja/Dicekeeper/docs/redesign/management/reports/screenshots/phase-7-full-baseline-2026-12-18/character-select-1440.png)

Nachher:

- [Leerer Zustand – Desktop](/home/tanja/Dicekeeper/docs/redesign/management/reports/screenshots/KOR-14.2-2026-12-21/character-select-empty-desktop-1440.png)
- [Mehrere Charaktere – Desktop](/home/tanja/Dicekeeper/docs/redesign/management/reports/screenshots/KOR-14.2-2026-12-21/character-select-multiple-desktop-1440.png)
- [Leerer Zustand – Mobile](/home/tanja/Dicekeeper/docs/redesign/management/reports/screenshots/KOR-14.2-2026-12-21/character-select-empty-mobile-390.png)
- [Mehrere Charaktere – Mobile](/home/tanja/Dicekeeper/docs/redesign/management/reports/screenshots/KOR-14.2-2026-12-21/character-select-multiple-mobile-390.png)

## Geänderte Dateien

- `src/main/resources/META-INF/resources/app/style.css`
- `docs/redesign/management/reports/KOR-14.2-2026-12-21.md`
- Screenshot-Nachweise unter `docs/redesign/management/reports/screenshots/KOR-14.2-2026-12-21/`

Unabhängige Arbeitsbaumänderungen wurden nicht überschrieben.

Etappe C bleibt auf `REVIEW`; die Charaktererstellung wurde nicht begonnen.
