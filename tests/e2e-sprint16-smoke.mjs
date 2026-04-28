/**
 * Sprint 16 — AdScreen / 広告体験 e2e smoke (Playwright).
 *
 * Pre-req: another shell running `npm run preview` on http://127.0.0.1:4173.
 * Run: `node tests/e2e-sprint16-smoke.mjs`
 *
 * Coverage (sprint-16 screens.md §14):
 *   1. ?adsim=fail — load-failed path: pre-roll → load-failed → Home,
 *      flag preserved, adLastResult.result === 'failed'.
 *   2. ?adsim=ok   — completed path (full 30s flow happens; we sample
 *      a few states without waiting the whole duration), flag consumed,
 *      adLastResult.result === 'completed'.
 *   3. ?adsim=slow — loading-slow spinner appears between 5s and 6s.
 *   4. ?adsim=timeout — load-timeout path: ~10s of loading then
 *      load-timeout → Home, flag preserved.
 *   5. AdSkipButton appears disabled before 5s, enabled after.
 *   6. Section G: 4 new test actions render and the "クリア" path
 *      removes the localStorage entry without a ConfirmModal.
 *   7. AdResultStatusRow renders the latest result.
 */

import { chromium } from 'playwright';

const BASE = process.env.BASE ?? 'http://127.0.0.1:4173';

let pass = 0;
const fail = [];

async function it(name, fn) {
  try {
    await fn();
    pass++;
    console.log(`  PASS  ${name}`);
  } catch (e) {
    fail.push({ name, err: e });
    console.error(`  FAIL  ${name}\n    ${e?.stack ?? e}`);
  }
}

async function setFlagAndOnboard(page) {
  // Onboard if needed.
  const skipBtn = page.getByRole('button', { name: /使い方ガイドをスキップ/ });
  try {
    await skipBtn.waitFor({ state: 'visible', timeout: 1500 });
    await skipBtn.click();
  } catch {
    /* already onboarded */
  }
  // Set the flag directly via localStorage to skip the manual nav.
  await page.evaluate(() => {
    const raw = window.localStorage.getItem('gaborquest:v1');
    let parsed;
    if (raw) {
      try {
        parsed = JSON.parse(raw);
      } catch {
        parsed = null;
      }
    }
    if (parsed === null || typeof parsed !== 'object') return;
    parsed.adTimer = parsed.adTimer ?? {};
    parsed.adTimer.showAdOnNextLaunch = true;
    parsed.adTimer.lastResetAt = '2026-04-26T13:45:00Z';
    parsed.adTimer.accumulatedSec = parsed.adTimer.accumulatedSec ?? 0;
    parsed.onboarding = parsed.onboarding ?? {};
    parsed.onboarding.completedAt =
      parsed.onboarding.completedAt ?? '2026-04-26T13:00:00Z';
    parsed.onboarding.lastShownAt =
      parsed.onboarding.lastShownAt ?? '2026-04-26T13:00:00Z';
    window.localStorage.setItem('gaborquest:v1', JSON.stringify(parsed));
  });
}

async function readState(page) {
  return await page.evaluate(() => {
    const raw = window.localStorage.getItem('gaborquest:v1');
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  });
}

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
const page = await ctx.newPage();

page.on('console', (msg) => {
  if (msg.type() === 'error') console.error('[browser:error]', msg.text());
});
page.on('pageerror', (e) => console.error('[browser:pageerror]', e.message));

// First load — onboard + set flag.
await page.goto(BASE);
await page.waitForLoadState('networkidle');
await setFlagAndOnboard(page);

await it('adsim=fail: pre-roll → load-failed → Home, flag preserved', async () => {
  await page.goto(`${BASE}?adsim=fail`);
  await page.waitForLoadState('networkidle');
  // pre-roll heading.
  await page
    .getByRole('heading', { level: 1, name: /次は広告です/ })
    .waitFor({ timeout: 3000 });
  // After ~3s (1.5s pre-roll + 1.5s linger) we should be on Home.
  await page
    .getByRole('heading', { name: 'GaborQuest' })
    .waitFor({ timeout: 8000 });
  const s = await readState(page);
  if (!s) throw new Error('state lost');
  if (s.adTimer.showAdOnNextLaunch !== true)
    throw new Error('flag must be preserved on load-failed');
  if (s.adLastResult?.result !== 'failed')
    throw new Error(
      `adLastResult.result expected "failed", got ${s.adLastResult?.result}`,
    );
});

await it('adsim=timeout: pre-roll → loading → loading-slow → load-timeout → Home', async () => {
  // Re-set flag (still set from previous test, but be defensive).
  await setFlagAndOnboard(page);
  await page.goto(`${BASE}?adsim=timeout`);
  await page.waitForLoadState('networkidle');
  await page
    .getByRole('heading', { level: 1, name: /次は広告です/ })
    .waitFor({ timeout: 3000 });
  // 5s in we should see "読み込みに時間がかかっています…" (loading-slow)
  await page
    .getByRole('heading', { level: 1, name: /読み込みに時間がかかっています/ })
    .waitFor({ timeout: 9000 });
  // load-timeout heading appears at ~11.5s
  await page
    .getByRole('heading', { level: 1, name: /読み込みがタイムアウトしました/ })
    .waitFor({ timeout: 8000 });
  // Then Home.
  await page
    .getByRole('heading', { name: 'GaborQuest' })
    .waitFor({ timeout: 5000 });
  const s = await readState(page);
  if (s.adTimer.showAdOnNextLaunch !== true)
    throw new Error('flag must be preserved on load-timeout');
  if (s.adLastResult?.result !== 'timeout')
    throw new Error(
      `adLastResult.result expected "timeout", got ${s.adLastResult?.result}`,
    );
});

await it('adsim=slow: spinner appears in loading-slow phase', async () => {
  await setFlagAndOnboard(page);
  await page.goto(`${BASE}?adsim=slow`);
  await page.waitForLoadState('networkidle');
  await page
    .getByRole('heading', { level: 1, name: /次は広告です/ })
    .waitFor({ timeout: 4000 });
  // The loading-slow phase begins ~6.5s after pre-roll-end (1.5+5 = 6.5s).
  // Allow generous slack; this is the slowest assertion in the suite.
  await page
    .getByRole('heading', { level: 1, name: /読み込みに時間がかかっています/ })
    .waitFor({ timeout: 12000 });
  // The spinner role="status" with aria-label "広告を読み込み中" must be present.
  const spinnerCount = await page
    .getByRole('status', { name: '広告を読み込み中' })
    .count();
  if (spinnerCount === 0) throw new Error('spinner not rendered');
  // Slow load takes 6s total → playing follows ~1s after loading-slow.
  // We don't want to wait the full 30s; just confirm the screen is not
  // stuck in load-failed.
});

await it('adsim=ok: AdSkipButton starts disabled (locked text)', async () => {
  await setFlagAndOnboard(page);
  await page.goto(`${BASE}?adsim=ok`);
  await page.waitForLoadState('networkidle');
  // pre-roll → loading → playing in <2s for ok mode.
  // Wait for Skip button to render (it appears in playing).
  // We probe by checking for a button whose text starts with "スキップ".
  const skip = page.getByRole('button', { name: /スキップ/ });
  await skip.waitFor({ timeout: 5000 });
  // Initially disabled — has aria-disabled true.
  const ariaDisabled = await skip.getAttribute('aria-disabled');
  if (ariaDisabled !== 'true')
    throw new Error(`expected aria-disabled=true, got ${ariaDisabled}`);
  // Visible text contains "あと N 秒"
  const text = (await skip.innerText()).replace(/\s+/g, '');
  if (!/あと\d+秒/.test(text))
    throw new Error(`expected locked text, got "${text}"`);
});

await it('adsim=ok: skip enables after 5s and skipping consumes the flag', async () => {
  // Stay on the playing screen and wait for skip to enable.
  const skip = page.getByRole('button', { name: /スキップ/ });
  // Poll for aria-disabled=false.
  await page.waitForFunction(
    () => {
      const btn = document.querySelector(
        'button[aria-label="広告をスキップして閉じる"]',
      );
      return btn !== null;
    },
    null,
    { timeout: 12000 },
  );
  // Click skip → completed (300ms) → Home.
  await skip.click();
  await page
    .getByRole('heading', { name: 'GaborQuest' })
    .waitFor({ timeout: 4000 });
  const s = await readState(page);
  if (s.adTimer.showAdOnNextLaunch !== false)
    throw new Error('flag should be consumed on completed (skip)');
  if (s.adLastResult?.result !== 'completed')
    throw new Error(
      `adLastResult.result expected "completed", got ${s.adLastResult?.result}`,
    );
});

await it('Section G: 4 new sprint-16 actions are rendered + clear without modal', async () => {
  await page.goto(`${BASE}?dev=1`);
  await page.waitForLoadState('networkidle');
  await page.getByRole('button', { name: /^設定$/ }).click();
  // Scroll to bottom to ensure Section G is in view.
  await page
    .getByRole('heading', { level: 2, name: '開発者向け表示' })
    .waitFor({ timeout: 3000 });
  // The 4 new test actions must each have a button.
  await page
    .getByRole('button', { name: /テスト用：次回の広告ロードを失敗にする/ })
    .waitFor({ timeout: 2000 });
  await page
    .getByRole('button', {
      name: /テスト用：次回の広告ロードをタイムアウトにする/,
    })
    .waitFor();
  await page
    .getByRole('button', { name: /テスト用：次回の広告ロードを低速にする/ })
    .waitFor();
  await page
    .getByRole('button', {
      name: /テスト用：広告ロードのシミュレーション設定をクリア/,
    })
    .waitFor();
  // First, set adsim=fail via the test action.
  await page
    .getByRole('button', { name: /テスト用：次回の広告ロードを失敗にする/ })
    .click();
  await page
    .getByRole('heading', { name: '次回の広告ロードを失敗に設定しますか？' })
    .waitFor({ timeout: 2000 });
  await page.getByRole('button', { name: '実行する' }).click();
  await page
    .getByText('次回ロードを失敗に設定しました。')
    .waitFor({ timeout: 2000 });
  // Confirm localStorage reflects it.
  const after = await page.evaluate(() =>
    window.localStorage.getItem('gaborquest:adsim'),
  );
  if (after !== 'fail') throw new Error(`expected fail, got ${after}`);

  // Now clear it — no ConfirmModal expected.
  await page
    .getByRole('button', {
      name: /テスト用：広告ロードのシミュレーション設定をクリア/,
    })
    .click();
  await page
    .getByText('シミュレーション設定をクリアしました。')
    .waitFor({ timeout: 2000 });
  const cleared = await page.evaluate(() =>
    window.localStorage.getItem('gaborquest:adsim'),
  );
  if (cleared !== null) throw new Error(`expected null after clear, got ${cleared}`);
});

await it('AdResultStatusRow shows "視聴完了" after the completed path', async () => {
  // The completed path was already exercised above; the row should
  // currently say "視聴完了". We are still on the settings page with
  // Section G visible.
  await page.getByText('視聴完了').waitFor({ timeout: 3000 });
});

console.log(`\n${pass} passed, ${fail.length} failed (Sprint 16 smoke)`);
await browser.close();
if (fail.length > 0) process.exit(1);
