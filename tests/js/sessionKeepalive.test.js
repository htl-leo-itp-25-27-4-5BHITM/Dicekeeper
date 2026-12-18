import { describe, expect, it, vi } from 'vitest';

import { createAuthenticationRecoveryCoordinator } from '../../src/main/resources/META-INF/resources/app/services/auth.js';
import { startSessionKeepalive } from '../../src/main/resources/META-INF/resources/app/services/sessionKeepalive.js';

function createHarness({ signedIn = true, responses = [] } = {}) {
  const coordinator = createAuthenticationRecoveryCoordinator({
    storage: { setItem: vi.fn(), removeItem: vi.fn() },
    navigation: vi.fn(),
    clearCachedPlayer: vi.fn(),
    currentPath: () => '/campaign/4/table',
    publish: vi.fn()
  });
  const fetchImpl = vi.fn(async () => responses.shift() || new Response(null, { status: 204 }));
  let intervalCallback = null;
  let currentTime = 0;
  const listeners = new Map();
  const target = {
    document: {
      visibilityState: 'visible',
      addEventListener: (name, fn) => listeners.set(name, fn),
      removeEventListener: name => listeners.delete(name)
    },
    addEventListener: (name, fn) => listeners.set(name, fn),
    removeEventListener: name => listeners.delete(name)
  };
  const clearIntervalImpl = vi.fn();
  const keepalive = startSessionKeepalive({
    target,
    fetchImpl,
    coordinator,
    isSignedIn: () => signedIn,
    intervalMs: 1_000,
    minGapMs: 100,
    now: () => currentTime,
    setIntervalImpl: callback => { intervalCallback = callback; return 7; },
    clearIntervalImpl
  });
  return {
    coordinator,
    fetchImpl,
    keepalive,
    listeners,
    clearIntervalImpl,
    tickInterval: () => intervalCallback(),
    advance: ms => { currentTime += ms; }
  };
}

describe('session keepalive', () => {
  it('pings the session endpoint as a background request on every interval', async () => {
    const harness = createHarness();
    await harness.tickInterval();
    await harness.tickInterval();

    expect(harness.fetchImpl).toHaveBeenCalledTimes(2);
    const [url, init] = harness.fetchImpl.mock.calls[0];
    expect(url).toBe('/api/auth/session');
    expect(init.cache).toBe('no-store');
    expect(init.redirect).toBe('manual');
    expect(init.__dicekeeperBackgroundAuthRequest).toBe(true);
    harness.keepalive.stop();
  });

  it('does nothing while signed out or after the session expired', async () => {
    const signedOut = createHarness({ signedIn: false });
    await signedOut.tickInterval();
    expect(signedOut.fetchImpl).not.toHaveBeenCalled();

    const expired = createHarness();
    expired.coordinator.expired({ interactive: false });
    await expired.tickInterval();
    expect(expired.fetchImpl).not.toHaveBeenCalled();
  });

  it('pings when the tab becomes visible again, at most once per gap', async () => {
    const harness = createHarness();
    await harness.listeners.get('visibilitychange')();
    await harness.listeners.get('visibilitychange')();
    expect(harness.fetchImpl).toHaveBeenCalledTimes(1);

    harness.advance(150);
    await harness.listeners.get('online')();
    expect(harness.fetchImpl).toHaveBeenCalledTimes(2);
  });

  it('swallows network errors and stops cleanly', async () => {
    const harness = createHarness();
    harness.fetchImpl.mockRejectedValueOnce(new TypeError('offline'));
    await expect(harness.tickInterval()).resolves.toBeNull();

    harness.keepalive.stop();
    harness.keepalive.stop();
    expect(harness.clearIntervalImpl).toHaveBeenCalledTimes(1);
    expect(harness.listeners.size).toBe(0);
    expect(harness.keepalive.ping({ force: true })).toBeNull();
  });
});
