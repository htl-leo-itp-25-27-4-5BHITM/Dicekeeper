# Agent 04 – Follow-up Review Abenteuerverwaltung und Charaktere

Stand: 2026-12-15
Status: `REVIEW`

## Scope und Eigentumsgrenze

Geprüft und geändert wurden ausschließlich die freigegebenen Agent-04-Dateien:

- `src/main/resources/META-INF/resources/app/views/GuideView.js`
- `src/main/resources/META-INF/resources/app/views/CampaignCreateView.js`
- `src/main/resources/META-INF/resources/app/views/CampaignDetailView.js`
- `src/main/resources/META-INF/resources/app/views/CharacterCreateView.js`
- `src/main/resources/META-INF/resources/app/views/CharacterSelectView.js`
- `src/main/resources/META-INF/resources/app/views/CharacterReviewView.js`
- `src/main/resources/META-INF/resources/app/guide/guideContent.js`
- `tests/js/adventureCharacterViews.test.js`
- dieser Bericht

Zentrale CSS-Dateien, Backend/API-Code, Spiellogik, Router, Shared Components und Keycloak-Dateien wurden nicht geändert.

## Geprüfte Anforderungen

Die Prüfung orientierte sich an `DESIGN_SYSTEM.md`, `DESIGN_TOKENS.md`, `COMPONENT_SPECIFICATION.md`, `RESPONSIVE_GUIDELINES.md`, `FUNCTIONAL_REQUIREMENTS.md` und dem bestehenden Agent-04-Handover. Fachliche Verträge für Drafts, Maps, Character-Referenzdaten, Reviewstatus, Approval/Reject und bestehende API-Pfade wurden beibehalten.

## Behobene, belegte Befunde

- Guide-Navigation respektiert `prefers-reduced-motion` und verwendet bei reduzierter Bewegung kein Smooth-Scrolling.
- Karten-Upload-Flächen melden den Fünf-Karten-Grenzfall jetzt mit `aria-disabled`, entfernen sich aus dem Tab-Fokus und deaktivieren das zugehörige File-Control. Tastatur- und Klickpfade prüfen denselben Zustand.
- Campaign-Detail meldet Ladefehler und Mutationsfehler sichtbar; Map-Auswahl, Map-Löschen, Verlassen und Entfernen eines Spielers melden keinen Erfolg mehr bei nicht erfolgreicher HTTP-Antwort.
- Reviewfähige Spielerzeilen in der DM-Ansicht sind als Tastatur-Button erreichbar und reagieren auf Enter/Space.
- Der Map-Löschdialog beschreibt seinen Inhalt semantisch, führt den Fokus innerhalb der Dialogaktion und gibt den Fokus nach dem Schließen an das vorherige Ziel zurück.
- Character-Create fokussiert beim Schrittwechsel die aktuelle Schrittbezeichnung, hält Statusmeldungen als sichtbare Live-Region vor und bricht bei fehlgeschlagenen Ability-Patches bzw. beim abschließenden Character-Fetch nicht fälschlich mit einem Erfolg ab.
- Character-Select und Character-Review kennzeichnen Ladezustände mit `aria-busy`, zeigen bei Ladefehlern einen verständlichen Fehlerzustand und lassen keine irreführende leere Auswahl beziehungsweise endlose Ladeanzeige stehen.

## Testnachweise

- `node --check` für alle sieben View-/Guide-Dateien und den scoped Test: bestanden.
- `npm run test:js -- --run tests/js/adventureCharacterViews.test.js`: **5/5 Tests bestanden**.
- `npm run test:js`: **18 Testdateien, 101/101 Tests bestanden**.
- `npm run test:browser`: **16/16 Browser-E2E bestanden**.
- Die neuen Tests decken Reduced Motion, Upload-Sperre, Dialogbeschreibung, Tastatur-Review, sichtbare Ladezustände und HTTP-Fehlerverträge statisch beziehungsweise im Guide-DOM ab.
- `git diff --check`: bestanden.

## Offene Nachweise und Risiken

- Authentifizierte Route-/Journey-Prüfungen für Create, Detail, Character Select/Create und Review benötigen weiterhin eine laufende authentifizierte Umgebung beziehungsweise reale Testdaten. Sie wurden in diesem Follow-up nicht als `APPROVED` abgenommen.
- Visueller Mockup-Abgleich über die Zielbreiten und ein echter Screenreader-/Browser-A11y-Lauf stehen weiterhin aus.
- Die bestehenden Inline-/Legacy-Stilreste in den Agent-04-Views und die historische globale CSS-Kaskade wurden dokumentiert, aber nicht außerhalb dieses scoped Follow-ups durch Änderungen an `style.css` bereinigt.
- `guideContent.js` wurde geprüft; es gab darin keinen klar belegten scope-konformen Fehler, der eine Änderung rechtfertigt.

## Abnahmeentscheidung

Der Agent-04-Anteil bleibt `REVIEW`. Die geprüften lokalen Verträge und Regressionstests sind grün; eine Freigabe auf `APPROVED` erfolgt erst nach authentifizierten Journey- und visuellen Nachweisen durch die nachgelagerte QA.
