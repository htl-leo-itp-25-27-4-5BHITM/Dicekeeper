# Agent 08 – QA-Befundbericht Agent-03-Scope

**Stand:** 15.12.2026
**Prüfmodus:** read-only, keine Produktionsänderungen
**Geprüfter Scope:** `LandingView.js`, `CampaignsView.js`, `ProfileView.js`, `agentSkills.js`
**Empfehlung:** `REVIEW` – nicht `APPROVED`

## 1. Prüfgrundlage und Methode

Geprüft wurden:

- `docs/redesign/DESIGN_SYSTEM.md`
- `docs/redesign/DESIGN_TOKENS.md`
- `docs/redesign/RESPONSIVE_GUIDELINES.md`
- `docs/redesign/COMPONENT_SPECIFICATION.md`
- freigegebene Mockups `docs/redesign/mockup/01-landing-page.png` und `02-dashboard.png`
- die vier Agent-03-Dateien sowie deren vorhandene Tests

Ausgeführt wurden:

- `node --check` für alle vier Scope-Dateien: **bestanden**
- `wsl.exe -d Ubuntu-26.04 -- bash -lc "cd /home/tanja/Dicekeeper && npm run test:js"`: **16 Testdateien, 93/93 Tests bestanden**
- `wsl.exe -d Ubuntu-26.04 -- bash -lc "cd /home/tanja/Dicekeeper && npm run test:browser"`: **12/12 Browser-Tests bestanden**
- Chromium-Responsive-Matrix für Landing, Campaigns und Profile bei 320, 480, 768, 1024, 1440 und 1920 px: kein horizontaler Überlauf; sichtbare Standardziele mindestens 44 px
- tatsächliche Browser-Asset-Anfragen und DOM-/Tastaturprüfungen

Die erste Testausführung aus PowerShell scheiterte ausschließlich am UNC-Arbeitsverzeichnis (`CMD.EXE ... UNC-Pfade werden nicht unterstützt`). Die Wiederholung im nativen WSL-Pfad war erfolgreich.

## 2. P0-Befunde

Keine P0-Befunde.

## 3. P1-Befunde

### P1-01 – Kampagnenkarten sind nicht per Tastatur bedienbar

**Nachweis:** `CampaignsView.js:45` erzeugt die Kampagnenkarte als `div`; `CampaignsView.js:101` registriert ausschließlich einen `click`-Handler. Es gibt weder `role="button"`/einen Link noch `tabindex` oder einen `keydown`-Pfad.

Browsernachweis mit einer kontrolliert gelieferten Kampagne:

```text
role: null
tabindex: null
hasKeyHandler: false
Nach Fokus + Enter: #/campaigns
```

Damit ist die zentrale Navigation zu einer Kampagne für Tastaturbenutzer nicht erreichbar. Das verletzt die Tastatur- und Fokusanforderungen aus `RESPONSIVE_GUIDELINES.md` und den Button-/Komponentenvertrag aus `COMPONENT_SPECIFICATION.md`.

**Empfehlung:** Karte als semantischen Link oder fokussierbares Bedienelement mit sichtbarem Focus-State und Enter/Space-Verhalten umsetzen; Löschaktion muss separat bleiben.

### P1-02 – Agent-03-Ansichten verwenden im gerenderten Ergebnis weiterhin Legacy-Neon-Styling statt der freigegebenen Tokens/Mockups

Die neuen `dk-*`-Klassen reichen nicht aus, weil höher spezifische Legacy-Regeln weiterhin greifen. Browser-Computed-Style bei 1440 px:

| Ansicht/Element | Tatsächlicher Wert | Erwartung laut Design-System/Mockup |
|---|---|---|
| Landing `body` | `Background-green.png` | mittelalterliche Holz-/Pergament-Komposition |
| Landing `#lpHeroHeading` | `system-ui` | `--dk-font-display`/`--dk-font-heading` für kurze Titel |
| Campaigns `.container` | `rgba(0, 76, 54, 0.52)`, kein Pergamentbild | `--dk-surface-page`/Pergamentpanel |
| Profile `#pvUsername` | grünes Input, `border-radius: 999px` | `--dk-field__control`, `--dk-radius-control` |
| Profile `#pvSave` | violetter Legacy-Button | `--dk-action-primary`/Royal Gold |

Konkrete Ursachen sind unter anderem `style.css:1067-1070`, `style.css:1120-1124`, `style.css:1333-1339` sowie die Legacy-Landingregeln ab `style.css:389` und `style.css:440`. Agent 03 verwendet dazu weiterhin entsprechende Legacy-Klassen und Inline-Stile, etwa `LandingView.js:42-46`, `CampaignsView.js:18-20` und `ProfileView.js:32-67`.

Das weicht sowohl von der Material-/Typografie-Grammatik in `DESIGN_SYSTEM.md` als auch sichtbar von Mockup 01 (Landing) und Mockup 02 (Dashboard) ab. Die vorhandene Landing-Hintergrundreferenz allein behebt den fehlenden Rahmen, die Typografie und die Dashboard-Komposition nicht.

**Empfehlung:** Vor Freigabe die Legacy-Regelüberlagerung für diese Views gezielt ablösen oder überschreiben und die freigegebenen `dk-*`-Tokens/Komponenten tatsächlich zur Darstellung bringen. Keine neue Fachfunktion aus den Mockups ableiten.

### P1-03 – Root-relative Agent-03-Assets und Skill-Links sind im vorhandenen Browser-Testserver nicht erreichbar

`LandingView.js:42` referenziert `/assets/dicekeeper/backgrounds/landing.webp`; `agentSkills.js:12-13,68-69` referenziert `/llms.txt` und `/skills/dicekeeper-stories/SKILL.md`.

Die Dateien existieren im autorisierten Runtime-Verzeichnis und sind unter dem vom Testserver ausgelieferten Repository-Pfad erreichbar:

```text
/src/main/resources/META-INF/resources/assets/.../landing.webp  -> 200
/src/main/resources/META-INF/resources/llms.txt                 -> 200
/src/main/resources/META-INF/resources/skills/.../SKILL.md     -> 200
```

Die von der Anwendung tatsächlich verwendeten root-relativen URLs liefern im gleichen Browserlauf jedoch:

```text
/assets/dicekeeper/backgrounds/landing.webp                 -> 404
/llms.txt                                                   -> 404
/skills/dicekeeper-stories/SKILL.md                         -> 404
```

Der aktuelle `scripts/serve-client.mjs` verwendet den Repository-Root als Dokumentwurzel und bildet `src/main/resources/META-INF/resources/` nicht auf `/` ab. Das ist mindestens ein Test-/Auslieferungspfad-Blocker; die Quarkus-Produktionsauslieferung wurde in diesem read-only Lauf nicht separat gestartet. Deshalb darf die Asset-Funktion nicht als bestätigt gelten.

**Empfehlung:** Statischen Testserver bzw. die konkrete Produktionsauslieferung so konfigurieren/verifizieren, dass `META-INF/resources` als Webroot dient, und einen Browser-Smoke-Test für alle drei URLs ergänzen. Keine Pfade in der View ändern, solange der autorisierte Runtime-Vertrag `/assets/...`, `/llms.txt` und `/skills/...` lautet.

### P1-04 – Klare Main-Landmarks fehlen in allen drei Seiten

DOM-Prüfung nach dem Rendern:

```text
Landing:   main=false, nav=true
Campaigns: main=false, header=true
Profile:   main=false, header=true
```

`CampaignsView.js:16` und `ProfileView.js:31` rendern jeweils einen äußeren `div`; `LandingView.js:16` rendert ebenfalls keinen `main`. Das widerspricht der Landmark-Anforderung in `DESIGN_SYSTEM.md` und erschwert die direkte Navigation zum Hauptinhalt. `app-content`/`tabindex=-1` aus dem Header-Lifecycle ersetzt kein semantisches `main`-Landmark.

**Empfehlung:** Je View genau ein semantisches `main` mit geeigneter Überschrift/Beziehung verwenden; bestehende Header-, Router- und Cleanup-Verträge unverändert lassen.

## 4. P2-Befunde und offene Risiken

### P2-01 – Viele direkte Inline-Designwerte umgehen die Token-Single-Source-of-Truth

Beispiele:

- `LandingView.js:21,29,33,42`
- `CampaignsView.js:19-20`
- `ProfileView.js:32-67`
- `agentSkills.js:69`

Dort stehen feste Werte für Farben, Abstände, Radien, Größen, Übergänge und Layout. Das widerspricht `DESIGN_TOKENS.md` und erschwert Theme-, Responsive- und Reduced-Motion-Konsistenz. Die Inline-Werte sind nicht unmittelbar funktionszerstörend, aber ein nachhaltiges Design-Gate-Risiko.

### P2-02 – Profilstatus wird nicht als Live-Status angekündigt

`ProfileView.js:67` rendert `#pvStatus` ohne `role="status"` und ohne `aria-live`; `ProfileView.js:81-85` ändert nur Text und Farbe. Erfolgs- und Fehlermeldungen nach Profil-, Upload- oder Löschaktionen sind dadurch für Screenreader nicht zuverlässig angekündigt.

### P2-03 – Campaigns-Loadingstatus wird sofort wieder gelöscht

`CampaignsView.js:38-41` setzt `statusEl.textContent` immer auf den leeren String; `CampaignsView.js:127` ruft zwar `setStatus('Lade Kampagnen...')` auf, rendert diesen Status aber nicht sichtbar. Damit fehlt der dokumentierte Loading-Zustand der Ansicht. Die Fehlerpfade werden über Toasts weitergegeben, der initiale Ladezustand jedoch nicht.

### P2-04 – Dashboard-Komposition bleibt deutlich hinter Mockup 02 zurück

Das Mockup zeigt einen begrüßenden Kampagnenkopf, eine hervorgehobene Abenteuerbuch-Fläche, Schnellzugriff und Nachrichtenbereich. `CampaignsView.js:16-28` rendert dagegen nur eine einzelne Liste mit zwei Aktionen und Trennlinie. Das ist kein fehlender Fachvertrag und darf nicht durch neue Produktfunktionen „nachgebaut“ werden, aber die visuelle Priorisierung und der freigegebene Dashboard-Charakter sind noch nicht erreicht.

### P2-05 – Asset-Abhängigkeiten außerhalb des Agent-03-Scope bleiben offen

Gemäß `ASSET_VALIDATION.md` fehlen weiterhin die archivierten Paket-A-Originalquellen und die semantischen SVG-Symbolsätze. Für Agent 03 sind die konkret referenzierten Rasterdatei- und Skill-Dateien im Runtime-Verzeichnis vorhanden; die offenen A-/SVG-Lücken bleiben jedoch ein Risiko für die vollständige Mockup-Konformität.

## 5. Positive Befunde

- Keine P0-Probleme und keine nachgewiesene Entfernung bestehender API-/Routingpfade.
- `LandingView`, `CampaignsView`, `ProfileView` und `agentSkills` bestehen die JavaScript-Syntaxprüfung.
- Die vorhandenen 16 JavaScript-Testdateien mit 93 Tests sind grün.
- Die vorhandenen 12 Browser-E2E-Tests sind grün.
- Die geprüfte Responsive-Matrix weist bei 320–1920 px keinen horizontalen Überlauf auf.
- Sichtbare Standardinteraktionen in der Matrix lagen bei mindestens 44 × 44 px; die Ausnahme ist der auf größeren Breiten sichtbare Link `#lpNavAgent` mit ca. 98 × 39 px bei 1440 px bzw. 77 × 34 px bei 768 px. Das ist ein zusätzlicher Token-/Touchzielbefund zu `P2-01`.
- `landing.webp`, `llms.txt` und `SKILL.md` existieren im autorisierten Runtime-Verzeichnis; die 404s sind im Testserver-Routing zu beheben bzw. gegen die echte Quarkus-Auslieferung zu verifizieren.

## 6. Freigabeentscheidung und Handover

**Agent 03: `REVIEW`
**`APPROVED`: nein**

Die Code- und vorhandenen E2E-Tests sind grün, aber die Freigabe ist wegen P1-01 (Tastaturpfad), P1-02 (sichtbare Design-/Tokenabweichung), P1-03 (nicht bestätigte Asset-Auslieferung) und P1-04 (fehlende Main-Landmarks) nicht gerechtfertigt.

Für die nächste Bearbeitung sind ausschließlich diese Nachweise erforderlich:

1. Tastaturbedienung einer Kampagnenkarte inklusive Enter/Space und sichtbarem Fokus.
2. Renderprüfung gegen Tokens und Mockups 01/02 nach Auflösung der Legacy-CSS-Überlagerungen.
3. Browser-HTTP-200-Nachweis für `/assets/.../landing.webp`, `/llms.txt` und `/skills/.../SKILL.md` über den echten vorgesehenen Webroot.
4. Semantisches Main-Landmark für Landing, Campaigns und Profile sowie Live-Ankündigung des Profilstatus.

Dieser Bericht ist der einzige von Agent 08 erzeugte Repository-Befund. Produktionsdateien, Tests, CSS, Assets und unabhängige Änderungen wurden nicht verändert.

## Nachprüfung durch Master-Agent 2026-12-15

Die vier P1-Befunde wurden anschließend behoben und mit 18/99 JavaScript- sowie 15/15 Browser-Tests nachgeprüft. Der Bericht bleibt als ursprünglicher Befund erhalten; der aktuelle Agent-03-Status bleibt `REVIEW`, weil die vollständige visuelle Seitenabnahme und weitere P2-Tokenbereinigung noch offen sind.
