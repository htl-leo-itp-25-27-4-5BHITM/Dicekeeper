import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const viewPath = name => resolve(process.cwd(), 'src/main/resources/META-INF/resources/app/views', name);
const readView = name => readFileSync(viewPath(name), 'utf8');

describe('Player- und Table-View-Redesign-Verträge', () => {
  it('behält Player-Live-, Recovery-, Read-only-Map- und lokale-Notizen-Verträge', () => {
    const source = readView('PlayerView.js');

    expect(source).toContain("connectCampaignEvents(campaignId");
    expect(source).toContain('loadPlayerRecoverySnapshot(campaignId, currentPlayer.id)');
    expect(source).toContain("createLiveStatus('pvLiveStatus'");
    expect(source).toContain('readOnly: true');
    expect(source).toContain('fogOfWar: true');
    expect(source).toContain("'notes_' + campaignId + '_' + currentPlayer.id");
    expect(source).toContain('localStorage.getItem(key)');
    expect(source).toContain('localStorage.setItem(key, this.value)');
    expect(source).toContain('role="tablist"');
    expect(source).toContain('aria-selected="true"');
    expect(source).toContain('aria-expanded="false"');
    expect(source).toContain('dk-button');

    expect(source).toContain('onExplorationChange');
    expect(source).toContain("'/game/fog-exploration'");
    expect(source).toContain("method: 'PUT'");
    expect(source).toContain('applyFogExploration(snapshot.state.fogExploration || null)');
    expect(source).toContain('fogExplorationData = dataUrl');
    expect(source).toContain('desktopMapControlsBound');
    expect(source).toContain('mobileMapControlsBound');
    expect(source).toContain("['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp', 'Home', 'End']");
    expect(source).toContain('clearTurnBanner()');
  });

  it('behält die headerlose Table-Projektion als read-only Live-Recovery-Ansicht', () => {
    const source = readView('TableView.js');

    expect(source).toContain("document.body.classList.remove('has-header')");
    expect(source).toContain("document.body.classList.add('table-view-active')");
    expect(source).toContain('loadTableRecoverySnapshot(campaignId, player.id)');
    expect(source).toContain("createLiveStatus('tvLiveStatus'");
    expect(source).toContain('connectCampaignEvents(campaignId');
    expect(source).toContain('readOnly: true');
    expect(source).toContain('fogOfWar: true');
    expect(source).toContain('role="list"');
    expect(source).toContain('aria-current="${isActive ?');
    expect(source).toContain('dk-panel');

    expect(source).not.toContain('renderHeader(');
    expect(source).not.toContain('initHeader(');
    expect(source).not.toContain('onExplorationChange');
    expect(source).not.toMatch(/method:\s*'(POST|PUT|PATCH|DELETE)'/);
    expect(source).toContain('gameStateData?.lastDiceRoll');
    expect(source).toContain('clearDiceRoll()');
    expect(source).toContain('applyFogExploration(snapshot.state.fogExploration || null)');
    expect(source).toContain("currentTurnPlayerId = existingTurn !== undefined && existingTurn !== null && existingTurn !== -1");
  });

  it('stellt responsive Umschaltung und zugängliche Live-/Turn-/HP-Anzeigen bereit', () => {
    const player = readView('PlayerView.js');
    const table = readView('TableView.js');

    expect(player).toContain('window.addEventListener(\'resize\', resizeHandler)');
    expect(player).toContain('window.removeEventListener(\'resize\', resizeHandler)');
    expect(player).toContain('role="status" aria-live="polite"');
    expect(player).toContain('aria-label="Trefferpunkte: ${currentHP} von ${maxHP}"');
    expect(table).toContain('role="status" aria-live="polite"');
    expect(table).toContain('Trefferpunkten${isActive ?');
    expect(table).toContain('aria-label="Verbindungsstatus"');
  });
});
