import {
  backgroundAuthRequest,
  getAuthenticationRecoveryCoordinator,
  getPlayer
} from './auth.js';

const DEFAULT_INTERVAL_MS = 4 * 60_000;
const DEFAULT_MIN_GAP_MS = 30_000;
const KEEPALIVE_URL = '/api/auth/session';

/**
 * Keeps the OIDC session alive while the app is open.
 *
 * Live views (table view in particular) only hold a long-lived SSE stream and
 * make no other requests. The server refreshes tokens only when a request
 * arrives, so without a periodic request the session cookie runs out and the
 * next action or SSE reconnect lands on the login page.
 */
export function startSessionKeepalive({
  target = window,
  fetchImpl = (...args) => target.fetch(...args),
  coordinator = getAuthenticationRecoveryCoordinator(),
  isSignedIn = () => Boolean(getPlayer()),
  intervalMs = DEFAULT_INTERVAL_MS,
  minGapMs = DEFAULT_MIN_GAP_MS,
  now = () => Date.now(),
  setIntervalImpl = (callback, delay) => setInterval(callback, delay),
  clearIntervalImpl = timer => clearInterval(timer)
} = {}) {
  let lastPingAt = Number.NEGATIVE_INFINITY;
  let inFlight = null;
  let stopped = false;

  function ping({ force = false } = {}) {
    if (stopped || inFlight) return inFlight;
    if (!isSignedIn() || coordinator.getState().status !== 'authenticated') return null;
    if (!force && now() - lastPingAt < minGapMs) return null;

    lastPingAt = now();
    // Expiry (499 / redirect) is reported to the coordinator by the fetch
    // interceptor; background requests never navigate on their own.
    inFlight = Promise.resolve()
      .then(() => fetchImpl(KEEPALIVE_URL, backgroundAuthRequest({
        cache: 'no-store',
        redirect: 'manual'
      })))
      .catch(() => null)
      .finally(() => { inFlight = null; });
    return inFlight;
  }

  const timer = setIntervalImpl(() => ping({ force: true }), intervalMs);
  const onVisible = () => (
    target.document?.visibilityState === 'visible' ? ping() : null
  );
  const onOnline = () => ping();
  target.document?.addEventListener?.('visibilitychange', onVisible);
  target.addEventListener?.('online', onOnline);

  function stop() {
    if (stopped) return;
    stopped = true;
    clearIntervalImpl(timer);
    target.document?.removeEventListener?.('visibilitychange', onVisible);
    target.removeEventListener?.('online', onOnline);
  }

  return { ping, stop };
}
