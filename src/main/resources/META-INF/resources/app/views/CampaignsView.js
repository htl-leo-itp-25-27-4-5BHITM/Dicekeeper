/**
 * Campaigns List View
 */
import { logout, requirePlayer } from '../services/auth.js';
import { navigate } from '../router.js';
import { renderHeader, initHeader, destroyHeader } from '../components/header.js';
import { showToast } from '../components/toast.js';
import { showConfirmDialog } from '../components/confirmDialog.js';

export default async function CampaignsView() {
  const player = requirePlayer();
  if (!player) return;

  const app = document.getElementById('app');
  document.body.classList.add('has-header');
  document.body.classList.add('campaign-management-page');

  app.innerHTML = renderHeader() + `
    <main class="campaigns-page" aria-labelledby="campaignsHeading">
      <section class="campaigns-welcome dk-panel dk-panel--wood" aria-labelledby="campaignsWelcomeTitle">
        <img class="campaigns-welcome-banner" src="/assets/dicekeeper/frames/title-frame-red.webp" alt="" aria-hidden="true" decoding="async">
        <img class="campaigns-welcome-mascot" src="/assets/dicekeeper/mascot/dragon-default.webp" alt="" aria-hidden="true" width="132" height="132" decoding="async">
        <div class="campaigns-welcome-content">
          <p class="dk-eyebrow">Das Abenteuerbuch</p>
          <div class="campaigns-welcome-title-safe">
            <h1 id="campaignsWelcomeTitle">Willkommen zurück, <br>Abenteurerin!</h1>
          </div>
          <div class="campaigns-welcome-divider" aria-hidden="true"></div>
          <p>Bereit für das nächste Kapitel deiner Geschichten?</p>
        </div>
      </section>
      <div class="campaigns-dashboard-grid">
        <div class="container dk-panel dk-panel--parchment">
          <div class="campaigns-heading-row">
            <div>
              <p class="dk-eyebrow"><span class="campaigns-heading-mark" aria-hidden="true">✦</span> Deine Chronik</p>
              <h2 class="dk-panel__title" id="campaignsHeading"><span class="campaigns-heading-icon" aria-hidden="true">▤</span>Deine Abenteuer</h2>
            </div>
            <div class="top-bar dk-panel__actions">
              <button type="button" id="newBtn" class="add-btn dk-button dk-button--primary" title="Neue Kampagne erstellen" aria-label="Neue Kampagne erstellen"><span aria-hidden="true">✦</span> Neues Abenteuer</button>
              <button type="button" id="backLogin" class="logout-btn dk-button dk-button--ghost"><span aria-hidden="true">↪</span> Abmelden</button>
            </div>
          </div>
          <div id="status" class="campaigns-status" role="status" aria-live="polite"></div>
          <div id="myCampaignsList"></div>
          <div class="divider campaigns-section-divider"><span>Öffentliche Abenteuer</span></div>
          <div id="publicGamesList"></div>
        </div>
        <aside class="campaigns-quick dk-panel dk-panel--parchment" aria-labelledby="campaignsQuickTitle">
          <h2 class="dk-panel__title" id="campaignsQuickTitle">Schnellzugriff</h2>
          <nav class="campaigns-quick-links" aria-label="Schnellzugriff">
            <a class="dk-button dk-button--tertiary" href="#/guide"><img src="/assets/dicekeeper/icons/book.webp" alt="" aria-hidden="true">Abenteuerbuch öffnen</a>
            <a class="dk-button dk-button--tertiary" href="#/profile"><img src="/assets/dicekeeper/icons/user.webp" alt="" aria-hidden="true">Profil verwalten</a>
            <a class="dk-button dk-button--tertiary" href="#/"><img src="/assets/dicekeeper/icons/home.webp" alt="" aria-hidden="true">Zur Startseite</a>
          </nav>
          <div class="campaigns-news dk-panel dk-panel--chapter">
            <h3><span class="campaigns-news-icon" aria-hidden="true">✒</span>Neuigkeiten aus Dicekeeper</h3>
            <ul>
              <li>Neue Kapitel deiner Chronik warten auf dich.</li>
              <li>Gemeinsam planen, würfeln und Geschichten teilen.</li>
            </ul>
          </div>
        </aside>
      </div>
    </main>
  `;

  initHeader();

  const myCampaignsListEl = document.getElementById('myCampaignsList');
  const publicGamesListEl = document.getElementById('publicGamesList');
  const statusEl = document.getElementById('status');

  function setStatus(msg, isErr) {
    statusEl.textContent = msg || '';
    if (msg && isErr) showToast(msg, 'error');
  }

  function createCampaignCard(campaign, campaignPlayerData = null, isDM = false) {
    const card = document.createElement('div');
    card.className = 'campaign dk-panel dk-panel--chapter';
    card.setAttribute('role', 'group');
    card.setAttribute('aria-label', `${campaign.name || 'Unbenanntes Abenteuer'}`);

    const infoDiv = document.createElement('div');
    infoDiv.className = 'campaign-info';
    const cardIcon = document.createElement('span');
    cardIcon.className = 'campaign-card-icon';
    cardIcon.setAttribute('aria-hidden', 'true');
    cardIcon.innerHTML = '<img src="/assets/dicekeeper/icons/book.webp" alt="" width="36" height="36" decoding="async">';
    infoDiv.appendChild(cardIcon);
    const copyDiv = document.createElement('div');
    copyDiv.className = 'campaign-copy';
    const titleDiv = document.createElement('div');
    titleDiv.className = 'campaign-title';
    titleDiv.textContent = campaign.name || 'Unnamed Campaign';
    const metaDiv = document.createElement('div');
    metaDiv.className = 'campaign-meta';
    const maxPlayers = campaign.maxPlayerCount !== null && campaign.maxPlayerCount !== undefined
      ? `Max: ${campaign.maxPlayerCount} Spieler`
      : 'Unbegrenzt';
    metaDiv.textContent = campaign.description ? `${campaign.description.substring(0, 50)}${campaign.description.length > 50 ? '...' : ''} • ${maxPlayers}` : maxPlayers;
    copyDiv.appendChild(titleDiv);
    copyDiv.appendChild(metaDiv);
    infoDiv.appendChild(copyDiv);
    card.appendChild(infoDiv);

    const actionsDiv = document.createElement('div');
    actionsDiv.className = 'campaign-actions';

    const visibilityBadge = document.createElement('span');
    visibilityBadge.className = `badge campaign-visibility-badge campaign-visibility-badge--${campaign.isPublic ? 'public' : 'private'}`;
    visibilityBadge.innerHTML = campaign.isPublic
      ? '<img src="/assets/dicekeeper/icons/group.webp" alt="" aria-hidden="true"> Öffentlich'
      : '<img src="/assets/dicekeeper/icons/shield.webp" alt="" aria-hidden="true"> Privat';
    actionsDiv.appendChild(visibilityBadge);

    if (isDM) {
      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'campaign-delete-btn';
      deleteBtn.type = 'button';
      deleteBtn.title = 'Kampagne löschen';
      deleteBtn.setAttribute('aria-label', `Kampagne ${campaign.name || campaign.id} löschen`);
      deleteBtn.innerHTML = '<img src="/assets/dicekeeper/icons/delete.webp" alt="" aria-hidden="true"> Löschen';
      deleteBtn.addEventListener('click', async (event) => {
        event.stopPropagation();
        const confirmed = await showConfirmDialog({
          title: 'Kampagne löschen?',
          message: `Soll „${campaign.name || 'Unbenannt'}“ wirklich gelöscht werden? Diese Aktion kann nicht rückgängig gemacht werden.`,
          confirmLabel: 'Kampagne löschen',
          icon: '/assets/dicekeeper/icons/delete.webp',
          danger: true
        });
        if (!confirmed) return;

        deleteBtn.disabled = true;
        try {
          const res = await fetch('/api/campaign/' + encodeURIComponent(campaign.id), { method: 'DELETE' });
          if (!res.ok) throw new Error(await res.text() || 'Kampagne konnte nicht gelöscht werden');
          showToast('Kampagne gelöscht', 'success');
          load();
        } catch (err) {
          showToast('Löschen fehlgeschlagen: ' + (err.message || ''), 'error');
          deleteBtn.disabled = false;
        }
      });
      actionsDiv.appendChild(deleteBtn);
    }

    if (actionsDiv.children.length > 0) {
      card.appendChild(actionsDiv);
    }

    const openCampaign = () => {
      if (isDM) {
        if (campaign.started) {
          navigate('/campaign/' + campaign.id + '/gm');
        } else {
          navigate('/campaign/' + campaign.id);
        }
      } else if (campaignPlayerData) {
        if (campaign.started && campaignPlayerData.characterStatus === 'APPROVED') {
          navigate('/campaign/' + campaign.id + '/play');
        } else if (campaignPlayerData.characterStatus === 'REJECTED' && campaignPlayerData.characterId) {
          navigate('/campaign/' + campaign.id + '/select-character');
        } else if (campaignPlayerData.characterStatus === 'PENDING' || campaignPlayerData.characterStatus === 'APPROVED') {
          navigate('/campaign/' + campaign.id);
        } else {
          navigate('/campaign/' + campaign.id + '/select-character');
        }
      } else {
        navigate('/campaign/' + campaign.id);
      }
    };
    infoDiv.setAttribute('role', 'button');
    infoDiv.tabIndex = 0;
    infoDiv.setAttribute('aria-label', `${campaign.name || 'Unbenanntes Abenteuer'} öffnen`);
    infoDiv.addEventListener('click', openCampaign);
    infoDiv.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openCampaign();
      }
    });

    return card;
  }

  async function load() {
    setStatus('Lade Kampagnen...');
    try {
      const myCampaignsRes = await fetch('/api/campaign/player/' + encodeURIComponent(player.id), { cache: 'no-store' });
      if (!myCampaignsRes.ok) { setStatus('Kampagnen konnten nicht geladen werden', true); return; }
      const myCampaigns = await myCampaignsRes.json();

      const publicRes = await fetch('/api/campaign/public/all', { cache: 'no-store' });
      let publicCampaigns = [];
      if (publicRes.ok) publicCampaigns = await publicRes.json();

      const playerCampaignsRes = await fetch('/api/campaign-player/player/' + encodeURIComponent(player.id), { cache: 'no-store' });
      const joinedCampaignMap = new Map();
      if (playerCampaignsRes.ok) {
        const playerCampaigns = await playerCampaignsRes.json();
        playerCampaigns.forEach(pc => { if (pc.role === 'PLAYER') joinedCampaignMap.set(pc.campaignId, pc); });
      }

      const joinedCampaigns = [];
      for (const campaignId of joinedCampaignMap.keys()) {
        try {
          const res = await fetch('/api/campaign/' + encodeURIComponent(campaignId), { cache: 'no-store' });
          if (res.ok) joinedCampaigns.push(await res.json());
        } catch (err) { /* skip */ }
      }

      const allMyCampaigns = [...myCampaigns, ...joinedCampaigns];
      const myCampaignIds = new Set(allMyCampaigns.map(c => c.id));
      const dmCampaignIds = new Set(myCampaigns.map(c => c.id));

      myCampaignsListEl.innerHTML = '';
      if (allMyCampaigns.length === 0) {
        myCampaignsListEl.innerHTML = '<div class="empty dk-empty-state campaigns-empty-state"><img class="campaigns-empty-art" src="/assets/dicekeeper/mascot/dragon-reading.webp" alt="" aria-hidden="true" width="112" height="112" decoding="async"><div class="dk-empty-state__copy"><h2>Noch keine Kampagnen</h2><p>Beginne eine neue Chronik oder tritt einer öffentlichen Kampagne bei.</p></div></div>';
      } else {
        for (const c of allMyCampaigns) {
          const cpd = joinedCampaignMap.get(c.id) || null;
          myCampaignsListEl.appendChild(createCampaignCard(c, cpd, dmCampaignIds.has(c.id)));
        }
      }

      const filteredPublic = publicCampaigns.filter(c => !myCampaignIds.has(c.id));
      publicGamesListEl.innerHTML = '';
      if (filteredPublic.length === 0) {
        publicGamesListEl.innerHTML = '<div class="empty dk-empty-state campaigns-empty-state campaigns-empty-state--public"><img class="campaigns-empty-art" src="/assets/dicekeeper/decorations/sealed-scroll.webp" alt="" aria-hidden="true" width="96" height="96" decoding="async"><div class="dk-empty-state__copy"><h2>Keine öffentlichen Kampagnen</h2><p>Öffentliche Abenteuer erscheinen hier, sobald sie verfügbar sind.</p></div></div>';
      } else {
        for (const c of filteredPublic) {
          publicGamesListEl.appendChild(createCampaignCard(c));
        }
      }

      setStatus('');
    } catch (err) {
      setStatus('Kampagnen konnten nicht geladen werden: ' + (err.message || ''), true);
    }
  }

  document.getElementById('newBtn').addEventListener('click', () => navigate('/campaign/new'));
  document.getElementById('backLogin').addEventListener('click', logout);

  load();

  return () => { destroyHeader(); document.body.classList.remove('campaign-management-page'); };
}
