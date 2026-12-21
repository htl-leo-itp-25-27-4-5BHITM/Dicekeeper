/**
 * Story-Generator: Austauschformat mit der KI und reine Hilfsfunktionen (ohne DOM, gut testbar).
 *
 * Die KI antwortet in diesem Format (siehe ai/AiPrompts.java, Modus STORY_GENERATION):
 *
 *   === STORY ===
 *   <Text>
 *   === WIKI | NSC | Name ===
 *   <Inhalt der Wiki-Seite>
 *   === HINWEIS ===
 *   <optional>
 *   === ENDE ===
 */

export const STORY_MAX_LENGTH = 5000;
export const WIKI_TITLE_MAX = 120;
export const WIKI_CONTENT_MAX = 4000;

export const STORY_WIKI_CATEGORIES = Object.freeze(['HANDLUNG', 'GEHEIMNIS', 'NSC', 'FRAKTION', 'ORT', 'GEGENSTAND', 'SONSTIGES']);

export const CATEGORY_LABELS = Object.freeze({
  HANDLUNG: 'Handlung',
  GEHEIMNIS: 'Geheimnis',
  NSC: 'NSC',
  FRAKTION: 'Fraktion',
  ORT: 'Ort',
  GEGENSTAND: 'Gegenstand',
  SONSTIGES: 'Sonstiges'
});

export const STORY_KINDS = Object.freeze([
  { id: 'KAMPAGNE', label: 'Ganze Kampagne (ersetzt die Story)', limit: 5000, replaces: true },
  { id: 'KAPITEL', label: 'Nächstes Kapitel / Sitzung', limit: 1500, replaces: false },
  { id: 'NSC', label: 'NSCs', limit: 1500, replaces: false },
  { id: 'ORT', label: 'Orte', limit: 1500, replaces: false },
  { id: 'BEGEGNUNG', label: 'Begegnung', limit: 1500, replaces: false },
  { id: 'FREI', label: 'Freier Wunsch', limit: 1500, replaces: false }
]);

const CATEGORY_ALIASES = Object.freeze({
  NPC: 'NSC', NSCS: 'NSC', NPCS: 'NSC', PERSON: 'NSC', FIGUR: 'NSC',
  PLOT: 'HANDLUNG', STORY: 'HANDLUNG',
  ITEM: 'GEGENSTAND', ARTEFAKT: 'GEGENSTAND'
});

/** Liest eine Kategorie tolerant (Groß/klein, Umlaute, englische Varianten). Unbekannt → null. */
export function normalizeCategory(raw) {
  if (raw == null) return null;
  const value = String(raw).trim().toUpperCase()
    .replace(/Ä/g, 'AE').replace(/Ö/g, 'OE').replace(/Ü/g, 'UE');
  if (!value) return null;
  if (STORY_WIKI_CATEGORIES.includes(value)) return value;
  return CATEGORY_ALIASES[value] || null;
}

const HEADER = /^\s*(?:#{1,6}\s*)?={3,}\s*(.+?)\s*={3,}\s*$/;

/**
 * Zerlegt die Antwort der KI. Funktioniert auch mit halb gestreamtem Text (complete = false).
 * @returns {{ found: boolean, complete: boolean, story: string, wiki: Array<{category:string,title:string,content:string}>, hint: string }}
 */
export function parseStoryOutput(text) {
  const result = { found: false, complete: false, story: '', wiki: [], hint: '' };
  if (!text) return result;

  const lines = String(text).replace(/```[a-z]*\s*$/gim, '').split(/\r?\n/);
  let section = null;
  let buffer = [];
  let currentWiki = null;

  const flush = () => {
    const content = buffer.join('\n').trim();
    if (section === 'story') result.story = content;
    else if (section === 'hint') result.hint = content;
    else if (section === 'wiki' && currentWiki) currentWiki.content = content;
    buffer = [];
  };

  for (const line of lines) {
    const match = line.match(HEADER);
    if (!match) {
      if (section) buffer.push(line);
      continue;
    }
    flush();
    const parts = match[1].split('|').map(part => part.trim());
    const name = parts[0].toUpperCase();
    currentWiki = null;
    if (name === 'STORY') {
      section = 'story';
      result.found = true;
    } else if (name === 'WIKI') {
      const category = normalizeCategory(parts[1]) || 'SONSTIGES';
      const title = parts.slice(2).join(' | ').replace(/\s+/g, ' ').trim();
      if (title) {
        currentWiki = { category, title: title.slice(0, WIKI_TITLE_MAX), content: '' };
        result.wiki.push(currentWiki);
        section = 'wiki';
      } else {
        section = null;
      }
      result.found = true;
    } else if (name === 'HINWEIS' || name === 'HINWEISE') {
      section = 'hint';
    } else if (name === 'ENDE') {
      section = null;
      result.complete = true;
    } else {
      section = null;
    }
  }
  flush();

  // Gleiche Seite mehrfach → die letzte gilt.
  const seen = new Map();
  for (const page of result.wiki) {
    seen.set(page.category + '|' + page.title.toLowerCase(), page);
  }
  result.wiki = [...seen.values()].filter(page => page.content);
  return result;
}

/**
 * Setzt die neue Story zusammen.
 * @param {'replace'|'append'} mode
 */
export function combineStory(current, addition, mode) {
  const add = String(addition || '').trim();
  const base = String(current || '').trim();
  const text = mode === 'replace' || !base ? add : base + '\n\n' + add;
  return { text, length: text.length, tooLong: text.length > STORY_MAX_LENGTH };
}

export const VERDICTS = Object.freeze({
  ORIGINAL: { label: 'Originell', tone: 'ok', blocksApply: false },
  AEHNLICH: { label: 'Ähnlichkeiten gefunden', tone: 'warn', blocksApply: false },
  UEBERNOMMEN: { label: 'Übernahme aus einem vorhandenen Werk', tone: 'error', blocksApply: true },
  UNKLAR: { label: 'Prüfung nicht eindeutig', tone: 'warn', blocksApply: false }
});

export function verdictInfo(verdict) {
  return VERDICTS[verdict] || VERDICTS.UNKLAR;
}

/** Elemente, die beim nächsten Versuch vermieden werden sollen (für den Neu-Generieren-Knopf). */
export function avoidListFrom(result) {
  const items = [];
  for (const hit of result?.hits || []) {
    const element = String(hit.element || '').trim();
    const work = String(hit.work || '').trim();
    const line = element && work ? `${element} (aus ${work})` : element || work;
    if (line && !items.includes(line)) items.push(line);
  }
  return items.slice(0, 12);
}

/** Wiki-Vorschlag mit vorhandenen Seiten vergleichen: 'neu' oder 'geändert' (gleiche Kategorie + Titel). */
export function proposalState(proposal, pages) {
  const key = proposal.title.toLowerCase();
  const existing = (pages || []).find(page => page.category === proposal.category && String(page.title).toLowerCase() === key);
  if (!existing) return { state: 'neu', existing: null };
  return { state: existing.content === proposal.content ? 'gleich' : 'geändert', existing };
}
