import { api } from '../services/api.js';
import { readJsonEvents } from '../services/sse.js';

const UNAVAILABLE = 'Codex ist gerade nicht erreichbar. Bitte versuche es erneut.';

async function askCodex(campaignId, messages, onDelta, signal) {
  const response = await api('/api/campaign/' + encodeURIComponent(campaignId) + '/game/dm-chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream' },
    body: JSON.stringify({ messages }),
    signal
  });
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(body?.error || (response.status === 401 ? 'Bitte melde dich erneut bei Dicekeeper an.' : UNAVAILABLE));
  }
  if (!response.headers.get('content-type')?.startsWith('text/event-stream') || !response.body) {
    throw new Error(UNAVAILABLE);
  }
  for await (const event of readJsonEvents(response)) {
    if (event?.type === 'delta' && typeof event.text === 'string') onDelta(event.text);
    if (event?.type === 'error') throw new Error(event.text || UNAVAILABLE);
    if (event?.type === 'done') return;
  }
  throw new Error('Die Antwort wurde unterbrochen. Bitte versuche es erneut.');
}

export function createDmChat(panel, campaignId) {
  const log = panel.querySelector('#gmChat');
  const form = panel.querySelector('form');
  const input = panel.querySelector('#gmChatInput');
  const send = panel.querySelector('#gmChatSend');
  const reset = panel.querySelector('#gmChatReset');
  const status = panel.querySelector('#gmChatStatus');
  const lifetime = new AbortController();
  const history = [];

  function scrollToLatest() {
    log.scrollTop = log.scrollHeight;
  }

  function append(label, text, kind) {
    const entry = document.createElement('div');
    entry.className = 'dm-chat-entry dm-chat-' + kind;
    const author = document.createElement('strong');
    author.textContent = label;
    const body = document.createElement('span');
    body.textContent = text;
    entry.append(author, ' ', body);
    log.append(entry);
    scrollToLatest();
    return { entry, body };
  }

  form.addEventListener('submit', async event => {
    event.preventDefault();
    const text = input.value.trim();
    if (!text || send.disabled) return;

    send.disabled = reset.disabled = input.readOnly = true;
    input.value = '';
    status.textContent = 'Codex antwortet …';
    const prompt = append('DM:', text, 'user');
    const reply = append('Codex:', '', 'assistant');
    reply.entry.hidden = true;
    const message = { role: 'user', content: text };
    try {
      // Only successful turns go back to Codex. Dice rolls stay in the local feed.
      await askCodex(campaignId, [...history.slice(-8), message], delta => {
        reply.entry.hidden = false;
        reply.body.append(delta);
        scrollToLatest();
      }, lifetime.signal);
      if (lifetime.signal.aborted) return;
      const answer = reply.body.textContent;
      if (!answer.trim()) throw new Error('Codex hat keine Antwort gesendet.');
      history.push(message, { role: 'assistant', content: answer });
      status.textContent = '';
    } catch (error) {
      if (lifetime.signal.aborted) return;
      prompt.entry.remove();
      reply.entry.remove();
      input.value = text;
      status.textContent = error instanceof TypeError ? UNAVAILABLE : error.message;
    } finally {
      if (!lifetime.signal.aborted) {
        send.disabled = input.readOnly = false;
        reset.disabled = history.length === 0;
        if (document.activeElement === document.body || document.activeElement === send) input.focus();
      }
    }
  }, { signal: lifetime.signal });

  reset.addEventListener('click', () => {
    history.length = 0;
    log.querySelectorAll('.dm-chat-user, .dm-chat-assistant').forEach(entry => entry.remove());
    input.value = status.textContent = '';
    reset.disabled = true;
    input.focus();
  }, { signal: lifetime.signal });

  return {
    addDiceRoll(player, dice, result) {
      append('🎲 ' + player, `würfelt ${dice}: ${result}`, 'dice');
    },
    destroy() {
      lifetime.abort();
    }
  };
}
