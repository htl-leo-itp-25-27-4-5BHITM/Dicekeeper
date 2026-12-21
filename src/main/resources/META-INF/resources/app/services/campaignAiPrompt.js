/**
 * KI-Kampagnen-Assistent – Logik ohne DOM.
 *
 * Ablauf in "Kampagne erstellen":
 *  1. Der DM kopiert den Prompt aus buildCampaignPrompt() in eine beliebige
 *     externe KI (Claude, ChatGPT, Gemini, …).
 *  2. Die KI stellt Rückfragen (Spieleranzahl, Thema, Stimmung, Umfang, …),
 *     der DM beantwortet sie im Chat.
 *  3. Die KI liefert einen Dicekeeper-Block zwischen CAMPAIGN_BLOCK_START und
 *     CAMPAIGN_BLOCK_END. Der DM fügt ihn (oder die ganze Antwort) ein und
 *     parseCampaignResult() liest Titel, Max Spieler, Beschreibung und Story aus.
 *
 * Der Parser ist bewusst tolerant: Er versteht auch Markdown-Varianten
 * (**Titel:**, ## Story), Codeblöcke und den Block des Skills
 * /skills/dicekeeper-stories/SKILL.md.
 */

export const CAMPAIGN_BLOCK_START = '=== DICEKEEPER KAMPAGNE ===';
export const CAMPAIGN_BLOCK_END = '=== ENDE ===';

/** Zeichengrenzen der Felder; Beschreibung und Story entsprechen den DB-Spalten. */
export const CAMPAIGN_LIMITS = Object.freeze({ name: 80, description: 1000, story: 5000 });

/** Voreinstellung von "Max Spieler" im Formular. */
export const DEFAULT_MAX_PLAYERS = 4;

/** Anzeigenamen der Felder, so wie sie im Formular und im Block heißen. */
export const FIELD_LABELS = Object.freeze({
  name: 'Titel',
  maxPlayerCount: 'Max Spieler',
  description: 'Beschreibung',
  story: 'Story'
});

export const FIELD_ORDER = Object.freeze(['name', 'maxPlayerCount', 'description', 'story']);

const SINGLE_LINE_FIELDS = new Set(['name', 'maxPlayerCount']);

/** Erkannte Feldnamen (normalisiert, siehe normalizeLabel) → Feld. */
const LABEL_FIELDS = new Map([
  ...['titel', 'title', 'kampagnentitel', 'kampagnenname', 'campaign title', 'campaign name']
    .map(label => [label, 'name']),
  ...['max spieler', 'max spieleranzahl', 'max spielerzahl', 'maximale spieler', 'maximale spieleranzahl',
    'maximale spielerzahl', 'spieleranzahl', 'spielerzahl', 'anzahl spieler', 'anzahl der spieler',
    'max players', 'max player count', 'maximum players', 'number of players', 'player count']
    .map(label => [label, 'maxPlayerCount']),
  ...['beschreibung', 'kampagnenbeschreibung', 'öffentliche beschreibung', 'description', 'campaign description']
    .map(label => [label, 'description']),
  ...['story', 'dm story', 'private story', 'geheime story', 'storyline', 'dm storyline']
    .map(label => [label, 'story'])
]);

const START_RE = /^[ \t>]*={2,}[ \t]*DICEKEEPER[ \t_-]*(?:KAMPAGNE|CAMPAIGN)[ \t]*={2,}[ \t]*$/gim;
const END_RE = /^[ \t>]*={2,}[ \t]*(?:ENDE|END)(?:[ \t]+DICEKEEPER(?:[ \t_-]*(?:KAMPAGNE|CAMPAIGN))?)?[ \t]*={2,}[ \t]*$/im;
const FENCE_LINE_RE = /^[ \t]*(?:`{3,}|~{3,})/;
const FENCED_BLOCK_RE = /^[ \t]*(`{3,}|~{3,})[^\n]*\n([\s\S]*?)^[ \t]*\1[ \t]*$/gm;
const LIST_ITEM_RE = /^\s*(?:[-*•+]\s|\d+[.)]\s)/;
const PLACEHOLDER_RE = /^<[^<>]*>$/;

function cleanText(value) {
  return String(value ?? '')
    .replace(/\r\n?/g, '\n')
    .replace(/[​-‍⁠﻿]/g, '')
    .replace(/ /g, ' ');
}

function normalizeLabel(label) {
  return label
    .replace(/\([^)]*\)/g, ' ')
    .replace(/[*_`]/g, '')
    .replace(/[.\-–—]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

function stripEmphasis(value) {
  return value.replace(/^[\s*_]+/, '').replace(/[\s*_]+$/, '');
}

/** Index des ersten Doppelpunkts außerhalb von Klammern, sonst -1. */
function labelColonIndex(text) {
  let depth = 0;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (ch === '(') depth += 1;
    else if (ch === ')') depth = Math.max(0, depth - 1);
    else if (ch === ':' && depth === 0) return i;
  }
  return -1;
}

/**
 * Erkennt eine Feld-Zeile wie "Titel: Foo", "**Story:**", "## Beschreibung"
 * oder "Story (nur für den DM sichtbar, max. 5000 Zeichen):".
 * Gibt { field, rest } zurück oder null.
 */
function matchFieldHeader(line) {
  if (LIST_ITEM_RE.test(line)) return null;
  const text = line.trim().replace(/^#{1,6}\s+/, '').replace(/^>\s*/, '');
  if (!text || text.length > 120) return null;

  const colon = labelColonIndex(text);
  const labelPart = colon >= 0 ? text.slice(0, colon) : text;
  const rest = colon >= 0 ? text.slice(colon + 1) : '';
  const field = LABEL_FIELDS.get(normalizeLabel(labelPart));
  if (!field) return null;
  return { field, rest: stripEmphasis(rest) };
}

/** Teil des Textes, in dem die Felder stehen. */
function selectScope(text) {
  const starts = [...text.matchAll(START_RE)];
  if (starts.length > 0) {
    // Der letzte Block gewinnt: Wurde ein ganzer Chat eingefügt, ist das die neueste Fassung.
    const last = starts[starts.length - 1];
    let body = text.slice(last.index + last[0].length);
    const end = END_RE.exec(body);
    if (end) body = body.slice(0, end.index);
    return body;
  }

  const fenced = [...text.matchAll(FENCED_BLOCK_RE)]
    .map(match => match[2])
    .filter(block => block.split('\n').some(line => matchFieldHeader(line)));
  if (fenced.length > 0) return fenced[fenced.length - 1];

  return text;
}

function tidyMultiline(lines) {
  const trimmed = lines.map(line => line.replace(/\s+$/, ''));
  while (trimmed.length && !trimmed[0].trim()) trimmed.shift();
  while (trimmed.length && !trimmed[trimmed.length - 1].trim()) trimmed.pop();
  return trimmed.join('\n').replace(/\n{3,}/g, '\n\n');
}

function tidyTitle(value) {
  return stripEmphasis(value)
    .replace(/^["'„“”«»‚‘’]+|["'„“”«»‚‘’]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Liest eine Spieleranzahl; bei Bereichen wie "3–5" zählt die Obergrenze. */
export function parseMaxPlayers(value) {
  const text = String(value ?? '');
  const range = text.match(/(\d+)\s*(?:-|–|—|bis|to)\s*(\d+)/i);
  const number = range ? Number(range[2]) : Number((text.match(/\d+/) || [])[0]);
  return Number.isInteger(number) && number >= 1 ? number : null;
}

/**
 * Kürzt einen Text auf höchstens `max` Zeichen, möglichst an einer Wortgrenze,
 * und hängt "…" an.
 */
export function fitToLimit(text, max) {
  const value = String(text ?? '');
  if (value.length <= max) return value;
  let cut = value.slice(0, max - 1);
  const lastSpace = cut.search(/\s\S*$/);
  if (lastSpace > max * 0.8) cut = cut.slice(0, lastSpace);
  return cut.replace(/\s+$/, '') + '…';
}

/**
 * Liest das Ergebnis der KI.
 *
 * @returns {{
 *   found: boolean,
 *   fields: { name?: string, maxPlayerCount?: number, description?: string, story?: string },
 *   missing: string[],
 *   tooLong: { field: string, length: number, max: number }[],
 *   invalid: string[]
 * }}
 */
export function parseCampaignResult(input) {
  const scope = selectScope(cleanText(input));
  const lines = scope.split('\n');
  const raw = {};
  const seen = new Set();
  let current = null;
  let pendingSingle = null;

  const flush = () => {
    if (current) raw[current.field] = tidyMultiline(current.lines);
    current = null;
  };

  for (const line of lines) {
    if (FENCE_LINE_RE.test(line)) continue;

    const header = matchFieldHeader(line);
    if (header && !seen.has(header.field)) {
      seen.add(header.field);
      flush();
      pendingSingle = null;
      if (SINGLE_LINE_FIELDS.has(header.field)) {
        if (header.rest) raw[header.field] = header.rest;
        else pendingSingle = header.field;
      } else {
        current = { field: header.field, lines: header.rest ? [header.rest] : [] };
      }
      continue;
    }

    if (pendingSingle) {
      if (line.trim()) {
        raw[pendingSingle] = line.trim();
        pendingSingle = null;
      }
      continue;
    }
    if (current) current.lines.push(line);
  }
  flush();

  const fields = {};
  const invalid = [];
  for (const field of FIELD_ORDER) {
    if (!(field in raw)) continue;
    const value = String(raw[field]).trim();
    if (!value || PLACEHOLDER_RE.test(value)) continue;

    if (field === 'maxPlayerCount') {
      const players = parseMaxPlayers(value);
      if (players === null) invalid.push(field);
      else fields.maxPlayerCount = players;
    } else if (field === 'name') {
      const title = tidyTitle(value);
      if (title) fields.name = title;
    } else {
      fields[field] = value;
    }
  }

  const tooLong = ['name', 'description', 'story']
    .filter(field => typeof fields[field] === 'string' && fields[field].length > CAMPAIGN_LIMITS[field])
    .map(field => ({ field, length: fields[field].length, max: CAMPAIGN_LIMITS[field] }));

  return {
    found: Object.keys(fields).length > 0,
    fields,
    missing: FIELD_ORDER.filter(field => !(field in fields) && !invalid.includes(field)),
    tooLong,
    invalid
  };
}

/** Werte, die ins Formular übernommen werden – Texte auf die Grenzen gekürzt. */
export function toFormValues(fields) {
  const values = {};
  const truncated = [];
  for (const field of FIELD_ORDER) {
    if (!(field in fields)) continue;
    const value = fields[field];
    if (typeof value === 'string' && value.length > CAMPAIGN_LIMITS[field]) {
      values[field] = fitToLimit(value, CAMPAIGN_LIMITS[field]);
      truncated.push(field);
    } else {
      values[field] = value;
    }
  }
  return { values, truncated };
}

function quoteBlock(text) {
  return `"""\n${text}\n"""`;
}

/**
 * Was der DM schon im Formular eingetragen hat, als Abschnitt für den Prompt.
 * Leere Felder werden weggelassen.
 */
function buildKnownSection(known = {}) {
  const lines = [];
  const name = String(known.name ?? '').trim();
  const description = String(known.description ?? '').trim();
  const story = String(known.story ?? '').trim();
  const players = Number(known.maxPlayerCount);

  if (name) lines.push(`- Arbeitstitel: ${name}`);
  if (Number.isInteger(players) && players >= 1) lines.push(`- Max Spieler: ${players}`);
  if (description) lines.push(`- Meine Idee für die Beschreibung:\n${quoteBlock(description)}`);
  if (story) lines.push(`- Meine Story-Notizen:\n${quoteBlock(story)}`);
  return lines;
}

/**
 * Der Prompt, den der DM in eine externe KI einfügt. Er funktioniert ohne
 * Internetzugriff der KI und ohne Dicekeeper-Konto.
 *
 * Die KI stellt acht Fragen – mit Auswahlkarten, wenn sie solche Werkzeuge hat,
 * sonst einzeln im Chat – und gibt danach den Dicekeeper-Block aus.
 *
 * @param {{ name?: string, maxPlayerCount?: number|null, description?: string, story?: string }} known
 *   Bereits im Formular eingetragene Werte; sie stehen am Ende unter
 *   „Was schon feststeht“, und die KI überspringt die Fragen dazu.
 */
export function buildCampaignPrompt(known = {}) {
  const knownLines = buildKnownSection(known);
  const { name: nameMax, description: descriptionMax, story: storyMax } = CAMPAIGN_LIMITS;

  const parts = [
    'Du bist mein Co-Autor für eine neue Kampagne für Dungeons & Dragons 5e. Ich bin der Dungeon Master (DM) und verwalte die Kampagne in der Web-App Dicekeeper. Dort hat jede Kampagne einen Titel, eine maximale Spieleranzahl, eine Beschreibung, die alle Spieler sehen, und eine Story, die nur ich als DM sehe.',
    '',
    'Ablauf: Erst stellst du mir nacheinander acht Fragen (Schritt 1). Danach entwirfst du die Kampagne (Schritt 2) und gibst sie im Dicekeeper-Format aus (Schritt 3). Schreib keine Kampagne, bevor Schritt 1 abgeschlossen ist.',
    '',
    '## Schritt 1: Fragen',
    '',
    'Wie du fragst:',
    '- Wenn du ein Werkzeug für Eingabefenster, Formulare oder Auswahlkarten hast, nutze es für jede Frage. Setz deinen Vorschlag als erste Option und markier ihn als empfohlen. Übernimm die übrigen Optionen aus der Liste unten und lass immer eine freie Eingabe zu. Erlaubt dein Werkzeug mehrere Fragen in einem Fenster, stell sie in zwei Fenstern: erst Frage 1–4, dann Frage 5–8.',
    '- Hast du kein solches Werkzeug, frag im Text. Dann stellst du immer nur eine Frage pro Nachricht, mit der Fortschrittsanzeige davor (z. B. „Frage 3 von 8“), deinem Vorschlag und den Optionen. Warte nach jeder Frage auf meine Antwort. Erklär mir bei der ersten Frage einmal kurz die Bedienung:',
    '  - „ok“ übernimmt den Vorschlag dieser Frage.',
    '  - „passt“ übernimmt die Vorschläge für alle restlichen Fragen.',
    '  - „zurück“ stellt die vorige Frage erneut.',
    '',
    'Die Fragen (Vorschlag | weitere Optionen):',
    '1. Wie viele Spieler sind dabei, ohne mich als DM? (4 | 3, 5, 6)',
    '2. Auf welcher Stufe starten die Charaktere, und wie erfahren ist die Gruppe? (Stufe 1, gemischt | Stufe 1, Anfänger; Stufe 3, erfahren; Stufe 5, Profis)',
    '3. Welches grobe Thema oder Setting? (Klassische High Fantasy | Horror, Piraten, Wüste, Antike Götter, Zerfallenes Königreich, Neon-Zukunft)',
    '4. Welche Stimmung? (Abenteuerlich, mit Humor und echter Gefahr | Düster und bedrohlich; Leicht und humorvoll; Episch und heroisch)',
    '5. Wie lang soll die Kampagne werden? (3–4 Sitzungen zu je etwa 3 Stunden | One-Shot, etwa 4 Stunden; 6–8 Sitzungen; Lange Kampagne)',
    '6. Worauf liegt der Schwerpunkt? (Ausgewogene Mischung | Kampf; Erkundung; Rätsel; Rollenspiel und Intrigen)',
    '7. Gibt es Tabus oder Inhaltsgrenzen? (PG-13: keine sexuellen Inhalte, keine explizite Folter, keine Gewalt gegen Kinder | Strenger, familienfreundlich; Lockerer, Erwachsene mit Absprache)',
    '8. Gibt es besondere Wünsche, etwa einen Ort, einen Bösewicht, Hintergründe der Charaktere oder eine Lieblingsidee? (Keine | freie Eingabe)',
    '',
    'Nach den Fragen:',
    '- Ist eine Antwort unklar oder widersprüchlich, frag bei dieser Frage einmal kurz nach. Sonst übernimm sie.',
    '- Sind alle acht Fragen beantwortet, fass meine Antworten in einer kurzen Zeile zusammen und mach ohne weitere Rückfrage mit Schritt 2 und 3 weiter.',
    '',
    '## Schritt 2: Kampagne entwerfen',
    '',
    'Entwirf auf Basis meiner Antworten eine Kampagne, die ich direkt leiten kann: Prämisse, Aufhänger für die Charaktere, Akte mit Schlüsselszenen, Orte, einen Bösewicht mit einem Plan, der auch ohne die Helden voranschreitet, wichtige NPCs mit Ziel und Geheimnis, eine Wendung mit Hinweisen, eine Begegnung pro Akt und mögliche Enden.',
    '- Richte die Zahl der Akte nach der gewählten Länge: ein One-Shot hat 3 kurze Akte, eine längere Kampagne entsprechend mehr.',
    '- Halte dich an die Regeln von D&D 5e und passe die Begegnungen an Spieleranzahl und Stufe an. Verwende Monster aus dem SRD oder gib eigenen Kreaturen kurze Werte (RK, TP, HG).',
    '- Originalität ist Pflicht und geht jedem Wunsch vor: Übernimm auf GAR KEINEN Fall eine schon vorhandene Geschichte, weder ganz noch teilweise noch frei nacherzählt (keine veröffentlichten Abenteuer, Kampagnen, Bücher, Filme, Serien, Spiele oder Actual-Plays). Erfinde Handlung, Namen, Orte und Fraktionen selbst und verwende keine Eigennamen aus fremden Werken, auch nicht abgewandelt. Nur SRD-Begriffe wie Goblin oder Feuerball sind erlaubt.',
    '- Wünsche ich mir eine vorhandene Geschichte, schreib stattdessen eine eigene, die höchstens Genre und Stimmung aufgreift, und sag das in einem Satz.',
    '- Jede Szene braucht etwas, das die Spieler tun können, und jede wichtige Information mindestens drei Hinweise an verschiedenen Stellen.',
    '- Halte die gewählte Stimmung, den Schwerpunkt und die Inhaltsgrenzen überall ein.',
    '',
    '## Schritt 3: Ergebnis für Dicekeeper',
    '',
    'Gib das Ergebnis als genau einen Codeblock in genau diesem Format aus, damit ich ihn kopieren und in Dicekeeper unter „Ergebnis einfügen“ einsetzen kann. Ändere die Zeilen mit === und die Feldnamen nicht:',
    '',
    CAMPAIGN_BLOCK_START,
    `Titel: <höchstens ${nameMax} Zeichen>`,
    'Max Spieler: <nur eine Zahl, die Spieleranzahl aus Frage 1>',
    'Beschreibung:',
    `<Teaser für die Spieler, höchstens ${descriptionMax} Zeichen (etwa 130 Wörter): Setting, Stimmung und Aufhänger, ohne Geheimnisse, Wendung oder Plan des Bösewichts>`,
    'Story:',
    `<nur für mich als DM, höchstens ${storyMax} Zeichen (etwa 650 Wörter): Prämisse, Akte, Orte, NPCs, Bösewicht und Plan, Wendung, Begegnungen und Enden in Stichpunkten>`,
    CAMPAIGN_BLOCK_END,
    '',
    'Regeln für den Block:',
    '- Halte die Zeichengrenzen ein, Leerzeichen und Zeilenumbrüche zählen mit. Dicekeeper nimmt keine längeren Texte an, bleib also lieber etwas darunter.',
    '- Schreib reinen Text ohne Markdown: keine #, keine ** und keine Tabellen. Abschnitte bekommen eine eigene Zeile mit Doppelpunkt (z. B. „Akt 1:“), Aufzählungen beginnen mit „- “.',
    '- Kein Feld bleibt leer, und keine Zeile innerhalb des Blocks beginnt mit ===.',
    '',
    'Biete mir nach dem Codeblock in einem Satz an, was du als Nächstes ausarbeiten kannst, etwa weitere NPCs oder die Begegnungen von Akt 1 im Detail. Wenn ich Änderungen möchte, gib danach immer den kompletten Block erneut im selben Format aus.',
    '',
    'Antworte auf Deutsch, außer ich schreibe in einer anderen Sprache. Die Feldnamen im Block bleiben immer deutsch.'
  ];

  if (knownLines.length > 0) {
    parts.push(
      '',
      '## Was schon feststeht',
      '',
      'Diese Angaben habe ich in Dicekeeper schon eingetragen. Überspring die Fragen dazu und bau darauf auf:',
      ...knownLines
    );
  }

  parts.push('', 'Beginne jetzt mit Schritt 1 und stell mir die erste Frage.');
  return parts.join('\n');
}

/** Folge-Prompt, wenn Felder zu lang sind: Die KI soll kürzen und den Block neu ausgeben. */
export function buildShortenPrompt(tooLong = []) {
  const details = tooLong
    .map(({ field, length, max }) => `${FIELD_LABELS[field] || field} hat ${length} Zeichen, erlaubt sind höchstens ${max}`)
    .join('; ');
  return `Der Block ist zu lang für Dicekeeper: ${details}. `
    + 'Kürze die betroffenen Felder mit etwas Puffer unter die Grenze, ohne wichtige Inhalte zu verlieren, '
    + `und gib den kompletten Block erneut im selben Format aus (von ${CAMPAIGN_BLOCK_START} bis ${CAMPAIGN_BLOCK_END}).`;
}
