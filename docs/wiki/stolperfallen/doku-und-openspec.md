---
titel: Stolperfallen Doku und OpenSpec
stand: 2026-12-18
code: [README.md, docs/specification, openspec]
quellen: [README.md, docs/specification/coverage.md, docs/specification/evidence.md, commit a4babdf, commit 4aad22a]
---
# Stolperfallen Doku und OpenSpec

- **README veraltet:** nennt React (ist Vanilla-JS), MariaDB (ist PostgreSQL), OpenAI API (ist BYOK OpenAI + Anthropic) und `IMAGOR_UNSAFE=1` (ist signiert). Im Zweifel gilt Code, dann Wiki.
- **`evidence.md` wurde beim Zusammenführen ersetzt:** Commit `a4babdf` (2026-10-12) legte eine neue `docs/specification/evidence.md` an (Nachweise Sitzungswiederherstellung). Beim Merge der Spezifikations-Zweige blieb diese Fassung übrig. Die Abweichungsliste DEV-* (ca. 80 KB), auf die `coverage.md` mit `evidence.md#task-N-…` verlinkt, fehlt seitdem. Alte Fassung: `git show 4aad22a:docs/specification/evidence.md`.
- **Doppelter Change:** `route-public-traffic-through-vps` liegt aktiv **und** unter `archive/2026-10-02-…`. Der aktive ist ein Überbleibsel.
- **`specify-dicekeeper-functionality`** ist der Spezifikationsprozess selbst, keine Produktfunktion.
- **OpenSpec-Skills liegen viermal** (`.claude`, `.github`, `.gemini`, `.agents`, die Fassung unter `.agents` weicht leicht ab). Änderungen an allen Stellen nachziehen.
- **Spec ≠ Code:** Die Spec sagt, was sein soll. Für „wie ist es“ immer den Code lesen ([Entscheidung](../entscheidungen/spezifikation-als-vertrag.md)).
- **`src/main/notuset/`**: alte HTML-Entwürfe, werden nicht ausgeliefert.
