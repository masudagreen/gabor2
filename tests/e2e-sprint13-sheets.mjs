/**
 * Sprint 13 — Settings 二次画面（DisclaimerSheet / PolicySheet / Onboarding
 * 再表示）の e2e テスト。
 *
 * 起動前提：別シェルで `npm run preview`（http://127.0.0.1:4173）が動いていること。
 * 実行：`node tests/e2e-sprint13-sheets.mjs`
 *
 * カバー範囲：
 *   1. 医療免責 → DisclaimerSheet が開く → 戻る / 閉じるで設定に戻る
 *   2. プライバシーポリシー → PolicySheet が開く → 6 セクション見出し → 閉じる
 *   3. 使い方を見直す → Onboarding 再表示 → Step 4 の右ボタンが「閉じる」
 *      → 押下で settings に戻り、completedAt が上書きされない
 *   4. 通知 Toggle 3 つが disabled-coming（aria-disabled='true'、押下しても
 *      aria-checked が変わらない）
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

page.on('console', (msg) => {
  if (msg.type() === 'error') console.error('[browser:error]', msg.text());
});
page.on('pageerror', (e) => console.error('[browser:pageerror]', e.message));

// Pre-set onboarding.completedAt so we land on Home immediately.
await page.addInitScript(() => {
  const seed = {
    schemaVersion: 3,
    createdAt: '2026-04-25T00:00:00.000Z',
    updatedAt: '2026-04-25T00:00:00.000Z',
    settings: {
      sessionDurationSec: 180,
      haptics: true,
      sound: false,
      colorScheme: 'system',
      lastDistanceShownAt: null,
    },
    difficulties: {
      A: { mode: 'auto', level: 2, lastSessionAccuracy: null, lastChangeAt: null },
      B: { mode: 'auto', level: 2, lastSessionAccuracy: null, lastChangeAt: null },
      C: { mode: 'auto', level: 2, lastSessionAccuracy: null, lastChangeAt: null },
    },
    sessions: [],
    adTimer: { accumulatedSec: 0, showAdOnNextLaunch: false, lastResetAt: null },
    bestScores: { A: {}, B: {}, C: {} },
    modes: { currentMode: 'A', durationsSec: { A: 180, B: 180, C: 180 }, firstSeenAt: null },
    streak: { current: 0, longest: 0, lastTrainedDate: null, lastMilestoneSeenAt: null },
    onboarding: { completedAt: '2026-04-20T00:00:00.000Z', lastShownAt: '2026-04-20T00:00:00.000Z' },
    badges: { unlocked: {}, lastSeenAt: null },
    miniContent: { recent: [], storyChapter: 0, lastShownAt: null },
    _reserved: {},
  };
  window.localStorage.setItem('gaborquest:v1', JSON.stringify(seed));
});

await page.goto(BASE);
await page.waitForLoadState('networkidle');

// Sanity: home should render directly.
await page.getByRole('heading', { name: 'GaborQuest' }).waitFor({ timeout: 4000 });
await page.getByRole('button', { name: /^設定$/ }).click();
await page.getByRole('heading', { level: 1, name: '設定' }).waitFor({ timeout: 4000 });

await it('医療免責 sheet opens and closes', async () => {
  await page.getByRole('button', { name: '医療免責を表示する' }).click();
  await page.getByText('本アプリは医療機器ではありません').waitFor({ timeout: 2000 });
  // Click the bottom 閉じる Button.
  await page.getByRole('button', { name: '閉じる', exact: true }).click();
  // Back on settings.
  await page.getByRole('heading', { level: 1, name: '設定' }).waitFor({ timeout: 2000 });
});

await it('プライバシーポリシー sheet opens with all 6 sections', async () => {
  await page.getByRole('button', { name: 'プライバシーポリシーを表示する' }).click();
  await page.getByRole('heading', { level: 2, name: 'プライバシーポリシー' }).waitFor({ timeout: 2000 });
  for (const h of [
    '1. 収集する情報',
    '2. 端末ローカルに保存される情報',
    '3. 広告について',
    '4. 通信について',
    '5. 医療免責',
    '6. お問い合わせ',
  ]) {
    await page.getByRole('heading', { level: 3, name: h }).waitFor({ timeout: 1000 });
  }
  await page.getByRole('button', { name: '閉じる', exact: true }).click();
  await page.getByRole('heading', { level: 1, name: '設定' }).waitFor({ timeout: 2000 });
});

await it('通知 Toggle 3 つは active 化されている（Sprint 14）', async () => {
  // Sprint 14 で disabled-coming → active に切り替わった。aria-disabled は
  // つかない（permission state により Toggle 自身が click 不可になる場合は
  // ある）。ここでは「準備中」タグが消えていることを正として判定する。
  const morn = page.getByRole('switch', { name: /朝のリマインダー/ });
  await morn.waitFor({ timeout: 2000 });
  // Sprint 13 だった aria-disabled='true' は付かない（active 化）。
  if ((await morn.getAttribute('aria-disabled')) === 'true') {
    throw new Error('Sprint 14 で active 化された Toggle に aria-disabled が残っている');
  }
  // 「準備中」サブピルが Section A に残っていないこと（Sprint 13 の disabled-coming 文言）。
  const preparing = await page
    .locator('section:has(h2:has-text("通知")) >> text=準備中')
    .count();
  if (preparing > 0) {
    throw new Error('Section A にまだ「準備中」が残っている（Sprint 14 で削除のはず）');
  }
});

await it('使い方を見直す → Onboarding が再表示される（最終ボタン「閉じる」）', async () => {
  await page.getByRole('button', { name: '使い方ガイドを再表示する' }).click();
  // The Onboarding Step 1 has a「スキップ」button.
  await page.getByRole('button', { name: /使い方ガイドをスキップ/ }).waitFor({ timeout: 4000 });
  // Click 次へ x3 to reach Step 4.
  for (let i = 0; i < 3; i++) {
    await page.getByRole('button', { name: '次のステップへ進む' }).click();
    await page.waitForTimeout(120);
  }
  // Now the right button should be "閉じる" (label override for from=settings).
  const close = page.getByRole('button', { name: '閉じる、設定画面に戻る' });
  await close.waitFor({ timeout: 2000 });
  // Capture pre-click completedAt.
  const before = await page.evaluate(() => {
    const raw = window.localStorage.getItem('gaborquest:v1');
    return raw ? JSON.parse(raw).onboarding.completedAt : null;
  });
  await close.click();
  // Back on settings.
  await page.getByRole('heading', { level: 1, name: '設定' }).waitFor({ timeout: 4000 });
  const after = await page.evaluate(() => {
    const raw = window.localStorage.getItem('gaborquest:v1');
    return raw ? JSON.parse(raw).onboarding.completedAt : null;
  });
  if (before !== after) {
    throw new Error(`completedAt should NOT change (was=${before}, now=${after})`);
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
