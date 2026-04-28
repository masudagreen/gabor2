/**
 * Sprint 16 — Ad provider selector.
 *
 * Single point of decision for which AdProvider implementation the UI
 * receives. The UI never branches on environment / build mode; it only
 * sees `AdProvider`. Swapping the production implementation in is a
 * one-file change here (sprint-16 §4.4 / §16.1).
 *
 * Sprint 16 always returns `DummyAdProvider`. RealAdProvider is added
 * post-launch when the ad-network business decision is made; the
 * commented branch below is the integration point.
 */

import type { AdProvider } from './AdProvider';
import { DummyAdProvider } from './DummyAdProvider';

/**
 * Construct an AdProvider for the current launch.
 *
 * The function is parameterless; per-launch input (URL `?adsim=…`,
 * `localStorage.gaborquest:adsim`) is read inside DummyAdProvider via
 * `readAdSimMode()`. That keeps callers (App.tsx) free of any
 * environment plumbing.
 *
 * Production integration (next milestone, NOT in Sprint 16):
 *
 * ```
 * // 1. After signing with an ad network and obtaining a publisher key:
 * import { RealAdProvider } from './RealAdProvider';
 *
 * if (import.meta.env.MODE === 'production'
 *     && import.meta.env.VITE_AD_PROVIDER === 'real') {
 *   return new RealAdProvider({
 *     publisherId: import.meta.env.VITE_AD_PUBLISHER_ID,
 *     // ...
 *   });
 * }
 * ```
 *
 * Until that branch is added, Dummy is the only path; the rest of the
 * UI (AdScreen, App routing, Section G test actions) is already wired
 * to expect any `AdProvider`-shaped object so the diff is contained.
 */
export function getAdProvider(): AdProvider {
  // TODO(sprint-16-followup): wire RealAdProvider here once an ad-network
  // is selected and a publisher key is provisioned. The UI layer must
  // remain unchanged — only this factory function and the new
  // RealAdProvider.ts module land. See sprint-16 screens.md §16.1 /
  // §16.2 for the integration checklist.
  return new DummyAdProvider();
}
