#!/usr/bin/env node
/**
 * Sprint 11 — end-to-end smoke test using the Playwright JS API.
 *
 * Verifies:
 *   - Onboarding can be skipped via localStorage seeding (init-script path)
 *   - Completed screen shows MiniContentCard after a session (incl. abort)
 *   - Persisted miniContent.recent is populated after first Completed
 *   - Aborted Completed never advances the story chapter and never picks
 *     a story-category MiniContentCard
 *
 * Usage:
 *   npm run dev         # in another shell
 *   node tests/e2e-sprint11-smoke.mjs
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

function basePayload({ sessions = [], miniContent = { recent: [], storyChapter: 0, lastShownAt: null } } = {}) {
  const now = new Date().toISOString();
  return {
    schemaVersion: 2,
    createdAt: now,
    updatedAt: now,
    settings: { sessionDurationSec: 180, haptics: true, sound: false, colorScheme: 'system', lastDistanceShownAt: now },
    difficulty: { mode: 'auto', level: 2, lastSessionAccuracy: null, lastChangeAt: null },
    sessions,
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
    miniContent,
    _reserved: {},
  };
}

async function fresh(browser, payload) {
  const ctx = await browser.newContext({ viewport: { width: 414, height: 844 } });
  const page = await ctx.newPage();
  await page.addInitScript((p) => {
    try { window.localStorage.setItem('gaborquest:v1', JSON.stringify(p)); } catch (_) { /* ignore */ }
  }, payload);
  await page.goto(BASE_URL);
  await page.waitForLoadState('networkidle');
  return { ctx, page };
}

async function startTrainingThenAbort(page) {
  // Click the home CTA. Variant text differs by completion state.
  const cta = page.locator('button.gq-home-cta, button.gq-home-hero-cta, button.gq-home-cta__btn').first();
  if (await cta.count() > 0) {
    await cta.first().click();
  } else {
    // Fallback: by accessible name
    await page.getByRole('button', { name: /トレーニングを始める|もう一度やる/ }).first().click();
  }
  // Wait for the SessionHeader's abort icon to appear
  await page.waitForSelector('[aria-label="セッションを中断する"]', { timeout: 4000 });
  await page.locator('[aria-label="セッションを中断する"]').click();
  await page.waitForTimeout(150);
  await page.getByRole('button', { name: '中断する', exact: true }).click();
  await page.waitForSelector('h1:has-text("セッションを中断しました")', { timeout: 4000 });
}

async function main() {
  const browser = await chromium.launch();

  // ── Test 1: First Completed (aborted) shows a MiniContentCard ──────
  {
    const { ctx, page } = await fresh(browser, basePayload());
    await startTrainingThenAbort(page);
    ok('Completed (aborted) renders', true);

    const card = page.locator('section.gq-mcc').first();
    const cardExists = await card.count();
    ok('MiniContentCard appears on Completed (aborted)', cardExists > 0);

    const cardText = (await card.textContent()) ?? '';
    ok(
      'MiniContentCard has visible body text',
      cardText.replace(/\s+/g, '').length > 5,
      `text="${cardText.slice(0, 60)}"`,
    );

    const cardClass = (await card.getAttribute('class')) ?? '';
    ok(
      'MiniContentCard has a category modifier (knowledge/history/quote)',
      /gq-mcc--(knowledge|history|quote)/.test(cardClass),
      `class="${cardClass}"`,
    );
    ok(
      'Aborted: NEVER picks story',
      !/gq-mcc--story/.test(cardClass),
      `class="${cardClass}"`,
    );

    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('gaborquest:v1') || 'null'));
    ok(
      'recent[] gained 1 entry after Completed display',
      Array.isArray(stored?.miniContent?.recent) && stored.miniContent.recent.length === 1,
      `recent=${JSON.stringify(stored?.miniContent?.recent)}`,
    );
    ok(
      'storyChapter stays 0 after abort (no advance)',
      stored?.miniContent?.storyChapter === 0,
      `storyChapter=${stored?.miniContent?.storyChapter}`,
    );
    ok(
      'lastShownAt was written',
      typeof stored?.miniContent?.lastShownAt === 'string' && stored.miniContent.lastShownAt.length > 5,
      `value=${stored?.miniContent?.lastShownAt}`,
    );

    await ctx.close();
  }

  // ── Test 2: 3 prior completed sessions, abort → still no story advance ──
  {
    const day = 24 * 60 * 60 * 1000;
    const nowMs = Date.now();
    const sessions = [0, 1, 2].map((i) => {
      const ended = new Date(nowMs - (i + 1) * day).toISOString();
      return {
        id: `s${i}`,
        startedAt: ended,
        endedAt: ended,
        durationSec: 180,
        completed: true,
        level: 2,
        mode: 'auto',
        stats: { found: 12, incorrectTaps: 1, rounds: 2, accuracy: 0.92, score: 200, maxCombo: 5, fullCleared: false, elapsedSec: 180 },
      };
    });
    const { ctx, page } = await fresh(browser, basePayload({ sessions }));
    await startTrainingThenAbort(page);
    const card = page.locator('section.gq-mcc').first();
    const cardClass = (await card.getAttribute('class')) ?? '';
    ok(
      'aborted+3 sessions: still no story advance',
      !/gq-mcc--story/.test(cardClass),
      `class="${cardClass}"`,
    );
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('gaborquest:v1') || 'null'));
    ok(
      'aborted+3 sessions: storyChapter stays 0',
      stored?.miniContent?.storyChapter === 0,
      `storyChapter=${stored?.miniContent?.storyChapter}`,
    );
    await ctx.close();
  }

  // ── Test 3: Story Ch1 unlock requires non-aborted completion at threshold.
  // We simulate this by using the App's TIME_UP path. We can't fast-forward
  // the timer in this smoke without code changes, so we DON'T verify the
  // success path here — that's manually verifiable via the run.md C section.
  // Instead, confirm the storage default is preserved when no display cycle ran.
  {
    const { ctx, page } = await fresh(browser, basePayload());
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('gaborquest:v1') || 'null'));
    ok(
      'fresh start: miniContent has empty defaults',
      Array.isArray(stored?.miniContent?.recent) &&
        stored.miniContent.recent.length === 0 &&
        stored.miniContent.storyChapter === 0,
      `mc=${JSON.stringify(stored?.miniContent)}`,
    );
    await ctx.close();
  }

  await browser.close();

  console.log('');
  console.log(`${pass} passed, ${fail} failed`);
  if (fail > 0) process.exit(1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
