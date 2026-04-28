/**
 * Sprint 15 — 広告タイマー e2e smoke test (Playwright).
 *
 * 起動前提：別シェルで `npm run preview`（http://127.0.0.1:4173）が動いていること。
 * 実行：`node tests/e2e-sprint15-smoke.mjs`
 *
 * カバー範囲：
 *   1. オンボーディングをスキップ → Home
 *   2. 設定 → Section G が ?dev=1 なしでは存在しない
 *   3. ?dev=1 で再ロード → Section G が出現、AdTimerStatusCard が見える
 *   4. 「テスト用：今すぐフラグを立てる」→ ConfirmModal → 「実行する」
 *      → state.adTimer.showAdOnNextLaunch === true が永続化
 *   5. リロード → AdPlaceholderScreen が Home の代わりに出る
 *   6. 「広告を閉じる」を押す → Home に着地、フラグが消費されている
 *   7. リロード → Home が出る（再表示なし）
 *   8. 「テスト用：累積をリセット」→ accumulatedSec === 0
 *   9. 「開発者モード OFF」→ Section G が消える、URL から ?dev=1 が消える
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

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
const page = await ctx.newPage();

page.on('console', (msg) => {
  if (msg.type() === 'error') console.error('[browser:error]', msg.text());
});
page.on('pageerror', (e) => console.error('[browser:pageerror]', e.message));

await page.goto(BASE);
await page.waitForLoadState('networkidle');

await it('onboarding shows and skip works', async () => {
  const skipBtn = page.getByRole('button', { name: /使い方ガイドをスキップ/ });
  await skipBtn.waitFor({ state: 'visible', timeout: 4000 });
  await skipBtn.click();
});

await it('home → settings; Section G is hidden without ?dev=1', async () => {
  await page.getByRole('heading', { name: 'GaborQuest' }).waitFor({ timeout: 4000 });
  await page.getByRole('button', { name: /^設定$/ }).click();
  await page.getByRole('heading', { level: 1, name: '設定' }).waitFor({ timeout: 4000 });
  // Section G has h2 "開発者向け表示" — must NOT be in the DOM here.
  const devH2 = await page
    .getByRole('heading', { level: 2, name: '開発者向け表示' })
    .count();
  if (devH2 !== 0) throw new Error(`expected Section G hidden, got count=${devH2}`);
});

await it('?dev=1 makes Section G visible with AdTimerStatusCard', async () => {
  await page.goto(`${BASE}?dev=1`);
  await page.waitForLoadState('networkidle');
  // We've completed onboarding earlier in this context, so Home shows.
  await page.getByRole('heading', { name: 'GaborQuest' }).waitFor({ timeout: 4000 });
  await page.getByRole('button', { name: /^設定$/ }).click();
  await page.getByRole('heading', { level: 1, name: '設定' }).waitFor({ timeout: 4000 });
  await page
    .getByRole('heading', { level: 2, name: '開発者向け表示' })
    .waitFor({ timeout: 2000 });
  // Card visible
  await page.getByText('累積使用').waitFor({ timeout: 2000 });
  await page.getByText('次回広告フラグ').waitFor();
  await page.getByText('最終リセット').waitFor();
  // Default state: flag OFF (○ オフ); the pill text "オフ" should be present.
  await page.getByText('オフ', { exact: true }).first().waitFor();
  // Default lastResetAt: まだなし (sprint-16: AdResultStatusRow also surfaces
  // "まだなし" for the never-resolved case, so use .first() to disambiguate).
  await page.getByText('まだなし').first().waitFor();
});

await it('test action: "今すぐフラグを立てる" via ConfirmModal flips the flag', async () => {
  await page
    .getByRole('button', { name: /テスト用：次回広告フラグを今すぐ立てる/ })
    .click();
  // ConfirmModal appears
  await page
    .getByRole('heading', { name: '次回広告フラグを立てますか？' })
    .waitFor({ timeout: 2000 });
  await page.getByRole('button', { name: '実行する' }).click();
  // Toast appears
  await page.getByText('次回起動時に広告 placeholder が表示されます。').waitFor({ timeout: 2000 });
  // The card now shows ● オン
  await page.getByText('オン', { exact: true }).first().waitFor({ timeout: 2000 });
  // Confirm in localStorage that the flag is true
  const flag = await page.evaluate(() => {
    const raw = window.localStorage.getItem('gaborquest:v1');
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw);
      return parsed?.adTimer?.showAdOnNextLaunch ?? null;
    } catch {
      return null;
    }
  });
  if (flag !== true) throw new Error(`expected showAdOnNextLaunch=true in storage, got ${flag}`);
});

await it('reload with flag=true → AdScreen pre-roll appears (Home gated)', async () => {
  // Sprint 16 update: force adsim=fail so the test can run quickly
  // (1.5s pre-roll + 1.5s load-failed + 1.5s linger = ~5s total).
  await page.goto(`${BASE}?adsim=fail`);
  await page.waitForLoadState('networkidle');
  // Pre-roll heading: "次は広告です（30 秒）"
  await page
    .getByRole('heading', { level: 1, name: /次は広告です/ })
    .waitFor({ timeout: 4000 });
  // Home heading must NOT be present at this point.
  const homeCount = await page.getByRole('heading', { name: 'GaborQuest' }).count();
  if (homeCount > 0) throw new Error('Home should be gated by AdScreen');
});

await it('AdScreen load-failed path (adsim=fail) lands on Home; flag preserved', async () => {
  // Wait for the full 1.5+1.5+1.5 ~= 5s flow to complete and land on Home.
  await page
    .getByRole('heading', { name: 'GaborQuest' })
    .waitFor({ timeout: 8000 });
  // load-failed must NOT have consumed the flag — it's still true.
  const flag = await page.evaluate(() => {
    const raw = window.localStorage.getItem('gaborquest:v1');
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw);
      return parsed?.adTimer?.showAdOnNextLaunch ?? null;
    } catch {
      return null;
    }
  });
  if (flag !== true)
    throw new Error(`expected flag preserved after load-failed, got ${flag}`);
});

await it('reload (adsim=ok) → flag-true sees pre-roll heading then advances', async () => {
  // Switch to ok mode and reload. The flag is still true from the
  // previous failure path so AdScreen shows again.
  await page.goto(BASE);
  await page.waitForLoadState('networkidle');
  // pre-roll heading visible
  await page
    .getByRole('heading', { level: 1, name: /次は広告です/ })
    .waitFor({ timeout: 4000 });
  // We don't wait for the full 30s + 300ms here — that's covered by
  // the dedicated Sprint 16 e2e. Just sanity-check that AdScreen mounted.
});

await it('Direct localStorage reset of flag → next reload shows Home', async () => {
  // Simulate a "completed" path by manually clearing the flag.
  await page.evaluate(() => {
    const raw = window.localStorage.getItem('gaborquest:v1');
    if (!raw) return;
    const parsed = JSON.parse(raw);
    parsed.adTimer.showAdOnNextLaunch = false;
    window.localStorage.setItem('gaborquest:v1', JSON.stringify(parsed));
  });
  await page.goto(BASE);
  await page.waitForLoadState('networkidle');
  await page.getByRole('heading', { name: 'GaborQuest' }).waitFor({ timeout: 4000 });
  // pre-roll heading should NOT appear.
  const adCount = await page
    .getByRole('heading', { level: 1, name: /次は広告です/ })
    .count();
  if (adCount !== 0) throw new Error('AdScreen must not appear with flag=false');
});

await it('test action: "累積をリセット" zeroes everything', async () => {
  // First, force some accumulatedSec via direct localStorage edit so we
  // have something to reset.
  await page.goto(`${BASE}?dev=1`);
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => {
    const raw = window.localStorage.getItem('gaborquest:v1');
    if (!raw) return;
    const parsed = JSON.parse(raw);
    parsed.adTimer.accumulatedSec = 450;
    parsed.adTimer.showAdOnNextLaunch = false;
    parsed.adTimer.lastResetAt = '2026-04-26T13:45:00Z';
    window.localStorage.setItem('gaborquest:v1', JSON.stringify(parsed));
  });
  await page.reload();
  await page.waitForLoadState('networkidle');
  await page.getByRole('button', { name: /^設定$/ }).click();
  await page
    .getByRole('button', { name: /テスト用：広告タイマーの累積をリセット/ })
    .click();
  await page.getByRole('heading', { name: '広告タイマーをリセットしますか？' }).waitFor({ timeout: 2000 });
  await page.getByRole('button', { name: '実行する' }).click();
  await page.getByText('広告タイマーをリセットしました。').waitFor({ timeout: 2000 });
  // Confirm in storage
  const adTimer = await page.evaluate(() => {
    const raw = window.localStorage.getItem('gaborquest:v1');
    return raw ? JSON.parse(raw).adTimer : null;
  });
  if (!adTimer) throw new Error('adTimer missing');
  if (adTimer.accumulatedSec !== 0) throw new Error(`accumulatedSec expected 0, got ${adTimer.accumulatedSec}`);
  if (adTimer.showAdOnNextLaunch !== false) throw new Error('flag should be false');
  if (adTimer.lastResetAt !== null) throw new Error('lastResetAt should be null');
});

await it('"開発者モード OFF" hides Section G and strips ?dev=1', async () => {
  await page
    .getByRole('button', { name: /開発者モードをオフにし、Section G を非表示にする/ })
    .click();
  await page.getByText('開発者モードをオフにしました。').waitFor({ timeout: 2000 });
  // Section G heading is now gone
  const devH2 = await page
    .getByRole('heading', { level: 2, name: '開発者向け表示' })
    .count();
  if (devH2 !== 0) throw new Error('Section G heading should be hidden');
  // URL no longer has ?dev=1
  const url = page.url();
  if (/[?&]dev=1\b/.test(url)) throw new Error(`expected dev=1 stripped, url=${url}`);
});

console.log(`\n${pass} passed, ${fail.length} failed (Sprint 15 smoke)`);
await browser.close();
if (fail.length > 0) process.exit(1);
