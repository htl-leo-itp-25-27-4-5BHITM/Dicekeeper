/**
 * Character Select View
 */
import { requirePlayer } from '../services/auth.js';
import { navigate } from '../router.js';
import { esc, playerLoginName } from '../services/utils.js';
import { renderHeader, initHeader, destroyHeader } from '../components/header.js';

export default async function CharacterSelectView({ campaignId }) {
  const player = requirePlayer();
  if (!player) return;

  const app = document.getElementById('app');
  document.body.classList.add('has-header');
  document.body.classList.add('phase7-book-page');

  app.innerHTML = renderHeader() + `
    <main class="character-select-page" aria-labelledby="csPageTitle">
      <div class="container"><div class="card dk-panel dk-panel--parchment dk-frame" style="background:var(--dk-surface-page);background-image:var(--dk-asset-parchment);background-size:cover;color:var(--dk-text-primary);padding-bottom:max(3.75rem,calc(var(--dk-campaign-frame-corner,3rem) * 1.35));">
        <span class="dk-frame__corner dk-frame__corner--top-left" aria-hidden="true"></span>
        <span class="dk-frame__corner dk-frame__corner--top-right" aria-hidden="true"></span>
        <span class="dk-frame__corner dk-frame__corner--bottom-left" aria-hidden="true"></span>
        <span class="dk-frame__corner dk-frame__corner--bottom-right" aria-hidden="true"></span>
        <div class="card-header" style="text-align:center;">
          <h1 class="card-title dk-panel__title" id="csPageTitle">Charakter für die Kampagne wählen</h1>
          <p class="card-subtitle">Wähle einen Charakter oder beginne eine neue Chronik.</p>
        </div>
        <div id="csStatus" class="dk-status" role="status" aria-live="polite" hidden></div>
        <div id="csContent" aria-busy="true"><div class="loading dk-loader dk-loader--page" role="status">Kampagne und Charaktere werden geladen ...</div></div>
      </div></div>
    </main>
  `;
  initHeader();

  let selectedCharacterId = null;

  function showStatus(msg, isError) {
    const el = document.getElementById('csStatus');
    el.className = 'status-message show dk-status ' + (isError ? 'dk-status--danger error' : 'dk-status--success success');
    el.textContent = msg;
    el.hidden = !msg;
  }

  try {
    const campaignRes = await fetch(`/api/campaign/${campaignId}`, { cache: 'no-store' });
    if (!campaignRes.ok) throw new Error('Failed to load campaign');
    const campaign = await campaignRes.json();

    let dmName = 'Unknown';
    if (campaign.playerId) {
      const dmRes = await fetch(`/api/player/id/${campaign.playerId}`, { cache: 'no-store' });
      if (dmRes.ok) { const dm = await dmRes.json(); dmName = playerLoginName(dm, 'Unknown'); }
    }

    const charsRes = await fetch('/api/character/all', { cache: 'no-store' });
    if (!charsRes.ok) throw new Error('Charaktere konnten nicht geladen werden');
    const characters = await charsRes.json();
    if (!Array.isArray(characters)) throw new Error('Charaktere konnten nicht geladen werden');

    const content = document.getElementById('csContent');
    const charListHtml = characters.length > 0
      ? characters.map(c => `
        <button type="button" class="character-item dk-panel dk-panel--chapter" data-id="${c.id}" aria-pressed="false">
          <div class="character-item-name">${esc(c.name) || 'Unnamed'}</div>
          <div class="character-item-meta">${esc(c.characterClass?.name || 'No class')} • Level ${c.level || 1}</div>
        </button>`).join('')
      : '<div class="empty-message dk-empty-state"><div class="dk-empty-state__copy"><h2>Noch keine Charaktere</h2><p>Erstelle deinen ersten Charakter für diese Kampagne.</p></div></div>';

    content.innerHTML = `
      <section class="campaign-info-box dk-panel dk-panel--chapter" aria-labelledby="csCampaignTitle"><div class="campaign-name" id="csCampaignTitle">${esc(campaign.name)}</div><div class="campaign-dm">DM: ${esc(dmName)}</div></section>
      <div class="section-title">Deine Charaktere</div>
      <div class="character-list" id="charList">${charListHtml}</div>
      <div class="divider dk-divider dk-divider--ornate" aria-hidden="true"><span>oder</span></div>
      <button type="button" class="create-new-btn dk-button dk-button--tertiary" id="createNewBtn">+ Neuen Charakter erstellen</button>
      <div class="actions">
        <button type="button" class="btn btn-secondary dk-button dk-button--ghost" id="csCancelBtn">Abbrechen</button>
        <button type="button" class="btn btn-primary dk-button dk-button--primary" id="csSubmitBtn" disabled>Charakter einreichen</button>
      </div>
    `;
    content.setAttribute('aria-busy', 'false');

    const charList = document.getElementById('charList');
    const submitBtn = document.getElementById('csSubmitBtn');

    charList.addEventListener('click', (e) => {
      const item = e.target.closest('.character-item');
      if (!item) return;
      charList.querySelectorAll('.character-item').forEach(el => el.classList.remove('selected'));
      item.classList.add('selected');
      charList.querySelectorAll('.character-item').forEach(el => el.setAttribute('aria-pressed', String(el === item)));
      selectedCharacterId = item.dataset.id;
      submitBtn.disabled = false;
    });

    document.getElementById('createNewBtn').addEventListener('click', () => {
      navigate('/character/create?campaignId=' + campaignId);
    });

    document.getElementById('csCancelBtn').addEventListener('click', () => navigate('/campaigns'));

    submitBtn.addEventListener('click', async () => {
      if (!selectedCharacterId) { showStatus('Bitte wähle einen Charakter.', true); return; }
      submitBtn.disabled = true; submitBtn.textContent = 'Wird eingereicht ...';
      try {
        const res = await fetch(`/api/campaign-player/${campaignId}/${player.id}/submit-character`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ characterId: parseInt(selectedCharacterId) })
        });
        if (!res.ok) throw new Error(await res.text() || 'Failed');
        showStatus('Charakter zur Prüfung durch den DM eingereicht.', false);
        setTimeout(() => navigate('/campaign/' + campaignId), 1500);
      } catch (err) {
        showStatus('Fehler: ' + err.message, true);
        submitBtn.disabled = false; submitBtn.textContent = 'Charakter einreichen';
      }
    });
  } catch (err) {
    const content = document.getElementById('csContent');
    content?.setAttribute('aria-busy', 'false');
    if (content) {
      content.innerHTML = '<div class="dk-status dk-status--danger" role="alert"><strong>Die Auswahl konnte nicht geladen werden.</strong><p>Bitte versuche es erneut oder kehre zur Kampagnenübersicht zurück.</p></div>';
    }
    showStatus('Fehler: ' + err.message, true);
  }

  return () => { destroyHeader(); document.body.classList.remove('phase7-book-page'); };
}
