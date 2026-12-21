/**
 * API des Story-Generators: KI-Verbindung (eigener Schlüssel), Story-Wiki und die beiden Streams
 * (Generieren, Originalitäts-Check). Backend: ai/AiConnectionResource, ai/story/*.
 */

async function readError(res) {
  try {
    const data = await res.json();
    if (data && data.error) return data.error;
  } catch (e) { /* kein JSON */ }
  if (res.status === 401) return 'Bitte zuerst bei Dicekeeper anmelden.';
  if (res.status === 403) return 'Nur der DM dieser Kampagne darf das.';
  if (res.status === 404) return 'Nicht gefunden oder KI auf diesem Server ausgeschaltet.';
  return 'Fehler ' + res.status;
}

async function jsonRequest(path, options = {}) {
  const res = await fetch(path, { cache: 'no-store', ...options });
  if (!res.ok) throw new Error(await readError(res));
  if (res.status === 204) return null;
  return res.json();
}

const jsonBody = (method, body) => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body)
});

// --- Verbindung mit dem eigenen Schlüssel ---

export const getAiStatus = () => jsonRequest('/api/ai/status');
export const connectAi = (provider, apiKey) => jsonRequest('/api/ai/connect', jsonBody('POST', { provider, apiKey }));
export const disconnectAi = provider => jsonRequest('/api/ai/connect/' + encodeURIComponent(provider), { method: 'DELETE' });
export const listAiModels = provider => jsonRequest('/api/ai/models/' + encodeURIComponent(provider));

// --- Story-Wiki ---

const wikiPath = campaignId => '/api/campaign/' + encodeURIComponent(campaignId) + '/story-wiki';

export const listWiki = campaignId => jsonRequest(wikiPath(campaignId));
/** Legt an oder aktualisiert die Seite mit gleicher Kategorie und gleichem Titel. */
export const saveWikiPage = (campaignId, page) => jsonRequest(wikiPath(campaignId), jsonBody('POST', page));
export const updateWikiPage = (campaignId, pageId, page) =>
  jsonRequest(wikiPath(campaignId) + '/' + encodeURIComponent(pageId), jsonBody('PUT', page));
export const deleteWikiPage = (campaignId, pageId) =>
  jsonRequest(wikiPath(campaignId) + '/' + encodeURIComponent(pageId), { method: 'DELETE' });

// --- Story-KI ---

const storyAiPath = campaignId => '/api/campaign/' + encodeURIComponent(campaignId) + '/story-ai';

export const getStoryAiInfo = campaignId => jsonRequest(storyAiPath(campaignId) + '/info');

/** Liest einen SSE-Stream aus einer fetch-Antwort; onEvent bekommt die geparsten JSON-Ereignisse. */
export async function readSse(res, onEvent) {
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  const dispatch = rawEvent => {
    const data = rawEvent.split(/\r?\n/)
      .filter(line => line.startsWith('data:'))
      .map(line => line.slice(5).replace(/^ /, ''))
      .join('\n');
    if (!data) return;
    try {
      onEvent(JSON.parse(data));
    } catch (e) {
      console.warn('[Story-KI] Unlesbares Stream-Ereignis', data);
    }
  };
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    let sep;
    while ((sep = buffer.search(/\r?\n\r?\n/)) >= 0) {
      const rawEvent = buffer.slice(0, sep);
      buffer = buffer.slice(sep).replace(/^\r?\n\r?\n/, '');
      dispatch(rawEvent);
    }
  }
  if (buffer.trim()) dispatch(buffer);
}

async function stream(path, body, onEvent, signal) {
  const res = await fetch(path, {
    method: 'POST',
    cache: 'no-store',
    headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream' },
    body: JSON.stringify(body),
    signal
  });
  if (!res.ok) throw new Error(await readError(res));
  await readSse(res, onEvent);
}

/** Ereignisse: context | delta | done | error. */
export const streamGenerate = (campaignId, body, onEvent, signal) =>
  stream(storyAiPath(campaignId) + '/generate', body, onEvent, signal);

/** Ereignisse: wait (alle 10 s) | result | error. */
export const streamCheck = (campaignId, body, onEvent, signal) =>
  stream(storyAiPath(campaignId) + '/check', body, onEvent, signal);
