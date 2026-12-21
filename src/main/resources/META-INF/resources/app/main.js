/**
 * Dicekeeper SPA – Main Entry Point
 */
import './services/theme.js';
import { installAuthFetchInterceptor } from './services/auth.js';
import { startSessionKeepalive } from './services/sessionKeepalive.js';
import { addRoute, startRouter } from './router.js';
import LandingView from './views/LandingView.js';
import LoginView from './views/LoginView.js';
import CampaignsView from './views/CampaignsView.js';
import CampaignCreateView from './views/CampaignCreateView.js';
import CampaignDetailView from './views/CampaignDetailView.js';
import CharacterSelectView from './views/CharacterSelectView.js';
import CharacterCreateView from './views/CharacterCreateView.js';
import CharacterReviewView from './views/CharacterReviewView.js';
import ProfileView from './views/ProfileView.js';
import GMView from './views/GMView.js';
import PlayerView from './views/PlayerView.js';
import CockpitView from './views/CockpitView.js';
import TableView from './views/TableView.js';
import GuideView from './views/GuideView.js';

installAuthFetchInterceptor();
startSessionKeepalive();

// Landing
addRoute('/', () => LandingView());
addRoute('/guide', () => GuideView());

// Auth
addRoute('/login', () => LoginView());

// Profile
addRoute('/profile', () => ProfileView());

// Campaigns
addRoute('/campaigns', () => CampaignsView());

// Character (non-campaign)
addRoute('/character/create', () => CharacterCreateView());
addRoute('/character/edit/:id', () => CharacterCreateView());

// Campaign – specific sub-routes FIRST (before generic /campaign/:id)
addRoute('/campaign/new', () => CampaignCreateView({ id: 'new' }));
addRoute('/campaign/:id/edit', (p) => CampaignCreateView(p));
addRoute('/campaign/:id/select-character', (p) => CharacterSelectView({ campaignId: p.id }));
addRoute('/campaign/:id/review/:cpId', (p) => CharacterReviewView(p));
addRoute('/campaign/:id/cockpit', (p) => CockpitView(p));
addRoute('/campaign/:id/table', (p) => TableView(p));
addRoute('/campaign/:id/gm', (p) => GMView(p));
addRoute('/campaign/:id/play', (p) => PlayerView(p));
// Versteckte Seite: Story-Wiki als Netzwerk-Graph, nur per URL erreichbar (nirgends verlinkt).
addRoute('/campaign/:id/wiki', async (p) => (await import('./views/StoryWikiView.js')).default(p));

// Campaign – generic detail LAST
addRoute('/campaign/:id', (p) => CampaignDetailView(p));

// DEV-ONLY: versteckte KI-Testseite. Zum Entfernen diese Route und den Ordner app/dev/ löschen.
addRoute('/dev/ki-test', async () => (await import('./dev/AiPlaygroundView.js')).default());

// Start
startRouter();
