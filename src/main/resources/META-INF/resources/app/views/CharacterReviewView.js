/**
 * Character Review View – DM reviews submitted character
 */
import { requirePlayer } from '../services/auth.js';
import { navigate } from '../router.js';
import { esc, initials, calcMod, fmtMod, playerLoginName, renderAvatarPicture } from '../services/utils.js';
import { renderHeader, initHeader, destroyHeader } from '../components/header.js';
import { showToast } from '../components/toast.js';

export default async function CharacterReviewView({ id, cpId }) {
  const player = requirePlayer();
  if (!player) return;

  const app = document.getElementById('app');
  document.body.classList.add('has-header');
  document.body.classList.add('campaign-management-page');

  app.innerHTML = renderHeader() + `
    <main class="character-review-page" aria-labelledby="crPageTitle">
      <div class="container"><div class="card dk-panel dk-panel--parchment" style="background:var(--dk-surface-page);background-image:var(--dk-asset-parchment);background-size:cover;color:var(--dk-text-primary);">
        <a href="#/campaign/${id}" class="back-link dk-button dk-button--ghost" style="min-height:44px;">← Zur Kampagne</a>
        <div class="card-header"><h1 class="card-title dk-panel__title" id="crPageTitle">Charakterprüfung</h1><p class="card-subtitle">Prüfe den eingereichten Charakter und entscheide über seine Freigabe.</p></div>
        <div id="crStatus" class="dk-status" role="status" aria-live="polite" hidden></div>
        <div id="crContent" aria-busy="true"><div class="loading dk-loader dk-loader--page" role="status">Charakterdetails werden geladen ...</div></div>
      </div></div>
    </main>
  `;
  initHeader();

  function showStatus(msg, type = 'info') {
    const toastType = type === 'error' ? 'error' : type === 'success' ? 'success' : 'info';
    const status = document.getElementById('crStatus');
    if (status) {
      status.className = 'dk-status ' + (type === 'error' ? 'dk-status--danger' : type === 'success' ? 'dk-status--success' : 'dk-status--info');
      status.textContent = msg || '';
      status.hidden = !msg;
    }
    showToast(msg, toastType);
  }

  function renderLoadError(message) {
    const content = document.getElementById('crContent');
    if (!content) return;
    content.innerHTML = `<div class="dk-status dk-status--danger" role="alert"><strong>${esc(message)}</strong><p>Bitte versuche es erneut oder kehre zur Kampagne zurück.</p></div>`;
    content.setAttribute('aria-busy', 'false');
  }

  try {
    const campRes = await fetch('/api/campaign/' + id, { cache: 'no-store' });
    if (!campRes.ok) throw new Error('Campaign not found');
    const campaign = await campRes.json();
    if (campaign.playerId !== player.id) {
      renderLoadError('Nur der DM kann Charaktere prüfen.');
      showStatus('Nur der DM kann Charaktere prüfen.', 'error');
      return;
    }

    const cpRes = await fetch('/api/campaign-player/' + id, { cache: 'no-store' });
    if (!cpRes.ok) throw new Error('Kampagnenspieler konnten nicht geladen werden');
    const cps = await cpRes.json();
    if (!Array.isArray(cps)) throw new Error('Kampagnenspieler konnten nicht geladen werden');
    const cp = cps.find(c => String(c.id) === String(cpId));
    if (!cp) {
      renderLoadError('Kampagnenspieler nicht gefunden.');
      showStatus('Kampagnenspieler nicht gefunden.', 'error');
      return;
    }

    const pRes = await fetch('/api/player/id/' + cp.playerId, { cache: 'no-store' });
    const playerData = pRes.ok ? await pRes.json() : { username: 'Unknown' };
    const reviewerLoginName = playerLoginName(playerData);

    let character = null;
    if (cp.characterId) {
      const cRes = await fetch('/api/character/' + cp.characterId, { cache: 'no-store' });
      if (cRes.ok) character = await cRes.json();
    }

    const content = document.getElementById('crContent');
    if (!character) {
      content.innerHTML = `<div class="dk-empty-state character-review-empty" role="status">
        <img src="/assets/dicekeeper/decorations/sealed-scroll.webp" alt="" aria-hidden="true"><div class="dk-empty-state__copy"><h2>Kein Charakter eingereicht</h2><p>Für diesen Eintrag liegt aktuell kein Charakterbogen vor.</p></div>
        <a class="btn btn-secondary dk-button dk-button--ghost" href="#/campaign/${id}">Zur Kampagne</a>
      </div>`;
      content.setAttribute('aria-busy', 'false');
      return;
    }

    const isPending = cp.characterStatus === 'PENDING';
    const abilities = [
      { key: 'Strength', label: 'STR' }, { key: 'Dexterity', label: 'DEX' }, { key: 'Constitution', label: 'CON' },
      { key: 'Intelligence', label: 'INT' }, { key: 'Wisdom', label: 'WIS' }, { key: 'Charisma', label: 'CHA' }
    ];

    function getScore(name) {
      const f = character.abilityScores?.find(a => a.abilityName?.toLowerCase() === name.toLowerCase());
      return f ? f.score : 10;
    }

    const statsHtml = abilities.map(a => {
      const v = getScore(a.key);
      return `<div class="stat-box"><div class="stat-label">${a.label}</div><div class="stat-value">${v}</div><div class="stat-modifier">${fmtMod(calcMod(v))}</div></div>`;
    }).join('');

    let avatarHtml = initials(reviewerLoginName);
    if (playerData.profilePicture) avatarHtml = renderAvatarPicture(playerData.profilePicture, {
      cssSize: 48,
      alt: 'Avatar',
      pictureStyle: 'display:block;width:100%;height:100%;',
      imgStyle: 'width:100%;height:100%;object-fit:cover;display:block;'
    });

    content.innerHTML = `
      <section class="player-info dk-panel dk-panel--chapter" aria-label="Spieler und Reviewstatus">
        <div class="player-avatar" style="width:48px;height:48px;border-radius:50%;background:linear-gradient(135deg, var(--avatar-start), var(--avatar-end));display:flex;align-items:center;justify-content:center;font-weight:700;font-size:18px;color:var(--avatar-text);overflow:hidden;">${avatarHtml}</div>
        <div style="flex:1;"><div style="font-size:16px;font-weight:600;">${esc(reviewerLoginName)}</div><div style="font-size:13px;opacity:0.7;">${esc(playerData.email || '')}</div></div>
        <span class="character-status dk-badge dk-badge--${cp.characterStatus === 'PENDING' ? 'warning' : cp.characterStatus === 'APPROVED' ? 'success' : 'danger'} status-${cp.characterStatus === 'PENDING' ? 'pending' : cp.characterStatus === 'APPROVED' ? 'approved' : 'rejected'}">${cp.characterStatus}</span>
      </section>
      <section class="section" style="margin-top:20px" aria-labelledby="crCharacterTitle">
        <div class="section-title">Character Information</div>
        <div class="dk-panel dk-panel--chapter" style="padding:20px;">
          <h2 id="crCharacterTitle" style="font-size:22px;font-weight:700;margin:0 0 6px;">${esc(character.name || 'Unnamed')}</h2>
          <div class="character-review-meta">
            <span><img src="/assets/dicekeeper/icons/achievement.webp" alt="" aria-hidden="true"> Level ${character.level || 1}</span>
            ${character.race ? `<span><img src="/assets/dicekeeper/icons/user.webp" alt="" aria-hidden="true"> ${esc(character.race)}</span>` : ''}
            <span><img src="/assets/dicekeeper/icons/shield.webp" alt="" aria-hidden="true"> ${esc(character.characterClass?.name || 'No Class')}</span>
            ${character.background?.name ? `<span><img src="/assets/dicekeeper/icons/book.webp" alt="" aria-hidden="true"> ${esc(character.background.name)}</span>` : ''}
            ${character.alignment ? `<span><img src="/assets/dicekeeper/icons/info.webp" alt="" aria-hidden="true"> ${esc(character.alignment)}</span>` : ''}
          </div>
        </div>
      </section>
      <section class="section" style="margin-top:16px" aria-labelledby="crAbilityTitle"><h2 class="section-title" id="crAbilityTitle">Fähigkeitswerte</h2><div class="stats-grid">${statsHtml}</div></section>
      ${character.info ? `<section class="section" aria-labelledby="crStoryTitle"><h2 class="section-title" id="crStoryTitle">Hintergrundgeschichte</h2><div class="dk-panel dk-panel--chapter" style="padding:16px;font-size:14px;line-height:1.5;white-space:pre-wrap;">${esc(character.info)}</div></section>` : ''}
      ${cp.dmNotes ? `<section class="dk-status dk-status--danger" role="note" style="margin-top:16px;"><strong>Vorherige DM-Notiz</strong><div style="font-size:14px;white-space:pre-wrap;">${esc(cp.dmNotes)}</div></section>` : ''}
      ${isPending ? `
        <section style="margin-top:24px;padding-top:24px;border-top:1px solid var(--dk-color-antique-brass);" aria-labelledby="crReviewTitle">
          <h2 class="section-title" id="crReviewTitle">DM-Prüfung</h2>
          <label class="dk-field__label" for="crNotes">Notiz für den Spieler</label>
          <textarea class="dk-field__control" id="crNotes" placeholder="Notiz für den Spieler ..." style="width:100%;min-height:120px;resize:vertical;"></textarea>
          <div class="actions" style="display:flex;gap:12px;margin-top:20px;">
            <button type="button" class="btn btn-danger dk-button dk-button--danger" id="crReject" style="flex:1;">Ablehnen und Änderungen anfordern</button>
            <button type="button" class="btn btn-success dk-button dk-button--success" id="crApprove" style="flex:1;">Charakter freigeben</button>
          </div>
        </section>
      ` : `<div class="character-review-final-state">
        <img src="/assets/dicekeeper/icons/${cp.characterStatus === 'APPROVED' ? 'achievement' : 'info'}.webp" alt="" aria-hidden="true">
        <h2>${cp.characterStatus === 'APPROVED' ? 'Charakter freigegeben' : 'Charakter abgelehnt'}</h2>
      </div>`}
    `;
    content.setAttribute('aria-busy', 'false');

    if (isPending) {
      document.getElementById('crApprove').addEventListener('click', async () => {
        const btn = document.getElementById('crApprove');
        btn.disabled = true; btn.textContent = 'Wird freigegeben ...';
        try {
          const r = await fetch(`/api/campaign-player/${id}/approve-character/${cpId}?dmPlayerId=${player.id}`, { method: 'POST' });
          if (!r.ok) throw new Error(await r.text());
          showStatus('Charakter freigegeben.', 'success');
          setTimeout(() => navigate('/campaign/' + id), 2000);
        } catch (err) {
          showStatus('Fehler: ' + err.message, 'error');
          btn.disabled = false;
          btn.textContent = 'Charakter freigeben';
        }
      });

      document.getElementById('crReject').addEventListener('click', async () => {
        const notes = document.getElementById('crNotes').value.trim();
        if (!notes) { showStatus('Bitte füge eine Notiz hinzu.', 'error'); document.getElementById('crNotes').focus(); return; }
        const btn = document.getElementById('crReject');
        btn.disabled = true;
        try {
          const r = await fetch(`/api/campaign-player/${id}/reject-character/${cpId}?dmPlayerId=${player.id}`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ notes })
          });
          if (!r.ok) throw new Error(await r.text());
          showStatus('Änderungen wurden angefordert.', 'success');
          setTimeout(() => navigate('/campaign/' + id), 2000);
        } catch (err) {
          showStatus('Fehler: ' + err.message, 'error');
          btn.disabled = false;
        }
      });
    }
  } catch (err) {
    const content = document.getElementById('crContent');
    content?.setAttribute('aria-busy', 'false');
    if (content) {
      content.innerHTML = '<div class="dk-status dk-status--danger" role="alert"><strong>Die Charakterprüfung konnte nicht geladen werden.</strong><p>Bitte versuche es erneut oder kehre zur Kampagne zurück.</p></div>';
    }
    showStatus('Fehler: ' + err.message, 'error');
  }

  return () => { destroyHeader(); document.body.classList.remove('campaign-management-page'); };
}
