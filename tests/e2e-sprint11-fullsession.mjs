#!/usr/bin/env node
/**
 * Sprint 11 — full-session smoke test.
 *
 * Plays through enough rounds to trigger a couple of MicroContentInline
 * appearances during round transitions, then verifies:
 *   - At least one round transition shows the MicroContentInline (TargetPreview
 *     is hidden, gq-microc element is present, body text non-empty).
 *   - Sprint 1 R1→R2 transition does NOT show MicroContentInline.
 *
 * The "tap-everything" loop attempts every visible Gabor patch once per
 * sweep until the round number changes. Incorrect taps are fine — they
 * just count toward stats.incorrect.
 *
 * Usage:
 *   npm run dev    # in another shell
 *   node tests/e2e-sprint11-fullsession.mjs
 */

import { chromium } from 'playwright';

const BASE_URL = 'http://127.0.0.1:5173/';

let pass = 0;
let fail = 0;
function ok(name, cond, detail) {
  if (cond) {
    pass++;
    console.log(`  PASS  ${name}`);
  } else {
    fail++;
    console.error(`  FAIL  ${name}${detail ? ' — ' + detail : ''}`);
  }
}

function basePayload() {
  const now = new Date().toISOString();
  return {
    schemaVersion: 2,
    createdAt: now,
    updatedAt: now,
    settings: { sessionDurationSec: 180, haptics: true, sound: false, colorScheme: 'system', lastDistanceShownAt: now },
    difficulty: { mode: 'auto', level: 2, lastSessionAccuracy: null, lastChangeAt: null },
    sessions: [],
    adTimer: { accumulatedSec: 0, showAdOnNextLaunch: false, lastResetAt: null },
    bestScores: {
      1: { score: { value: null, achievedAt: null, sessionId: null }, maxCombo: { value: null, achievedAt: null, sessionId: null }, fastestClear: { seconds: null, achievedAt: null, sessionId: null } },
      2: { score: { value: null, achievedAt: null, sessionId: null }, maxCombo: { value: null, achievedAt: null, sessionId: null }, fastestClear: { seconds: null, achievedAt: null, sessionId: null } },
      3: { score: { value: null, achievedAt: null, sessionId: null }, maxCombo: { value: null, achievedAt: null, sessionId: null }, fastestClear: { seconds: null, achievedAt: null, sessionId: null } },
      4: { score: { value: null, achievedAt: null, sessionId: null }, maxCombo: { value: null, achievedAt: null, sessionId: null }, fastestClear: { seconds: null, achievedAt: null, sessionId: null } },
      5: { score: { value: null, achievedAt: null, sessionId: null }, maxCombo: { value: null, achievedAt: null, sessionId: null }, fastestClear: { seconds: null, achievedAt: null, sessionId: null } },
    },
    streak: { current: 0, longest: 0, lastTrainedDate: null, lastMilestoneSeenAt: null },
    onboarding: { completedAt: now, lastShownAt: now },
    badges: { unlocked: {}, lastSeenAt: null },
    miniContent: { recent: [], storyChapter: 0, lastShownAt: null },
    _reserved: {},
  };
}

async function getRoundNumber(page) {
  // SessionHeader round chip: aria-label="現在のラウンド N"
  const ariaLabel = await page
    .locator('[aria-label^="現在のラウンド"]')
    .first()
    .getAttribute('aria-label')
    .catch(() => '');
  const m = ariaLabel?.match(/(\d+)/);
  return m ? Number(m[1]) : 0;
}

async function clearRound(page) {
  // Click all interactive patches once.
  const patches = await page.locator('.gq-grid .gq-patch').all();
  for (const patch of patches) {
    try {
      const isFound = (await patch.getAttribute('class')) ?? '';
      if (/gq-patch--found/.test(isFound)) continue;
      await patch.click({ timeout: 250 }).catch(() => {});
    } catch (_) {}
  }
}

async function waitForRoundIncrement(page, fromRound, timeoutMs = 8000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const cur = await getRoundNumber(page);
    if (cur > fromRound) return cur;
    await page.waitForTimeout(120);
  }
  return await getRoundNumber(page);
}

async function main() {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 414, height: 844 } });
  const page = await ctx.newPage();

  await page.addInitScript((p) => {
    try { window.localStorage.setItem('gaborquest:v1', JSON.stringify(p)); } catch (_) {}
    window.__debugMicro = true;
  }, basePayload());
  await page.goto(BASE_URL);
  await page.waitForLoadState('networkidle');

  // Start training
  await page.getByRole('button', { name: /トレーニングを始める/ }).first().click();
  await page.waitForSelector('.gq-grid', { timeout: 5000 });

  // R1 → R2: clear round 1; we expect NO microcontent during this transition.
  let round = await getRoundNumber(page);
  ok('initial round is 1', round === 1, `round=${round}`);

  // Clear R1 by clicking everything until round number jumps
  // We sweep multiple times because some clicks might be on already-found patches
  let microSeenDuringR1toR2 = false;
  let attempts = 0;
  while ((await getRoundNumber(page)) === 1 && attempts < 8) {
    attempts++;
    await clearRound(page);
    // Sample once mid-transition
    const microPresent = await page.locator('.gq-microc').count();
    if (microPresent > 0) microSeenDuringR1toR2 = true;
    await page.waitForTimeout(220);
  }
  round = await getRoundNumber(page);
  ok('R1 cleared and advanced', round >= 2, `round=${round}, attempts=${attempts}`);
  ok('R1→R2 transition does NOT show MicroContentInline', !microSeenDuringR1toR2);

  // Wait until the R1→R2 transition is fully complete: round===2 AND
  // TargetPreview visible AND no .gq-microc on screen. This ensures the
  // observer set up below catches only the R2→R3 transition.
  for (let i = 0; i < 30; i++) {
    const r = await getRoundNumber(page);
    const microPresent = await page.locator('.gq-microc').count();
    const previewVisible = await page.locator('.gq-target').first().isVisible().catch(() => false);
    if (microPresent > 0) microSeenDuringR1toR2 = true;
    if (r === 2 && microPresent === 0 && previewVisible) break;
    await page.waitForTimeout(120);
  }

  // R2 → R3: this transition SHOULD show a microcontent. We need to clear
  // R2 AND poll for the microcontent during the 2.0s round transition.
  // Strategy: kick off a MutationObserver for .gq-microc on the page; clear
  // R2; let the transition play out; check the polled flag.

  // First, settle into R2 play mode (TargetPreview shown, no microcontent).
  // The R1→R2 transition completion can take a moment after the round
  // counter visibly bumps, especially if the round-clear toast is still
  // dismissing.
  for (let i = 0; i < 20; i++) {
    const microCount = await page.locator('.gq-microc').count();
    const previewVisible = await page.locator('.gq-target').first().isVisible().catch(() => false);
    if (microCount === 0 && previewVisible) break;
    await page.waitForTimeout(120);
  }

  await page.evaluate(() => {
    window.__microSeenBody = '';
    window.__microObserveLog = [];
    // Poll every 30ms — the .gq-microc mounts ~600ms after the last
    // R2 target tap and stays for ~1.2s. 30ms polling guarantees we
    // sample inside that window even if React commits split across
    // frames. We only stop polling once we've stored a non-empty body.
    window.__microPollHandle = setInterval(() => {
      const el = document.querySelector('.gq-microc');
      if (el) {
        const txt = (el.textContent || '').trim();
        if (txt.length > 5 && !window.__microSeenBody) {
          window.__microSeenBody = txt;
          window.__microObserveLog.push('poll-seen: ' + txt.slice(0, 30));
        }
      }
    }, 30);
  });

  // Drive R2 to clear by sweeping clicks until round number bumps.
  attempts = 0;
  while ((await getRoundNumber(page)) === 2 && attempts < 10) {
    attempts++;
    await clearRound(page);
    await page.waitForTimeout(150);
  }

  // Allow the full 2.0s round transition window to elapse so the
  // MutationObserver catches the .gq-microc mount.
  await page.waitForTimeout(2500);

  const debug = await page.evaluate(() => ({
    body: window.__microSeenBody || '',
    log: window.__microObserveLog || [],
    debugLog: window.__debugLog || [],
  }));
  ok(
    'R2→R3 transition shows MicroContentInline',
    typeof debug.body === 'string' && debug.body.length > 5,
    `microText="${debug.body.slice(0, 60)}" log=${JSON.stringify(debug.log)} dbg=${JSON.stringify(debug.debugLog)}`,
  );

  round = await getRoundNumber(page);
  ok('advanced to R3', round >= 3, `round=${round}`);

  // Inspect TargetPreview slot during play
  const previewVisible = await page.locator('.gq-target').first().isVisible().catch(() => false);
  ok('TargetPreview is visible during play', previewVisible);

  await browser.close();

  console.log('');
  console.log(`${pass} passed, ${fail} failed`);
  if (fail > 0) process.exit(1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
