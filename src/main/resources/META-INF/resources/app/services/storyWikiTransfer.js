/**
 * Story-Wiki als JSON-Datei exportieren und wieder importieren (Sicherung oder Übernahme in eine andere
 * Kampagne). Der Import ergänzt: gleiche Kategorie + gleicher Titel überschreibt die Seite, alles andere
 * bleibt stehen. Gelöscht wird nie etwas. Die Regeln entsprechen StoryWikiResource.validate im Backend.
 */
import { listWiki, saveWikiPage } from './storyAiApi.js';
import { WIKI_CONTENT_MAX, WIKI_TITLE_MAX, normalizeCategory, proposalState } from './storyAiFormat.js';

export const WIKI_EXPORT_FORMAT = 'dicekeeper-story-wiki';
export const WIKI_EXPORT_VERSION = 1;
export const WIKI_MAX_PAGES = 200;
export const WIKI_IMPORT_MAX_BYTES = 10 * 1024 * 1024;

const pageCount = count => `${count} Seite${count === 1 ? '' : 'n'}`;

// ---------- Export ----------

/** Nur Inhalte, keine Datenbank-IDs: Die Datei passt so in jede Kampagne. */
export function buildWikiExport(pages, campaignName = '', now = new Date()) {
  return {
    format: WIKI_EXPORT_FORMAT,
    version: WIKI_EXPORT_VERSION,
    exportedAt: now.toISOString(),
    campaign: campaignName,
    pages: pages.map(page => ({
      category: page.category,
      title: page.title,
      content: page.content || '',
      source: page.source === 'KI' ? 'KI' : 'DM'
    }))
  };
}

export function wikiExportFilename(campaignName = '', now = new Date()) {
  const slug = String(campaignName).toLowerCase()
    .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, '-').slice(0, 60).replace(/^-+|-+$/g, '');
  const day = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map(n => String(n).padStart(2, '0')).join('-');
  return `story-wiki-${slug ? slug + '-' : ''}${day}.json`;
}

function downloadJson(data, filename) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Lädt den aktuellen Stand vom Server und speichert ihn als Datei. Liefert die Zahl der Seiten. */
export async function exportWiki(campaignId, campaignName = '') {
  const pages = await listWiki(campaignId);
  if (!pages.length) throw new Error('Das Story-Wiki ist leer, es gibt nichts zu exportieren.');
  downloadJson(buildWikiExport(pages, campaignName), wikiExportFilename(campaignName));
  return pages.length;
}

// ---------- Import ----------

/** Liest und prüft den Dateiinhalt. Wirft bei der ersten ungültigen Seite, damit nichts halb ankommt. */
export function parseWikiImport(text) {
  let data;
  try {
    data = JSON.parse(String(text).replace(/^\uFEFF/, ''));
  } catch (e) {
    throw new Error('Die Datei ist kein gültiges JSON.');
  }
  if (data?.format !== WIKI_EXPORT_FORMAT || !Array.isArray(data.pages)) {
    throw new Error('Das ist kein Story-Wiki-Export von Dicekeeper.');
  }
  if (data.version !== WIKI_EXPORT_VERSION) {
    throw new Error(`Unbekannte Version der Export-Datei (erwartet: ${WIKI_EXPORT_VERSION}).`);
  }
  if (!data.pages.length) throw new Error('Die Datei enthält keine Seiten.');

  const seen = new Set();
  return data.pages.map((raw, index) => {
    const title = typeof raw?.title === 'string' ? raw.title.trim().replace(/\s+/g, ' ') : '';
    const fail = reason => {
      throw new Error(`Seite ${index + 1}${title ? ` („${title.slice(0, 60)}“)` : ''}: ${reason} Es wurde nichts importiert.`);
    };
    if (!title || title.length > WIKI_TITLE_MAX) fail(`Der Titel braucht 1 bis ${WIKI_TITLE_MAX} Zeichen.`);
    const category = normalizeCategory(raw.category);
    if (!category) fail('Unbekannte Kategorie.');
    if (raw.content != null && typeof raw.content !== 'string') fail('Der Inhalt muss Text sein.');
    const content = (raw.content || '').trim();
    if (content.length > WIKI_CONTENT_MAX) fail(`Der Inhalt darf höchstens ${WIKI_CONTENT_MAX} Zeichen haben.`);
    const key = category + '|' + title.toLowerCase();
    if (seen.has(key)) fail('Diese Seite kommt in der Datei doppelt vor.');
    seen.add(key);
    return { category, title, content, source: raw.source === 'KI' ? 'KI' : 'DM' };
  });
}

/** Vergleicht mit dem vorhandenen Wiki. Unveränderte Seiten werden nicht neu gespeichert. */
export function planWikiImport(pages, existing) {
  const plan = { created: [], changed: [], unchanged: [] };
  for (const page of pages) {
    const { state } = proposalState(page, existing);
    if (state === 'neu') plan.created.push(page);
    else if (state === 'geändert') plan.changed.push(page);
    else plan.unchanged.push(page);
  }
  const total = existing.length + plan.created.length;
  if (total > WIKI_MAX_PAGES) {
    throw new Error(`Das Story-Wiki hätte danach ${total} Seiten (max. ${WIKI_MAX_PAGES}). Es wurde nichts importiert.`);
  }
  return plan;
}

function confirmText(plan) {
  const lines = [`${pageCount(plan.created.length)} neu`];
  if (plan.changed.length) lines.push(`${pageCount(plan.changed.length)} überschrieben (gleicher Titel)`);
  if (plan.unchanged.length) lines.push(`${pageCount(plan.unchanged.length)} unverändert`);
  return `Story-Wiki importieren?\n\n${lines.map(line => '• ' + line).join('\n')}\n\nAlle anderen Seiten im Wiki bleiben erhalten.`;
}

/**
 * Importiert eine Datei nach Rückfrage.
 * @returns {Promise<{ message: string, type: string, saved: number }|null>} null, wenn der DM abbricht
 */
export async function importWiki(campaignId, file, ask = text => confirm(text)) {
  if (file.size > WIKI_IMPORT_MAX_BYTES) throw new Error('Die Datei ist zu groß für einen Story-Wiki-Export.');
  const pages = parseWikiImport(await file.text());
  const plan = planWikiImport(pages, await listWiki(campaignId));
  const todo = [...plan.created, ...plan.changed];
  if (!todo.length) return { message: 'Alle Seiten sind schon im Wiki, nichts zu importieren.', type: 'info', saved: 0 };
  if (!ask(confirmText(plan))) return null;

  let saved = 0;
  for (const page of todo) {
    try {
      await saveWikiPage(campaignId, page);
      saved += 1;
    } catch (e) {
      // Erneuter Import derselben Datei holt nur den Rest nach.
      return {
        message: `Import abgebrochen: ${saved} von ${pageCount(todo.length)} gespeichert. „${page.title}“: ${e.message} Du kannst dieselbe Datei nochmals importieren.`,
        type: 'error',
        saved
      };
    }
  }
  return { message: `${pageCount(saved)} importiert`, type: 'success', saved };
}
