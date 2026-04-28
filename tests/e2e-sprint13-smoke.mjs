/**
 * Sprint 13 — SettingsScreen e2e smoke test (Playwright).
 *
 * 起動前提：別シェルで `npm run preview`（http://127.0.0.1:4173）が動いていること。
 * 実行：`node tests/e2e-sprint13-smoke.mjs`
 *
 * カバー範囲：
 *   1. 初回起動はオンボーディング → スキップ → Home
 *   2. Home の HomeNavTile「設定」が active で押下可能
 *   3. SettingsScreen が表示され、6 つの Section ヘッダー（通知 / トレーニング
 *      / フィードバック / 外観 / 使い方・情報 / データ）がすべて存在
 *   4. 効果音 Toggle を ON にして localStorage に永続化されることを確認
 *   5. カラーテーマ「ダーク」を選ぶと <html data-theme="dark"> が即時反映
 *   6. データリセット → 確認モーダルが表示され、初期フォーカスが「キャンセル」
 *      → リセット実行で localStorage の主要キーが消えて Home に戻る
 *   7. Toast「すべての記録をリセットしました。」が出る
 *
 * 通知 Toggle の disabled-coming（Section A）と
 * オンボーディング再表示（from=settings）はモーダル / 画面遷移を含むため、
 * 視覚回帰には Evaluator のスナップショットに任せる。
 */

import { chromium } from 'playwright';

const BASE = process.env.BASE ?? 'http://127.0.0.1:4173';

let pass = 0;
const fail = [];

function it(name, fn) {
  return (async () => {
    try {
      await fn();
      pass++;
      console.log(`  PASS  ${name}`);
    } catch (e) {
      fail.push({ name, err: e });
      console.error(`  FAIL  ${name}\n    ${e?.stack ?? e}`);
    }
  })();
}

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
const page = await ctx.newPage();

// Surface console errors for visibility.
page.on('console', (msg) => {
  if (msg.type() === 'error') console.error('[browser:error]', msg.text());
});
page.on('pageerror', (e) => console.error('[browser:pageerror]', e.message));

// 1) Initial mount → Onboarding visible.
await page.goto(BASE);
await page.waitForLoadState('networkidle');

await it('onboarding shows on first launch', async () => {
  // Skip the onboarding (Step 1 has a スキップ button).
  const skipBtn = page.getByRole('button', { name: /使い方ガイドをスキップ/ });
  await skipBtn.waitFor({ state: 'visible', timeout: 4000 });
  await skipBtn.click();
});

await it('home renders with active 設定 nav tile', async () => {
  // Home logo + 設定 nav tile (now active = aria-disabled missing).
  await page.getByRole('heading', { name: 'GaborQuest' }).waitFor({ timeout: 4000 });
  const settingsTile = page.getByRole('button', { name: /^設定$/ });
  await settingsTile.waitFor({ state: 'visible' });
  // It should NOT have aria-disabled='true'.
  const ad = await settingsTile.getAttribute('aria-disabled');
  if (ad === 'true') throw new Error('settings tile is still aria-disabled (Sprint 13 should activate it)');
  await settingsTile.click();
});

await it('SettingsScreen shows all 6 sections', async () => {
  await page.getByRole('heading', { level: 1, name: '設定' }).waitFor({ timeout: 4000 });
  for (const heading of ['通知', 'トレーニング', 'フィードバック', '外観', '使い方・情報', 'データ']) {
    const h = page.getByRole('heading', { level: 2, name: heading });
    await h.waitFor({ timeout: 2000 });
  }
});

await it('効果音 Toggle persists to localStorage', async () => {
  // Initially OFF; click → ON.
  const soundToggle = page.getByRole('switch', { name: '効果音' });
  await soundToggle.waitFor({ timeout: 2000 });
  if ((await soundToggle.getAttribute('aria-checked')) !== 'false') {
    throw new Error('expected sound to start OFF (default false)');
  }
  await soundToggle.click();
  if ((await soundToggle.getAttribute('aria-checked')) !== 'true') {
    throw new Error('aria-checked did not flip to true');
  }
  // Wait briefly for save() to flush.
  await page.waitForTimeout(200);
  const persisted = await page.evaluate(() => {
    const raw = window.localStorage.getItem('gaborquest:v1');
    return raw ? JSON.parse(raw) : null;
  });
  if (persisted?.settings?.sound !== true) {
    throw new Error(`expected sound=true in localStorage, got ${JSON.stringify(persisted?.settings)}`);
  }
});

await it('カラーテーマ ダーク is applied immediately via data-theme', async () => {
  // Find the SegmentedControl radio for "ダーク".
  const darkBtn = page.getByRole('radio', { name: /カラーテーマ：ダーク/ });
  await darkBtn.waitFor({ timeout: 2000 });
  await darkBtn.click();
  await page.waitForTimeout(100);
  const theme = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
  if (theme !== 'dark') {
    throw new Error(`expected data-theme="dark", got "${theme}"`);
  }
  // Switch back to system to clean up for subsequent tests.
  const sysBtn = page.getByRole('radio', { name: /カラーテーマ：システム/ });
  await sysBtn.click();
  await page.waitForTimeout(100);
  const after = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
  if (after !== null) {
    throw new Error(`expected data-theme attribute removed for system, got "${after}"`);
  }
});

await it('セッション時間 5分 を選ぶと modes.durationsSec.A が 300 に', async () => {
  const fiveMin = page.getByRole('radio', { name: '5分' });
  await fiveMin.waitFor({ timeout: 2000 });
  await fiveMin.click();
  await page.waitForTimeout(150);
  const persisted = await page.evaluate(() => {
    const raw = window.localStorage.getItem('gaborquest:v1');
    return raw ? JSON.parse(raw) : null;
  });
  const v = persisted?.modes?.durationsSec?.A;
  if (v !== 300) {
    throw new Error(`expected modes.durationsSec.A=300, got ${v}`);
  }
});

await it('Reset confirm modal shows and Cancel keeps data intact', async () => {
  const resetBtn = page.getByRole('button', { name: 'すべての記録をリセットする' });
  await resetBtn.waitFor({ timeout: 2000 });
  await resetBtn.click();
  // Modal title appears with the danger heading.
  await page.getByRole('heading', { name: 'すべての記録をリセットしますか？' }).waitFor({ timeout: 2000 });
  // Initial focus should be on the Cancel button.
  const focused = await page.evaluate(() => document.activeElement?.textContent ?? '');
  if (!focused.includes('キャンセル')) {
    throw new Error(`initial focus should be Cancel, got "${focused}"`);
  }
  // Cancel and confirm settings remain.
  await page.getByRole('button', { name: 'キャンセル' }).click();
  await page.waitForTimeout(150);
  const stillThere = await page.evaluate(() => {
    const raw = window.localStorage.getItem('gaborquest:v1');
    return raw ? JSON.parse(raw) : null;
  });
  if (stillThere?.settings?.sound !== true) {
    throw new Error('Cancel should not clear data');
  }
});

await it('Reset → confirm clears storage and lands on Home with toast', async () => {
  const resetBtn = page.getByRole('button', { name: 'すべての記録をリセットする' });
  await resetBtn.click();
  await page.getByRole('heading', { name: 'すべての記録をリセットしますか？' }).waitFor({ timeout: 2000 });
  await page.getByRole('button', { name: /すべての記録をリセットして/ }).click();
  // Wait for Home to render.
  await page.getByRole('heading', { name: 'GaborQuest' }).waitFor({ timeout: 4000 });
  // Toast should be visible.
  const toast = page.getByText('すべての記録をリセットしました。');
  await toast.waitFor({ timeout: 2000 });
  // localStorage should now be the fresh defaults — sound back to false,
  // colorScheme system, durationsSec.A 180.
  const reset = await page.evaluate(() => {
    const raw = window.localStorage.getItem('gaborquest:v1');
    return raw ? JSON.parse(raw) : null;
  });
  if (reset?.settings?.sound !== false) {
    throw new Error('expected sound to reset to false');
  }
  if (reset?.modes?.durationsSec?.A !== 180) {
    throw new Error(`expected durationsSec.A=180 after reset, got ${reset?.modes?.durationsSec?.A}`);
  }
  if (reset?.onboarding?.completedAt !== null) {
    throw new Error('expected onboarding.completedAt=null after reset');
  }
});

console.log('---');
if (fail.length === 0) {
  console.log(`All ${pass} tests passed.`);
  await browser.close();
  process.exit(0);
} else {
  console.error(`${fail.length} of ${pass + fail.length} tests failed.`);
  await browser.close();
  process.exit(1);
}
