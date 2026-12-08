# Dicekeeper: Kampagne mit externer KI erstellen

## Anforderung

> Erstellen lassen der Kampagne durch externe KI (KI soll Rückfragen stellen zur Kampagne – Wie viele Spieler? Grobes Thema? etc.). Das Ergebnis soll so formatiert werden, dass es einfach kopiert werden kann und in Dicekeeper eingesetzt wird.

| Teilanforderung | Umsetzung |
| --- | --- |
| Kampagne durch externe KI erstellen lassen | In **Kampagne erstellen** gibt es oben die Karte **Kampagne mit KI erstellen** mit dem Button **KI-Assistent öffnen**. Der Dialog liefert einen Prompt zum Kopieren, der in jeder KI funktioniert (Claude, ChatGPT, Gemini, …). Dicekeeper selbst ruft dabei keine KI auf und braucht keinen API-Key. |
| KI stellt Rückfragen | Der Prompt verbietet der KI, sofort zu schreiben. Sie stellt zuerst acht Fragen mit Vorschlag und Optionen: Spieleranzahl, Startstufe und Erfahrung, grobes Thema/Setting, Stimmung, Umfang, Schwerpunkt, Tabus, besondere Wünsche. Hat die KI ein Werkzeug für Auswahlkarten oder Formulare (z. B. Claude), nutzt sie es, sonst fragt sie einzeln im Chat mit „Frage 3 von 8“. Im Chat übernimmt „ok“ den Vorschlag, „passt“ alle restlichen Vorschläge, „zurück“ wiederholt die vorige Frage. Was schon im Formular steht (Titel, Max Spieler ≠ 4, Beschreibung, Story), hängt Dicekeeper unter „Was schon feststeht“ an; die KI überspringt die Fragen dazu. |
| Ergebnis einfach kopieren und einsetzen | Die KI gibt genau einen Codeblock im Dicekeeper-Format aus (Kopier-Button im Chat). Der DM fügt ihn – oder die ganze Antwort – im Dialog unter **Ergebnis einfügen** ein. Dicekeeper zeigt die erkannten Felder mit Zeichenzahl an und füllt mit **In Kampagne übernehmen** Titel, Max Spieler, Beschreibung und Story aus. Gespeichert wird erst mit **Speichern**. |

## Austauschformat

```
=== DICEKEEPER KAMPAGNE ===
Titel: <höchstens 80 Zeichen>
Max Spieler: <Zahl>
Beschreibung:
<für Spieler sichtbar, höchstens 1000 Zeichen>
Story:
<nur für den DM, höchstens 5000 Zeichen>
=== ENDE ===
```

Die Grenzen entsprechen den Datenbankspalten (`Campaign.description` 1000, `Campaign.STORY_MAX_LENGTH` 5000). Der Skill `skills/dicekeeper-stories/SKILL.md` verwendet dasselbe Format, sodass auch Ergebnisse von Agenten mit dem Skill eingefügt werden können.

## Verhalten des Parsers

- Gibt es mehrere Blöcke (z. B. weil der DM eine überarbeitete Fassung angefordert und den ganzen Chat kopiert hat), gilt der letzte.
- Ohne `===`-Zeilen wird der Codeblock verwendet, der die Felder enthält; ohne Codeblock der ganze Text.
- Markdown-Varianten wie `**Titel:**`, `## Story`, Anführungszeichen um den Titel, Windows-Zeilenumbrüche und englische Feldnamen werden akzeptiert.
- In der Story dürfen Zeilen wie `- Name: Grimbald` oder `Beschreibung: Taverne` stehen; jedes Feld wird nur beim ersten Vorkommen als Feld erkannt.
- „Max Spieler: 3–5“ ergibt 5. Ist keine Zahl lesbar, bleibt das Feld unverändert und die Vorschau sagt es.
- Zu lange Felder werden in der Vorschau markiert. Der DM kann eine fertige Kürz-Anweisung für die KI kopieren oder trotzdem übernehmen; dann wird an einer Wortgrenze gekürzt und „…“ angehängt.
- Wird der Prompt selbst eingefügt, erkennt Dicekeeper keinen Block (Platzhalter in `<…>` werden ignoriert).
- Ein eingefügtes, noch nicht übernommenes Ergebnis bleibt in der Sitzung (`sessionStorage`) erhalten, wenn der Dialog geschlossen wird.

## Dateien

| Datei | Inhalt |
| --- | --- |
| `app/services/campaignAiPrompt.js` | Prompt, Parser, Zeichengrenzen, Kürzen – ohne DOM |
| `app/components/campaignAiAssistant.js` | Hinweiskarte und Dialog |
| `app/views/CampaignCreateView.js` | Einbindung, Übernahme in die Formularfelder inkl. Entwurf |
| `app/style.css` | Abschnitt „KI-Kampagnen-Assistent“ |
| `tests/js/campaignAiAssistant.test.js` | Unit-Tests für Prompt, Parser und Dialog |
| `tests/e2e/campaign-ai-assistant.spec.js` | Browser-Test des ganzen Ablaufs |

Der Assistent erscheint nur beim Erstellen, nicht beim Bearbeiten einer Kampagne, damit eine bestehende Story nicht versehentlich ersetzt wird.
