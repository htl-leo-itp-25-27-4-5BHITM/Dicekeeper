---
titel: "Entscheidung: Würfel sind Selbstmeldungen"
stand: 2026-12-18
code: [src/main/java/campaign/GameActionResource.java]
quellen: [docs/specification/decisions.md]
---
# Würfel sind Selbstmeldungen (DEC-027)

**Entscheidung:** Der Server würfelt nicht. Mitglieder melden ein Ergebnis aus dem Browser oder ein manuell eingegebenes (echte Würfel am Tisch). Würfel: d4, d6, d8, d10, d12, d20, d100.

**Warum:** Am echten Tisch wird oft physisch gewürfelt. Gegen Schummeln soll das Programm nicht schützen.

**Folgen:** `result` wird ohne Prüfung übernommen. Nichts darf sich auf Würfelwerte als fälschungssicher verlassen.
