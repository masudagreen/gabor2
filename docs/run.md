# GaborQuest ローカル起動方法

> 対象スプリント：Sprint 1〜13（コアトレーニング〜設定画面）+ Sprint 14（推奨セッションリマインダー / 機能 10）+ Sprint 15（広告タイマー / 機能 13）+ **Sprint 16（広告画面 / 体験・機能 14・最終）**

---

## ⚠ Sprint 9 で **localStorage スキーマが破壊的変更**（v1 → v2）

Sprint 9 で `schemaVersion` を **1 → 2** に上げ、ルート直下の `bestScore`（単数）を **`bestScores`（複数・難易度別 × 3 指標）** に置き換えました。

- **既存ユーザー**：起動時に `migrate v1→v2` が自動実行されます。Sprint 4 で記録した単一ベストスコアは「記録時の難易度」（`bestScore.level`）の `bestScores[level].score` に転記されます。`maxCombo` / `fastestClear` は v1 時代に保存されていなかったので **すべて null 初期化**（過去セッションには遡らない）。
- **失敗時**：旧データが壊れている場合 `loadError: 'corrupt'` で StorageErrorBanner が表示され、defaults で起動。
- **手動でスキーマを覗く / 戻す**：DevTools コンソールで以下：
  ```js
  // 現在の保存内容
  JSON.parse(localStorage.getItem('gaborquest:v1'));

  // v1 状態を seed して migrate を発火させる（テスト用）
  localStorage.setItem('gaborquest:v1', JSON.stringify({
    schemaVersion: 1,
    createdAt: '2026-04-20T10:00:00.000Z',
    updatedAt: '2026-04-25T15:00:00.000Z',
    settings: { sessionDurationSec: 180, haptics: true, sound: false, colorScheme: 'system', lastDistanceShownAt: null },
    difficulty: { mode: 'auto', level: 3, lastSessionAccuracy: 0.8, lastChangeAt: null },
    sessions: [],
    adTimer: { accumulatedSec: 0, showAdOnNextLaunch: false, lastResetAt: null },
    bestScore: { value: 248, achievedAt: '2026-04-25T10:23:14Z', level: 3 },
    streak: { current: 1, longest: 1, lastTrainedDate: '2026-04-25', lastMilestoneSeenAt: null },
    onboarding: { completedAt: '2026-04-20T09:55:00Z', lastShownAt: '2026-04-20T09:55:00Z' },
    _reserved: {},
  }));
  location.reload();
  // → reload 後に schemaVersion: 2 になり、bestScores[3].score.value === 248 が確認できる
  ```
- v2 のデータを Sprint 4〜8 のコードに戻すと bestScore が undefined になりクラッシュします（前向き互換のみ）。

---

## 必要な環境

- Node.js **22.9.0**（リポジトリ直下の `.tool-versions` で固定。`asdf` を使っていれば自動切替）
- npm 10.x（Node 22.9 同梱）
- モダンブラウザ（Chrome / Safari / Edge）。`viewport <= 480px` のスマホ縦画面が最適化対象だが、デスクトップでも幅が制限されたフレームで動作する。

---

## 初回セットアップ

```bash
cd <repo>
npm install
```

---

## 開発サーバ起動

```bash
npm run dev
```

- 既定で `http://127.0.0.1:5173/` に SPA が立ち上がる。
- `Ctrl+C` で終了。

### ブラウザで確認するフロー（Sprint 7 まで）

0. **初回起動時のみ**：`http://127.0.0.1:5173/` を開くと、ホームの前に**オンボーディング**（4 ステップ）が表示される。
   - Step 1：ガボール図形とは（中性グレーパネル `#808080` に 45° 縞模様の Gabor を 1 つ静止描画）
   - Step 2：1日 3〜10分・週 3〜5回・最低 2〜4週間
   - Step 3：画面との距離 30〜40cm + 顔と画面の側面イラスト + 「メガネ・コンタクトはいつも通り着けたまま」
   - Step 4：医療免責 — DisclaimerCard に「**本アプリは医療機器ではありません**」（仕様書必須文言、`<strong>` で強調）+ 本文「視力の改善を保証するものではなく、眼科受診の代わりにはなりません。…」
   - 操作：「次へ →」「← 戻る」のボタン、Step 1 のみ「スキップ」、Step 4 のみ Primary CTA「はじめる」
   - キーボード：`→` / `Enter`（次へ）、`←`（戻る）、`Esc`（スキップ＝完了扱い）
   - 完了 / スキップ / Esc いずれも `localStorage.gaborquest:v1.onboarding.completedAt` に ISO 文字列を保存し、以後は表示されない（リロードしてもホーム直行）。
   - 再表示したい場合：DevTools コンソールで以下のいずれか：
     ```js
     // A. オンボーディングだけリセット
     const d = JSON.parse(localStorage.getItem('gaborquest:v1'));
     d.onboarding = { completedAt: null, lastShownAt: null };
     localStorage.setItem('gaborquest:v1', JSON.stringify(d));
     location.reload();
     ```
     ```js
     // B. Sprint 13 設定画面を介さず、いま再表示する API を直接叩く
     // （completedAt を上書きしない再表示パス。Sprint 13 で本格 UI が付く）
     window.__gaborquest.replayOnboarding();
     ```
1. `http://127.0.0.1:5173/` を開く（オンボーディング完了済みの状態）→ **ホーム画面**が表示される（Sprint 5 で Entry → Home へ置換済み）。
   - **構成**（縦スタック、上から）：
     - StorageErrorBanner（必要時のみ）
     - GaborQuest ロゴ（h1、左上）
     - **HomeHeroCTA**：TodayStatusChip（今日完了/未済）+ タイトル + 説明 + Primary or Secondary CTA + DifficultyMiniRow
     - **StreakDisplay**：炎アイコン + 大きな数値「N 日」 + サブテキスト
     - **HomeMicroStat × 2**：「ベスト」「累計」を 2 列の 72px 高タイルで
     - **HomeNavTile × 3**：「ゲームモード」「進捗を見る」「設定」（Sprint 5 はすべて disabled-coming「準備中」、Sprint 7/12/13 で active 化）
     - フッター「ガボール・アイ研究プロトコル準拠 ・ 本アプリは医療機器ではありません」
   - **HomeHeroCTA のバリアント**：
     - `fresh`：streak=0 かつ当日未済 → タイトル「はじめてのトレーニングを始めよう」、Primary CTA「トレーニングを始める」
     - `untrained-today`：streak ≥ 1 かつ当日未済 → タイトル「今日のトレーニングを始めよう」、Primary CTA
     - `completed-today`：当日完了済み → タイトル「今日のトレーニングは完了！」、**Secondary CTA「もう一度やる」**
   - **永続化されている設定**：難易度モード（自動/固定）・選択 Lv・`lastDistanceShownAt`・`bestScore`・`sessions[]`・`adTimer`・`streak`（Sprint 5 で追加、書き込みは Sprint 8 から）。
   - 起動直後に何もしなくても `localStorage["gaborquest:v1"]` が書き込まれる（既定値の同期）。
   - 初期フォーカスは HomeHeroCTA の CTA Button に当たる（キーボード操作の起点）。
2. 「トレーニングを始める」を押す → 当日初回なら **DistanceCard**（推奨視距離オーバーレイ）が出る。
   - **Sprint 3 から**：同一カレンダー日内では 2 回目以降は自動表示しない（`settings.lastDistanceShownAt` の日付部分が今日と一致するかで判定）。
   - リロードしても、深夜跨ぎが起きるまでは出ない。
   - Sprint 5 では Entry の「視距離を確認」リンクは廃止。再表示したい場合は localStorage を編集するか深夜跨ぎを待つ（Sprint 13 の設定画面でオプトアウト UI を提供予定）。
3. Training 画面：Sprint 1 / 2 と同じ。`level` / `mode` は永続化された値が使われる。
4. ラウンドクリア・タイマー警告など Sprint 1 / 2 の挙動は不変。
5. タイマー終了 or 中断 → Completed 画面 → セッション履歴 (`sessions[]`) に 1 行追加され `localStorage` に保存。
   - `completed: true`（タイマー終了）／ `false`（中断）。
   - `level` / `mode` はセッション開始時のスナップショットを記録（ユーザーがその後設定を変えても遡って書き換えない）。
   - **Sprint 4 から**：`stats.score` も保存される（`src/session/score.ts` で計算した整数）。
   - `adTimer.accumulatedSec` がセッションの `elapsedSeconds` 分だけ加算される（15 分 = 900 秒に達すると `showAdOnNextLaunch: true` が立つ。Sprint 15 で消費）。
6. **Sprint 4 Completed 画面**：
   - **ScoreHero** に獲得スコアが大きく表示される。
   - **StatTile グリッド（2×2）**：所要時間・発見数・正答率・不正解。中断時は正答率が「—」。
   - **ComparisonRow** が出る条件：完走 かつ 前回完走セッションが直近 3 件以内に存在する。`+18 ↑` / `−5 ↓` / `±0 =` の 3 バリアント（色 + 矢印 + 符号で意味を冗長化）。
   - **初回セッション**：ComparisonRow の代わりに「初回セッションお疲れさまでした」を表示。
   - **中断時**：ComparisonRow / NextDifficultyHint は出ず、代わりに「途中で終わったため、前回比と次回難易度の判定はスキップしました。」notice を表示。
   - **NextDifficultyHint**（インライン）：完走 + auto モード + 判定対象あり のときのみ表示。up（success 色）/ down（warning）/ keep（info）の 3 バリアント。Sprint 2 の DifficultyChangeToast は本スプリントで廃止済み。
   - **ベストスコア更新時**：
     - 画面遷移と同時に `BestScoreCelebration` オーバーレイが 1.2s ホールド + 0.3s フェードアウトで重なる（pointer-events: none、`prefers-reduced-motion` で停止）
     - ScoreHero の右上に `BestScoreCelebrationBadge`（「ベスト更新！」/「初ベスト！」）が定常表示される
     - localStorage の `bestScore.value` / `achievedAt` / `level` が更新される
     - 中断時はベスト判定スキップ（公平性のため）
   - **アクションボタン**：
     - 「もう一度」（Primary、フル幅、1 タップで同じ難易度のセッション再開、確認ダイアログなし）
     - 「ホームに戻る」（Secondary、Entry 画面へ）
     - 「進捗を見る」（Secondary、disabled 表示「準備中」、Sprint 7 でアクティブ化予定。`aria-disabled="true"` + `pointer-events: none` + `e.preventDefault()` で押下不可）
7. Completed 画面で「もう一度」→ `lastDistanceShownAt` が今日扱いになっているため DistanceCard はスキップされ、即トレーニング開始（**前回プレイした難易度** で開始、auto モードで次に進んだ Lv ではない）。
8. Completed 画面で「ホームに戻る」→ ホーム画面に戻る。当日完了済みなので HomeHeroCTA は `completed-today` バリアントになり、TodayStatusChip(`completed`) が one-shot で fade+scale-in アニメーションする（`prefers-reduced-motion: reduce` 時は無効化）。CTA は Secondary「もう一度やる」、押下で再度 DistanceCard 経由で Training に入る（同一日内は DistanceCard はスキップ）。
9. **Sprint 7 から**：HomeNavTile「進捗を見る」、HomeMicroStat「累計」、Completed 画面の Secondary「進捗を見る」がすべて active 化。タップすると **ProgressScreen** に遷移する。
   - **ProgressScreen の構成**（縦スタック、上から）：
     - `BackHeader`（左上「←」+ タイトル「進捗」、押下でホームへ戻る。Esc / Backspace でも戻れる。マウント時に `<h1>` にプログラム的フォーカス）
     - StorageErrorBanner（必要時のみ）
     - **ProgressHeader**：StatBigTile × 3（累計セッション / 累計トレーニング / 平均正答率）
     - **HeatmapStrip**：直近 7 週 × 7 曜日 = 49 マス。完了セッション数で 0〜4 段階の塗り分け、当日マスに `--accent-strong` 外枠、未来マスは破線。左から右へ 16ms 間隔でフェードイン（reduced-motion で即時表示）
     - **CalendarView**：当月、完了日に SVG `icon-check`、当日に外枠、未来日は破線。`◀` `▶` で月切替（最古セッションのある月以前は無効化、未来月は無効化）。「今日へ」で当月へ
     - **TrendChart**：軽量自前 SVG（最大 30 ポイント）。タブ「難易度 / 正答率」で Y 軸切替。1 ポイントのみのときはライン描画なし + ヒント文言
     - フッター「ガボール・アイ研究プロトコル準拠 ・ 本アプリは医療機器ではありません」
   - **空状態**（完了セッションが 0 件）：HeatmapStrip / CalendarView / TrendChart は描画せず、`EmptyState` カード 1 枚で「まだトレーニング記録がありません」+ Primary CTA「トレーニングを始める」を表示。CTA 押下で Home に戻りつつ DistanceCard 経由で Training に入る（同日内は DistanceCard はスキップ）。
   - **データ計算**は `src/session/aggregations.ts` の純粋関数（`computeTotals` / `buildHeatmap` / `buildCalendarMonth` / `buildTrendPoints` / `hasSessionsBefore`）。完了セッション（`completed === true`）のみを集計対象とする（中断セッションは除外）。
   - **集計ロジック**：
     - 累計セッション数 = 完了セッションの件数
     - 累計分数 = 完了セッションの `durationSec` 合計を 60 で割って floor（分単位）
     - 平均正答率 = 完了セッションの `stats.accuracy` 平均を 100 倍して四捨五入。データなしは「—」
     - HeatmapStrip = 直近 49 日（7 週 × 7 曜日、月曜起点）の各日の完了セッション件数を 0/1/2/3/4+ の 4 段階に量子化
     - CalendarView = 表示月の各日の完了セッション有無
     - TrendChart = 直近 30 件の完了セッションを時系列順にプロット
   - **`prefers-reduced-motion: reduce`** で HeatmapStrip のフェードイン、CalendarView マスの脈動、TrendChart の transition がすべて無効化される。

10. **Sprint 8 から**：ストリーク（連続トレーニング日数）が完全に動く。
    - **Home 画面の StreakDisplay**：
      - `current === 0`（初回 / 途切れた状態）→ zero バリアント、サブテキスト「今日からはじめよう」（初回）または「今日からまた、はじめよう」（途切れた直後）
      - `current >= 1` かつ当日 or 翌日（最終訓練日との差 ≤ 1 日）→ active バリアント、サブテキスト「連続トレーニング中」
      - **当日かつ節目（7/14/30/50/100/365）達成済み**→ milestone バリアント、サブテキスト「N 日達成！」+ 右側に「N日達成」ピル（icon-sparkle、`--accent` 色）
      - **翌々日以降未訓練**：永続値 `streak.current` は 7 のままだが、`getDisplayedStreak()` が 0 を返すため zero バリアント表示。永続値は次のセッション完了時に `computeNextStreak` がリセット（1 から再スタート）
    - **Completed 画面**：
      - 通常の +1（diff = 1）→ ScoreHero / StatTile / ComparisonRow の下に **StreakRow**（`ストリーク N 日`）が出る
      - 初回セッション（last === null）→ StreakRow firstDay バリアント（`ストリーク 1 日 — はじまりの 1 日です`）
      - 同日 2 回目（diff = 0）→ ストリーク関連の追加要素なし（current は据え置き）
      - **節目達成**（7/14/30/50/100/365）→ StreakMilestoneCelebration オーバーレイが 1.5 秒以内（hold 1.2s + fade 0.3s）で表示。中央に 80px 炎アイコン（`--accent`、燃える赤は使わない）+ 円形ソフトリング 120px + 「N 日達成！」+ 周囲に 6 個のソフト円（≤±32px 移動）+ サブ「連続トレーニング」
      - **再スタート**（diff >= 2 で current → 1）→ **StreakRestartCard**（`--info-soft` 背景 + 4px `--info` 左バー、icon-sprout、罪悪感を煽らない 3 パターンの文言からローテーション）が StreakRow の代わりに出る
      - 中断時 → ストリーク関連の追加要素は一切出ない
      - **節目 + ベスト更新の同時発火**：StreakMilestoneCelebration を優先（オーバーレイは 1 つだけ）。BestScoreCelebrationBadge は ScoreHero に重ねたまま残るが、BestScoreCelebration オーバーレイは省略
    - **永続値の更新**：
      - セッション完了（time-up）でのみ `streak` が動く。中断は対象外（仕様書 §機能5「1 日に 1 セッション以上**完了**」）
      - 同日 2 回目は早期 return で書き込み一切なし（screens.md §3.2）
      - `lastMilestoneSeenAt` はオーバーレイの leave アニメ完了時に書き込まれる（演出を見終わってから永続化）
      - 途切れて 1 にリセットされたら `lastMilestoneSeenAt` も `null` に戻る（再度同じ節目を新鮮に祝うため）
    - **CalendarView との接続**：今スプリントでは三角ポインタの追加描画は行わない（screens.md §1.2 では予約のみ、Sprint 7 の規約継承）。`streak.lastTrainedDate` と `getDisplayedStreak()` は実値で参照されるが、現状の CalendarView は完了マーク（chec / 当日丸 / 未来破線）のみで運用。

### Sprint 8 ストリーク検証手順（DevTools コンソールから）

#### A. 同日 2 回目で +1 されないことを確認

```js
// 当日にトレーニングを 1 回完了して streak.current = 1 にしてから、
// 同じ日にもう 1 回完了させる。current は 1 のまま、displayedCurrent も 1。
// → Completed 画面で StreakRow は出ず（branch === 'sameDay'）、
//   ScoreHero / StatTile / ComparisonRow のみ表示される。
```

#### B. 翌日完了で +1 されることを確認

```js
// streak を 7 日 / 最終訓練日が昨日に偽装してリロード
const data = JSON.parse(localStorage.getItem('gaborquest:v1'));
const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1);
const y = yesterday.getFullYear(), m = String(yesterday.getMonth()+1).padStart(2,'0'), d = String(yesterday.getDate()).padStart(2,'0');
data.streak = { current: 6, longest: 6, lastTrainedDate: `${y}-${m}-${d}`, lastMilestoneSeenAt: null };
localStorage.setItem('gaborquest:v1', JSON.stringify(data));
location.reload();
// → Home の StreakDisplay は active で「6 日」表示（昨日完了の翌日表示）
// → 当日トレーニング完了 → current = 7 になる + StreakMilestoneCelebration が 1.5 秒再生
// → Home に戻ると milestone バリアント（「7 日達成！」サブ + 「7日達成」ピル）
```

#### C. 1 日空けて 2 日経ったら 0 表示になることを確認

```js
// 最終訓練日を 3 日前にして streak を持っている状態でリロード
const data = JSON.parse(localStorage.getItem('gaborquest:v1'));
const past = new Date(); past.setDate(past.getDate() - 3);
const y = past.getFullYear(), m = String(past.getMonth()+1).padStart(2,'0'), d = String(past.getDate()).padStart(2,'0');
data.streak = { current: 7, longest: 14, lastTrainedDate: `${y}-${m}-${d}`, lastMilestoneSeenAt: 7 };
localStorage.setItem('gaborquest:v1', JSON.stringify(data));
location.reload();
// → Home の StreakDisplay は zero バリアント（「0 日」、サブ「今日からまた、はじめよう」）
//    永続値の current は 7 のまま、displayed のみ 0
// → トレーニング完了で computeNextStreak が動き、永続値も 1 にリセット
// → Completed 画面に StreakRestartCard が出る（StreakRow は抑制）
// → lastMilestoneSeenAt も null に戻る
```

#### D. 同じ節目で重複演出されないことを確認

```js
// 7 日達成済み（lastMilestoneSeenAt = 7）の状態から、再度同じ流れで current が 7 のまま
// 別日に達成しようとしても StreakMilestoneCelebration は出ない（detectMilestone が null を返す）
// 例：current = 6 / lastMilestoneSeenAt = 7 にして翌日完了 → current = 7 になるが
//    lastMilestoneSeenAt === 7 なので milestone は null、Celebration なし。
const data = JSON.parse(localStorage.getItem('gaborquest:v1'));
const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1);
const y = yesterday.getFullYear(), m = String(yesterday.getMonth()+1).padStart(2,'0'), d = String(yesterday.getDate()).padStart(2,'0');
data.streak = { current: 6, longest: 7, lastTrainedDate: `${y}-${m}-${d}`, lastMilestoneSeenAt: 7 };
localStorage.setItem('gaborquest:v1', JSON.stringify(data));
location.reload();
// → 当日トレーニング完了 → current = 7、ただし StreakMilestoneCelebration は出ない（重複防止）
// → 一方、途中で途切れて lastMilestoneSeenAt が null にリセットされた状態から
//    再び 7 日に到達した場合は新鮮に演出される。
```

#### E. 節目バリアントを Home で確認

```js
// 30 日達成・当日完了済みに偽装
const data = JSON.parse(localStorage.getItem('gaborquest:v1'));
const today = new Date();
const y = today.getFullYear(), m = String(today.getMonth()+1).padStart(2,'0'), d = String(today.getDate()).padStart(2,'0');
data.streak = { current: 30, longest: 30, lastTrainedDate: `${y}-${m}-${d}`, lastMilestoneSeenAt: 30 };
data.sessions = [{ id: 's1', startedAt: today.toISOString(), endedAt: today.toISOString(),
  durationSec: 180, completed: true, level: 2, mode: 'auto',
  stats: { found: 12, incorrectTaps: 1, rounds: 2, accuracy: 0.92, score: 248 } }];
localStorage.setItem('gaborquest:v1', JSON.stringify(data));
location.reload();
// → Home で StreakDisplay milestone バリアント（「30」「30 日達成！」+ 右側「30日達成」ピル）
```

#### F. 純粋関数の境界値テスト（コンソールで直接呼び出す手順）

`src/session/streak.ts` の純粋関数は、起動済みアプリのコンソールで以下のように直接検証できる：

```js
// 開発サーバ経由で `import` できないので、現状はソースを目視確認 + 上記 A-E の
// 結合テストでカバー。ユニットテスト導入は Sprint 13 以降のスコープ（テスト基盤
// が立つまで結合テストで担保）。検証ポイント：
//
//   1. 初回（last=null）+ 完了 → branch='first', next.current=1, milestone=null
//   2. diff=1 + 完了 → branch='increment', next.current=prev+1
//   3. diff=0 + 完了 → branch='sameDay', next === prev（参照同一）
//   4. diff>=2 + 完了 → branch='restart', next.current=1, lastMilestoneSeenAt=null
//   5. !completed → branch='aborted', next === prev
//   6. 不正な lastTrainedDate → branch='invalid', next.current=1
```

### データ永続化の確認方法

ブラウザの DevTools → Application → Local Storage → `http://127.0.0.1:5173`
キー `gaborquest:v1` の中身を見ると、以下のような JSON が確認できる：

```json
{
  "schemaVersion": 1,
  "createdAt": "2026-04-25T...",
  "updatedAt": "2026-04-25T...",
  "settings": {
    "sessionDurationSec": 180,
    "haptics": true,
    "sound": false,
    "colorScheme": "system",
    "lastDistanceShownAt": "2026-04-25T..."
  },
  "difficulty": {
    "mode": "auto",
    "level": 2,
    "lastSessionAccuracy": 0.5,
    "lastChangeAt": null
  },
  "sessions": [
    {
      "id": "...",
      "startedAt": "...",
      "endedAt": "...",
      "durationSec": 180,
      "completed": true,
      "level": 2,
      "mode": "auto",
      "stats": {
        "found": 12,
        "incorrectTaps": 3,
        "rounds": 2,
        "accuracy": 0.80,
        "score": 154
      }
    }
  ],
  "adTimer": { "accumulatedSec": 0, "showAdOnNextLaunch": false, "lastResetAt": null },
  "bestScore": { "value": 248, "achievedAt": "2026-04-25T...", "level": 3 },
  "streak": { "current": 0, "longest": 0, "lastTrainedDate": null, "lastMilestoneSeenAt": null },
  "onboarding": { "completedAt": "2026-04-25T...", "lastShownAt": "2026-04-25T..." },
  "_reserved": {}
}
```

> Sprint 5 で `streak` フィールドを追加。値の更新ロジックは Sprint 8 で実装。Sprint 8 は `streak.lastMilestoneSeenAt` フィールドを追加（既定値 null、`schemaVersion` 据え置き）。古いペイロード（`streak` フィールド全体なし、または `lastMilestoneSeenAt` のみなし）は `mergeWithDefaults` が既定値で補完する。
>
> Sprint 6 で `onboarding` フィールドを追加。`completedAt === null` ならオンボーディング画面を起動時に挟む。`lastShownAt` は表示タイミング毎（初回 / Sprint 13 経由の再表示）に更新される。スキーマ的にはこちらも非破壊（`schemaVersion` 据え置き、欠損は既定値で補完）。Sprint 13 の「使い方を見直す」UI が乗ると、`from === 'settings'` 経路では `completedAt` を維持したまま `lastShownAt` だけが更新される運用になる。

#### Active / Completed 状態のホーム画面を確認したい場合

```js
// DevTools コンソールから（current=7, today に完了済みセッションを 1 件追加）
const today = new Date().toISOString();
const data = JSON.parse(localStorage.getItem('gaborquest:v1'));
data.streak = { current: 7, longest: 14, lastTrainedDate: today.slice(0, 10), lastMilestoneSeenAt: 7 };
data.bestScore = { value: 248, achievedAt: today, level: 2 };
data.sessions = [
  { id: 's1', startedAt: today, endedAt: today, durationSec: 180, completed: true,
    level: 2, mode: 'auto',
    stats: { found: 12, incorrectTaps: 1, rounds: 2, accuracy: 0.92, score: 248 } },
];
localStorage.setItem('gaborquest:v1', JSON.stringify(data));
location.reload();
```

→ HomeHeroCTA が `completed-today` バリアント、StreakDisplay が **milestone** バリアント（`current=7` + `lastMilestoneSeenAt=7` + 当日訓練済みでバッジ pill 付き「7 日達成！」）、HomeMicroStat が「ベスト 248 / 累計 1 回」。`lastMilestoneSeenAt` を `null` にすると Completed 画面に戻った時点で再度 Celebration が出てしまうので注意（永続化テストでは固定値で）。

#### ProgressScreen を「データあり」状態で確認したい場合（Sprint 7）

```js
// DevTools コンソールから（過去 6 週分の完了セッションを散らばらせて投入）
const data = JSON.parse(localStorage.getItem('gaborquest:v1'));
const now = Date.now();
const day = 24 * 60 * 60 * 1000;
const offsets = [42, 39, 35, 33, 28, 25, 22, 18, 15, 11, 8, 5, 3, 2, 1, 0];
data.sessions = offsets.map((o, i) => {
  const ended = new Date(now - o * day);
  const started = new Date(ended.getTime() - 180 * 1000);
  return {
    id: `s-${i}`,
    startedAt: started.toISOString(),
    endedAt: ended.toISOString(),
    durationSec: 180,
    completed: true,
    level: 1 + (i % 4),
    mode: 'auto',
    stats: { found: 8 + (i % 5), incorrectTaps: 1, rounds: 2,
             accuracy: 0.7 + (i % 4) * 0.07, score: 200 + i * 4 },
  };
});
localStorage.setItem('gaborquest:v1', JSON.stringify(data));
location.reload();
// ホームから「進捗を見る」をタップ → HeatmapStrip / CalendarView / TrendChart が描画される。
```

### 手動リセット方法

UI 上のリセットボタンは Sprint 13（設定画面）まで存在しない。今すぐ消したい場合：

```js
// DevTools コンソールから
localStorage.removeItem('gaborquest:v1');
location.reload();
```

または `localStorage.clear()` でも可。リロード後、既定値で初期化される。

### エラーバナー（StorageErrorBanner）の確認

#### A. データ破損ケース

```js
// DevTools コンソールから
localStorage.setItem('gaborquest:v1', 'this is not valid JSON');
location.reload();
```

→ ホーム画面の上端に「保存データを読み込めませんでした」の Banner（warning バリアント）が表示（ロゴと HomeHeroCTA の上、非モーダル）。`×` で閉じられる。閉じた状態は同一起動セッション中だけ保持（次回リロードでまた表示されるが、その時点でストレージは新しい既定値で上書きされている）。

#### B. localStorage 不可ケース（プライベートブラウジング相当）

Chrome の場合、シークレットウィンドウで開くと `localStorage` 自体は使える。完全に塞ぐ場合は DevTools コンソールで以下を貼って即リロード：

```js
Object.defineProperty(window, 'localStorage', {
  get: () => ({ getItem: () => { throw new Error('blocked'); }, setItem: () => { throw new Error('blocked'); }, removeItem: () => { throw new Error('blocked'); }, clear: () => { throw new Error('blocked'); }, key: () => { throw new Error('blocked'); }, length: 0 }),
});
```

→ 「この環境では記録を保存できません」の Banner が表示。アプリは引き続きメモリ上の状態で動作する（トレーニング・難易度変更・DistanceCard 等は不変）。

### モバイル相当の幅で確認したい場合

- DevTools の Device Toolbar で iPhone 14 / Pixel 7 等を選択（375〜420px 幅）。
- Sprint 2 の 380px しきい値を確認したい場合は 375px と 381px の両方で見比べる。
- Safari iOS の実機で確認する場合は Mac の Wi-Fi を共有する形で `http://<MacのIP>:5173/` を開く（dev サーバは `127.0.0.1` バインドなので、外から見たい場合は `npm run dev -- --host 0.0.0.0` で起動する）。

### ハプティクス（バイブ）

- `navigator.vibrate` 対応端末（多くの Android）でのみ作動する。iOS Safari / デスクトップでは無視され、視覚フィードバックのみで graceful degradation する。

### `prefers-reduced-motion`

- OS のアニメーション低減設定が ON のとき、トランジション・ラウンド遷移待ち・DistanceCard の自動カウントダウン・DifficultyChangeToast の出現アニメ・Banner のスライドインが無効化／短縮される。

### キーボードのみで操作する場合（Sprint 5 で更新）

- **Home**：起動時、HomeHeroCTA の Primary/Secondary CTA に初期フォーカスが当たる。Tab 順は：
  1. Banner の × 閉じるボタン（出ているときのみ）
  2. HomeHeroCTA CTA Button（初期フォーカス位置）
  3. DifficultyMiniRow「変更」ボタン
  4. （展開していれば DifficultySelector のチップ群）
  5. HomeMicroStat「ベスト」（disabled-coming、Enter / Space は `preventDefault`）/ HomeMicroStat「累計」（**Sprint 7 で active 化**、押下で ProgressScreen へ）
  6. HomeNavTile「ゲームモード」（disabled-coming）/ **HomeNavTile「進捗を見る」（Sprint 7 で active 化、押下で ProgressScreen へ）**/ HomeNavTile「設定」（disabled-coming）
  - StreakDisplay はフォーカスを取らない（押下対象でない、Sprint 5 規約）。
- DistanceCard：開いた瞬間「はじめる」にフォーカス。Esc または「あとで」で Home に戻る。Tab はカード内で循環。
- Training：Tab で各 GaborPatch にフォーカスでき、Enter / Space で同等のタップ。
- Completed：タイトル「お疲れさまでした」/「セッションを中断しました」にフォーカスが移るので最初に画面の主旨を読み上げる。Tab で「もう一度」→「ホームに戻る」→「進捗を見る」の順で移動。**Sprint 7 で「進捗を見る」が active 化**、押下で ProgressScreen へ遷移。
- **ProgressScreen**（Sprint 7 で追加）：マウント時に `<h1 tabindex="-1">進捗</h1>` にプログラム的フォーカス。Tab 順は BackHeader 戻るボタン → CalendarView 前月 / 次月 IconButton（前月境界では `aria-disabled` で無効）→「今日へ」テキストボタン →「難易度」/「正答率」タブ（既選択にのみ `tabindex="0"`、未選択は `tabindex="-1"` で 1 タブで切替）。空状態のときは BackHeader 戻る → EmptyState CTA「トレーニングを始める」。Esc / Backspace でホームへ戻る。

---

## Sprint 9 で追加された動線

### ベスト記録一覧画面（RecordsScreen, `/records`）
- ホームの **HomeMicroStat「ベスト」タイル** を押下すると遷移。Sprint 5 までは押下不可（disabled-coming）でしたが、Sprint 9 で `<button>` 化、フォーカスリング + `scale(0.98)` の押下演出付き。
- 5 難易度（Lv 1 〜 Lv 5）× 3 指標（最高スコア / 最長コンボ / 最短全クリア）の RecordsTable が縦に並ぶ。値が `null` のセルは「──」、3 指標すべて `null` のカードは補助行が「まだ挑戦していません」になる。
- BackHeader「←」または Esc / Backspace でホームに戻る。
- HomeMicroStat「ベスト」の表示値は **全難易度の `score.value` の最大**（`getDisplayedBestScore`）。ある難易度に 1 つも記録がない状態でも、別の難易度に記録があれば数値が出る。

### Completed 画面の拡張
- **StatTile グリッドが 4→6 タイル**（最長コンボ / 全クリア が追加）。3 行 × 2 列。
- **NewRecordBadge**：1 指標更新時は ScoreHero 右上のオーバーレイ pill、2〜3 指標同時更新時は ScoreHero 直下の独立行 `.gq-nr-row`（375px / 360px / 1280px すべてで重なりなし）。
- **NewRecordCelebration オーバーレイ**：複数指標同時更新でも代表 1 つだけ再生（優先度 score > fastestClear > combo）。`prefers-reduced-motion: reduce` で静的表示。**StreakMilestoneCelebration が同時に発火するときはオーバーレイを抑止**（Sprint 8 規約継承）し、NewRecordBadge だけが残る。
- 中断時は新記録判定が走らず、badge / celebration は出ない（Sprint 4 規約継承）。

### セッション中の指標計算
- **コンボ**：連続正解数のセッション中の最大値。不正解で 0 リセット。Training 画面では UI に出さない（system.md §0「視覚負荷を意図的に抑える」）。
- **全クリア**：`session.stats.rounds >= 5 (MAX_ROUNDS_FOR_FULL_CLEAR)` かつ `completed === true` のとき達成扱い、その所要時間を `fastestClear` の比較対象に。
- **elapsedSec**：セッション保存時に確定する整数秒。中断時は中断までの実時間、完走時は規定時間。

### 演出の優先順位（Sprint 4 / 8 / 9 統合版）
```
StreakMilestoneCelebration  >  NewRecordCelebration
（節目達成のほうが「珍しい」ため、優先して見せる）
```
- 節目達成 + 新記録：StreakMilestoneCelebration が再生、NewRecordBadge は ScoreHero に残る、NewRecordCelebration オーバーレイは省略。
- 新記録のみ：NewRecordCelebration（代表 1 つ）が再生、NewRecordBadge は ScoreHero または独立行に表示。
- インライン要素（StreakRow / StreakRestartCard / NewRecordBadge / NextDifficultyHint）は意味独立で同時表示可。StreakRow と StreakRestartCard は引き続き排他。

---

## プロダクションビルド & プレビュー

```bash
npm run build           # tsc -b && vite build → dist/ に静的ファイル出力
npm run preview         # http://127.0.0.1:4173/ で配信
```

---

## 型チェックのみ

```bash
npm run typecheck
```

---

## ディレクトリ早見表

```
src/
├─ main.tsx                エントリポイント
├─ App.tsx                 画面遷移ステートマシン (home / training / completed / progress) + 永続化済み difficulty + DistanceCard + Banner（Sprint 5 で home に rename、Sprint 7 で progress 追加）
├─ styles/                 デザイントークン (tokens.css) + グローバル
├─ gabor/gabor.ts          Canvas ベースの Gabor 図形描画（cycles/contrast/sigma を受け取る）
├─ session/
│  ├─ types.ts             Patch / Round / SessionStats / CompletedSession
│  ├─ session.ts           ラウンド生成・タップ反映の純粋関数
│  ├─ rng.ts               mulberry32
│  ├─ difficulty.ts        Sprint 2: 難易度状態 + LEVEL_PARAMS + judgeNextDifficulty
│  ├─ score.ts             Sprint 4: スコア計算（係数定数 + computeScoreBreakdown）
│  └─ aggregations.ts      Sprint 7: ProgressScreen 用の純粋集計（totals/heatmap/calendar/trend）
├─ storage/                Sprint 3: localStorage ラッパー（Sprint 9 で v2 マイグレーション + bestScores ハッシュ）
│  ├─ index.ts             公開エントリ（load / save / clear / isAvailable + ヘルパー）
│  ├─ schema.ts            PersistedState 型 + 既定値ファクトリ。Sprint 9 で `bestScore` を `bestScores`（5 難易度 × 3 指標）に置き換え、`StoredSession.stats` に maxCombo / fullCleared / elapsedSec を追加。`buildEmptyBestScores()` / `buildEmptyDifficultyRecords()` を公開。
│  ├─ merge.ts             mergeWithDefaults（型ガードとクランプ）。Sprint 9 で `mergeBestScores` / `mergeDifficultyRecords` を追加。
│  ├─ migrate.ts           Sprint 9: `migrateV1toV2` を実装（旧 `bestScore.value` を `bestScores[level].score` に転記、他指標は null 初期化）。
│  ├─ session-record.ts    CompletedSession → StoredSession 変換 + adTimer 加算 + 同一日判定。Sprint 9 で `updateBestScoresForLevel`（3 指標一括判定 + フラグ返却）と `getDisplayedBestScore`（HomeMicroStat 用、全難易度の最大）と `MAX_ROUNDS_FOR_FULL_CLEAR=5` を追加。
│  └─ storage.ts           localStorage 直叩きのみ（外部ファイルは index.ts 経由）
├─ hooks/
│  ├─ useTimer.ts          ドリフト耐性 1 秒カウントダウン
│  ├─ useReducedMotion.ts  prefers-reduced-motion メディアクエリ
│  ├─ useVibrate.ts        navigator.vibrate ラッパー
│  └─ usePersistentState.ts Sprint 3: 永続化 state を 1 hook で扱う
├─ ui/                     Button, Chip, GaborPatch, Toast, Banner (Sprint 3),
│                          (Sprint 2) DifficultyTrack, DifficultyBadge, DifficultySelector,
│                                     DistanceCard, DifficultyChangeToast (※Sprint 4 で未使用化),
│                          (Sprint 4) StatTile, ScoreHero, ComparisonRow,
│                                     NextDifficultyHint, BestScoreCelebrationBadge,
│                                     BestScoreCelebration,
│                                     ※Sprint 9 で BestScoreCelebration[Badge] は NewRecord
│                                       系のエイリアス（薄いシム）に書き換え。
│                          (Sprint 5) HomeHeroCTA, StreakDisplay, TodayStatusChip,
│                                     HomeNavTile, HomeMicroStat, DifficultyMiniRow,
│                          (Sprint 6) OnboardingSlide, StepIndicator, OnboardingFooter,
│                                     DisclaimerCard,
│                          (Sprint 7) BackHeader, StatBigTile, HeatmapStrip,
│                                     CalendarView, TrendChart, EmptyState,
│                          (Sprint 8) StreakRow, StreakRestartCard,
│                                     StreakMilestoneCelebration,
│                          (Sprint 9) NewRecordBadge, NewRecordCelebration,
│                                     RecordsTable, RecordCell,
│                                     icons.tsx に BoltIcon / FlagIcon / TrophyIcon
└─ screens/                HomeScreen (Sprint 5), TrainingScreen, CompletedScreen,
                           OnboardingScreen (Sprint 6), ProgressScreen (Sprint 7),
                           RecordsScreen (Sprint 9)
```

> Sprint 9 までの完成度。**Sprint 9 ではハイスコア / ベスト記録（RecordsScreen）を追加**し、HomeMicroStat「ベスト」を active 化、Completed 画面の StatTile を 4→6 に拡張、新記録演出（NewRecordBadge / NewRecordCelebration）を導入した。**スキーマは v1→v2 に破壊的に拡張**（`bestScore` 単数 → `bestScores` 難易度別 × 3 指標）し、起動時に migrate が自動実行される。Sprint 1〜8 の動作は不変（特に Sprint 4 のベスト演出は score 単独更新時に引き続き動く＝旧 BestScoreCelebration / BadgeBadge は NewRecord 系のエイリアスに書き換え済み）。**永続化のスキーマは `src/storage/schema.ts` がソース・オブ・トゥルース**。Sprint 5 で追加された `streak` は Sprint 8 で値の +1 / リセットロジックが入った。Sprint 6 で追加された `onboarding` は Sprint 13 で設定経由の再表示 UI が乗る予定。

---

## Sprint 10：実績・バッジシステム

仕様書「機能 6: 実績・バッジシステム」を実装。Done「バッジ取得条件を満たすと結果画面で告知。バッジ一覧で取得状況を確認できる。」

### スキーマ拡張（破壊的変更なし）

`schemaVersion` は **2 のまま据え置き**。ルート直下に `badges` を 1 つ追加：

```jsonc
{
  "schemaVersion": 2,
  "badges": {
    "unlocked": {
      "first-step": { "unlockedAt": "2026-04-25T10:23:14Z", "sessionId": "sess-..." },
      "streak-3":   { "unlockedAt": "2026-04-25T10:23:14Z", "sessionId": "sess-..." }
    },
    "lastSeenAt": "2026-04-25T10:30:00Z"
  }
}
```

`mergeWithDefaults` が欠損時に `{ unlocked: {}, lastSeenAt: null }` で補完するため、Sprint 1〜9 のデータでも安全にロードできる（マイグレーション関数は不要、純粋に追加のみ）。

### バッジマスター（14 個、`src/badges/master.ts`）

| カテゴリ | id | レアリティ | 取得条件（要約） |
|---|---|---|---|
| 特殊 | `first-step` | common | 初めてセッションを完了 |
| 連続記録 | `streak-3` | common | ストリーク 3 日 |
| 連続記録 | `streak-7` | rare | ストリーク 7 日 |
| 連続記録 | `streak-14` | rare | ストリーク 14 日 |
| 連続記録 | `streak-30` | legendary | ストリーク 30 日 |
| 連続記録 | `streak-100` | legendary | ストリーク 100 日 |
| 累計 | `cumulative-10sessions` | common | 累計完了 10 回 |
| 累計 | `cumulative-50sessions` | rare | 累計完了 50 回 |
| 累計 | `cumulative-100sessions` | legendary | 累計完了 100 回 |
| 累計 | `cumulative-500min` | rare | 累計トレーニング 500 分 |
| ベスト | `score-200` | rare | いずれかの難易度の `bestScores[level].score >= 200` |
| 難易度 | `level5-reached` | rare | Lv 5 でセッション完了 |
| 特殊 | `early-bird` | common | 朝 6〜9 時に累計 5 セッション完了 |
| 特殊 | `night-owl` | common | 夜 21〜24 時に累計 5 セッション完了 |

### 演出優先順位（Sprint 4 / 8 / 9 / 10 統合版）

```
StreakMilestoneCelebration  >  LegendaryBadgeUnlockCelebration  >  NewRecordCelebration
```

- 同時に最大 1 つのオーバーレイのみ。
- インライン要素（NewRecordBadge / BadgeUnlockToast / StreakRow / NextDifficultyHint）は同時表示可。
- **ストリーク系 legendary バッジ（streak-30 / streak-100）は LegendaryBadgeUnlockCelebration の対象外**（StreakMilestoneCelebration が同時発火するため、重複を避ける）。BadgeUnlockToast インラインのみで告知。
- 結果として LegendaryBadgeUnlockCelebration がオーバーレイ再生されるのは `cumulative-100sessions` のみ（Sprint 10 のマスターデータ範囲では）。

### Home 画面の HomeNavTile を 2×2 に再編

Sprint 5/7/9 までの 3 列横並び（モード / 進捗 / 設定）を **2×2 グリッド**に変更：

```
┌──────────┐ ┌──────────┐
│ モード    │ │ 進捗      │  ← モード=disabled-coming, 進捗=active
└──────────┘ └──────────┘
┌──────────┐ ┌──────────┐
│ 実績      │ │ 設定      │  ← 実績=active（Sprint 10 新規）, 設定=disabled-coming
└──────────┘ └──────────┘
```

- 「実績」タイル押下で `/badges` (BadgesScreen) に遷移。
- 375px 幅で各タイル ~169px、360px 幅で ~158px と Sprint 5 の 3 列構成より余裕がある。

### BadgesScreen（`/badges`）

- BackHeader（「実績」） + AchievementHeader（「N / M 個取得」+ 進捗バー）+ 取得済み BadgeGrid + 未取得 BadgeGrid + フッター注記。
- 取得済みは `unlockedAt` 降順、未取得はマスターデータ順（カテゴリのまとまりが視認できる）。
- マウント時に `state.badges.lastSeenAt = new Date().toISOString()` を更新（既読化、Sprint 10 では UI への影響なし）。
- Esc / Backspace / BackHeader「←」で Home に戻る。
- 全取得（14 / 14）時は未取得セクションが「すべてのバッジを取得しました！」1 行に置き換わる。
- 取得 0 個（empty）時は取得済みセクションが「最初のバッジを取りに行こう」1 行に置き換わる。

### Sprint 10 動作確認手順

#### A. 1 個 / 3 個 / 4 個以上の同時バッジ取得を再現する

DevTools コンソールから state を seed し、ホーム画面に戻ってトレーニングを完了する：

```js
// 0 個 → first-step だけ取れる状態
const data = JSON.parse(localStorage.getItem('gaborquest:v1'));
data.sessions = [];
data.streak = { current: 0, longest: 0, lastTrainedDate: null, lastMilestoneSeenAt: null };
data.badges = { unlocked: {}, lastSeenAt: null };
localStorage.setItem('gaborquest:v1', JSON.stringify(data));
location.reload();
// → トレーニングを 1 回完了 → Completed 画面に first-step 1 個の BadgeUnlockToast が出る
```

```js
// 3 個同時：first-step + cumulative-10sessions + streak-3 + score-200（4 個になる）
// → 集約カードを見たい場合の seed
const today = new Date();
const ymd = (offset) => {
  const d = new Date(today); d.setDate(today.getDate() - offset);
  return d.toISOString().slice(0, 10);
};
const session = (i, opts={}) => ({
  id: `s${i}`,
  startedAt: `${ymd(i)}T12:00:00.000Z`,
  endedAt:   `${ymd(i)}T12:03:00.000Z`,
  durationSec: 180,
  completed: true,
  level: opts.level ?? 2,
  mode: 'auto',
  stats: {
    found: 12, incorrectTaps: 1, rounds: 2, accuracy: 0.92,
    score: opts.score ?? 100, maxCombo: 5, fullCleared: false, elapsedSec: 180,
  },
});
const data = JSON.parse(localStorage.getItem('gaborquest:v1'));
// 9 個の完了履歴 + 直近 2 日のストリーク状態 → 次のセッションで以下が同時取得
//  - first-step 取得済みなのでスキップ
//  - 10 個目で cumulative-10sessions
//  - streak が 3 → streak-3
//  - 高得点なら score-200
//  - 早朝なら early-bird
data.sessions = [session(8), session(7), session(6), session(5), session(4),
                 session(3), session(2), session(1, { score: 250 }), session(1)];
data.bestScores = { 1:{score:{value:null,achievedAt:null,sessionId:null}, maxCombo:{value:null,achievedAt:null,sessionId:null}, fastestClear:{seconds:null,achievedAt:null,sessionId:null}},
                    2:{score:{value:250,achievedAt:`${ymd(1)}T12:03:00Z`,sessionId:'s1'}, maxCombo:{value:null,achievedAt:null,sessionId:null}, fastestClear:{seconds:null,achievedAt:null,sessionId:null}},
                    3:{score:{value:null,achievedAt:null,sessionId:null}, maxCombo:{value:null,achievedAt:null,sessionId:null}, fastestClear:{seconds:null,achievedAt:null,sessionId:null}},
                    4:{score:{value:null,achievedAt:null,sessionId:null}, maxCombo:{value:null,achievedAt:null,sessionId:null}, fastestClear:{seconds:null,achievedAt:null,sessionId:null}},
                    5:{score:{value:null,achievedAt:null,sessionId:null}, maxCombo:{value:null,achievedAt:null,sessionId:null}, fastestClear:{seconds:null,achievedAt:null,sessionId:null}} };
data.streak = { current: 2, longest: 2, lastTrainedDate: ymd(1), lastMilestoneSeenAt: null };
data.badges = { unlocked: { 'first-step': { unlockedAt: `${ymd(8)}T12:03:00Z`, sessionId: 's8' } }, lastSeenAt: null };
localStorage.setItem('gaborquest:v1', JSON.stringify(data));
location.reload();
// → トレーニングを今日完了 → 10 個目のセッションで cumulative-10sessions / streak-3 / score-200 が同時取得（3 個）
//   さらに早朝なら +early-bird で 4 個 → 上 2 個 + 集約カード
```

```js
// legendary バッジ（cumulative-100sessions = LegendaryBadgeUnlockCelebration が出る唯一のケース）
// 99 個の完了履歴 + 1 個取得すると legendary オーバーレイが 1.5 秒再生される
const data = JSON.parse(localStorage.getItem('gaborquest:v1'));
const today = new Date();
data.sessions = Array.from({length: 99}, (_, i) => {
  const d = new Date(today); d.setDate(today.getDate() - (i + 1));
  const iso = d.toISOString();
  return { id: `s${i}`, startedAt: iso, endedAt: iso, durationSec: 180, completed: true,
           level: 2, mode: 'auto',
           stats: { found: 10, incorrectTaps: 1, rounds: 2, accuracy: 0.91,
                    score: 100, maxCombo: 4, fullCleared: false, elapsedSec: 180 } };
});
data.streak = { current: 1, longest: 1, lastTrainedDate: today.toISOString().slice(0,10), lastMilestoneSeenAt: null };
data.badges = { unlocked: {
  'first-step': { unlockedAt: today.toISOString(), sessionId: 's0' },
  'cumulative-10sessions': { unlockedAt: today.toISOString(), sessionId: 's0' },
  'cumulative-50sessions': { unlockedAt: today.toISOString(), sessionId: 's0' },
}, lastSeenAt: null };
localStorage.setItem('gaborquest:v1', JSON.stringify(data));
location.reload();
// → 100 セッション目（次に完了するセッション）で cumulative-100sessions が取得される
// → LegendaryBadgeUnlockCelebration オーバーレイが 1.5 秒再生（バッジ獲得！100 回の達人 / legendary）
// → BadgeUnlockToast インラインも表示される
```

#### B. ストリーク系 legendary（streak-30）取得時に LegendaryBadgeUnlockCelebration が出ないことを確認

```js
// streak.current が 29 で当日完了 → 30 になる + StreakMilestoneCelebration が再生
// streak-30 バッジも同時に取れるが、LegendaryBadgeUnlockCelebration は出ない（§6.6 規約）
const data = JSON.parse(localStorage.getItem('gaborquest:v1'));
const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1);
const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
data.streak = { current: 29, longest: 29, lastTrainedDate: ymd(yesterday), lastMilestoneSeenAt: 14 };
data.badges = { unlocked: {
  'first-step': { unlockedAt: yesterday.toISOString(), sessionId: 's0' },
  'streak-3': { unlockedAt: yesterday.toISOString(), sessionId: 's0' },
  'streak-7': { unlockedAt: yesterday.toISOString(), sessionId: 's0' },
  'streak-14': { unlockedAt: yesterday.toISOString(), sessionId: 's0' },
}, lastSeenAt: null };
localStorage.setItem('gaborquest:v1', JSON.stringify(data));
location.reload();
// → 当日完了 → StreakMilestoneCelebration（30 日達成！）が 1.5 秒再生
// → BadgeUnlockToast インラインに streak-30 が表示
// → LegendaryBadgeUnlockCelebration は出ない（StreakMilestoneCelebration を優先）
```

#### C. BadgesScreen の表示状態確認

```js
// 7 個取得済み + 7 個未取得（半分達成）の状態
const data = JSON.parse(localStorage.getItem('gaborquest:v1'));
const iso = '2026-04-25T10:23:14Z';
data.badges = { unlocked: {
  'first-step':              { unlockedAt: iso, sessionId: null },
  'streak-3':                { unlockedAt: iso, sessionId: null },
  'streak-7':                { unlockedAt: iso, sessionId: null },
  'cumulative-10sessions':   { unlockedAt: iso, sessionId: null },
  'score-200':               { unlockedAt: iso, sessionId: null },
  'early-bird':              { unlockedAt: iso, sessionId: null },
  'night-owl':               { unlockedAt: iso, sessionId: null },
}, lastSeenAt: null };
localStorage.setItem('gaborquest:v1', JSON.stringify(data));
location.reload();
// → ホーム画面の HomeNavTile「実績」タップ → BadgesScreen に「7 / 14」+ 進捗バー 50%
//   取得済みグリッド 7 個（フルカラー、rare には「rare」コーナーラベル）
//   未取得グリッド 7 個（グレー、ヒント文）
```

#### D. バッジ評価の単体テスト

```bash
npx tsx tests/evaluate-badges.test.ts
# → 14 PASS が出る（aborted / first-step 重複防止 / streak 閾値 / 累計 / 朝型 / 夜型 等を網羅）
```

---

## Sprint 11：雑学・名言・ストーリーの差し込み

仕様書「機能 7: 雑学・名言・ストーリー差し込み」を実装。Done「セッション中・結果画面でミニコンテンツが差し込まれる。連続重複しない。ストーリーは順序通り。」

### 何が変わったか

- 新規画面はなし。**Training 画面のラウンド遷移**と **Completed 画面のインライン縦スタック**にミニコンテンツが差し込まれる。
- マスターデータ（`src/miniContent/master.ts`）は 26 件：knowledge 8 + history 4 + quote 8 + story 6 章。本文は 80 字前後で揃えてある。
- Training のラウンド遷移は **R2→R3 以降に最大 2 回**、雑学／名言のみ表示（ストーリーは出さない）。残時間 30 秒未満では出ない。
- Completed では**必ず 1 件**表示（雑学／名言／ストーリー、dismiss なし）。マスターデータが空という極端ケースのみ静的フォールバック（`fallback-default`）を表示。
- ストーリーは Completed 限定で順序通りに進む。3 セッション完走で第 1 章解放、それ以降は 1/3 の確率で次章。第 6 章（最終章）まで読んだら止まる。
- 同一セッション内では Training も Completed も同じ id を 2 回出さない（メモリ `sessionShown`）。セッション間の "緩い回避" は永続 `miniContent.recent`（FIFO 8 件）で行う。

### スキーマ拡張（破壊的変更なし）

`schemaVersion` は **2 のまま据え置き**。ルート直下に `miniContent` を 1 つ追加：

```jsonc
{
  "miniContent": {
    "recent": ["fact-eye-rod-cone", "quote-edison-success"], // 最大 8 件 FIFO
    "storyChapter": 1,                                        // 0..6
    "lastShownAt": "2026-04-25T15:00:00.000Z"                 // Completed 表示時刻
  }
}
```

`mergeWithDefaults` が欠損時に `{ recent: [], storyChapter: 0, lastShownAt: null }` で補完するため、Sprint 1〜10 のデータでも安全にロードできる。

### Sprint 11 動作確認手順

#### A. Training 中のラウンド遷移で雑学／名言が出る

1. `localStorage.removeItem('gaborquest:v1')` でリセット → リロード → オンボーディングを完了する
2. ホームから「トレーニングを始める」→ Training 画面で 1 回ターゲットを全部見つけて R1 → R2 へ。R1→R2 ではミニコンテンツは**出ない**
3. R2 のターゲットを全部見つけて R2 → R3 へ。**80px の TargetPreview スロットに「💡 雑学」または「" 名言」のカードが約 1.2 秒表示される**
4. 続けて R3 → R4 で 2 件目が出る（雑学／名言の混合プールから選ばれ、R2→R3 と同じ id は出ない）
5. R4 → R5 以降は出ない（1 セッション最大 2 回）

> 残り時間が 30 秒未満になっている遷移では出ない。タイマー警告（残り 30 秒 / あと 10 秒の Toast）と被らない仕組み。

#### B. Completed 画面で必ず 1 件出る

セッションを完走 or 中断するたびに、Completed 画面の縦スタックに **MiniContentCard が 1 行**入る（BadgeUnlockToast の直下、アクション群の直上）。

- 通常時：knowledge / history / quote のいずれか
- 中断時もカードは出る（仕様書「結果画面では 1 件のコンテンツが必ず表示される」を厳守）。ただし**中断時はストーリーを出さない**（達成感の伴わない章進行を避ける）

#### C. ストーリー進行を一気に確認

```js
// 3 セッション完走済みに偽装 → 4 回目の Completed で第 1 章を初出し
const data = JSON.parse(localStorage.getItem('gaborquest:v1'));
const today = new Date();
const iso = today.toISOString();
data.sessions = Array.from({length: 3}, (_, i) => ({
  id: `s${i}`,
  startedAt: iso,
  endedAt: iso,
  durationSec: 180,
  completed: true,
  level: 2,
  mode: 'auto',
  stats: { found: 12, incorrectTaps: 1, rounds: 2, accuracy: 0.92,
           score: 200, maxCombo: 5, fullCleared: false, elapsedSec: 180 },
}));
data.miniContent = { recent: [], storyChapter: 0, lastShownAt: null };
localStorage.setItem('gaborquest:v1', JSON.stringify(data));
location.reload();
// → 次にトレーニングを 1 回完走 → Completed に「📖 ストーリー Ch 1 / 6」が出る（必ず）
//   localStorage の miniContent.storyChapter が 0 → 1 に増える
```

```js
// 第 6 章直前に偽装 → 完結章を確認
const data = JSON.parse(localStorage.getItem('gaborquest:v1'));
data.miniContent = { recent: [], storyChapter: 5, lastShownAt: null };
localStorage.setItem('gaborquest:v1', JSON.stringify(data));
location.reload();
// → 1/3 の確率で「Ch 6 / 6」が出る。出たら下端に「（完）」が表示される
//   miniContent.storyChapter が 5 → 6 に増え、以後はストーリーが出なくなる
```

#### D. 同一セッション内重複なしの確認

DevTools コンソールで Network タブを開いておく。Training 中に R2→R3、R3→R4 で出たミニコンテンツの本文をメモして、Completed 画面の MiniContentCard の本文と**異なる**ことを確認。

> アサーション：26 件のマスターデータがあれば、1 セッションで R2→R3 / R3→R4 / Completed の 3 ピックは確実に異なる id になる。

#### E. プール枯渇時のフォールバック

```js
// マスターデータが空っぽという極端ケースは UI からは作れないので、ソースを直接編集して
// `MINI_CONTENTS = []` にして再ビルドし、Completed 画面を出す。
// → MiniContentCard に「目を大切に。今日もお疲れさまでした…」が出ること（FALLBACK_MINI_CONTENT）。
//   コンソールに「[GaborQuest miniContent] Completed pool is empty.」の警告が出る。
//   このパスは **本番運用では発火しない**（マスターデータ最低 26 件で予防）。
```

#### F. `prefers-reduced-motion: reduce` の挙動

DevTools → Rendering → Emulate CSS media feature → `prefers-reduced-motion: reduce` を ON。

- Training の MicroContentInline：フェード無効、即時出現／即時消滅。**ホールド 1.2 秒は変わらない**（情報の可達性を維持）
- Completed の MiniContentCard：フェード遅延（ストーリー第 1 章 / 第 6 章のみ）も無効。即時表示

#### G. 既存スプリント（Sprint 1〜10）の回帰確認

- ストリーク節目達成 + バッジ取得 + 新記録の同時発火でも、優先順位（StreakMilestone > LegendaryBadgeUnlock > NewRecord）が壊れていないこと。MiniContentCard はこの優先順位に**入らない**（インライン要素なので、オーバーレイと共存）。
- Training の R1→R2 では従来通り 1 秒のラウンド遷移、R2→R3 以降だけが 2 秒に伸びる

#### H. 単体テスト（コンテンツ選択ロジック）

```bash
npx tsx tests/select-mini-content.test.ts
# → 30 PASS が出る（マスターデータ件数 / pickForTraining が story を出さない /
#    pickForCompleted が sessionShown と被らない / pushRecent FIFO 8 / shouldAdvanceStory
#    の境界値 / fallback / 整合シミュレーション）
```

---

## Sprint 12 — ゲームモードのバリエーション（機能 9）

### A. 起動と初回マイグレーション

```bash
npm install   # 初回のみ
npm run dev   # http://127.0.0.1:5173/
```

Sprint 11 までの localStorage（v2）が残っている場合、起動時に v3 へ自動マイグレーションされる。手動確認は DevTools の Application → Local Storage で `gaborquest:v1` キーを開き、`schemaVersion: 3`、`bestScores: { A: {...}, B: {...}, C: {...} }`、`difficulties: { A, B, C }`、`modes: { currentMode, ... }` が並ぶことを確認。

### B. ゲームモード選択（受け入れ基準①）

ホーム → HomeNavTile「ゲームモード」をタップ → ModesScreen が開く。A / B / C の 3 枚の ModeCard が並ぶ。各カードで「このモードで始める」をタップ → DistanceCard 経由で Training に遷移。
`state.modes.currentMode` が選んだモードに更新される（DevTools で確認可）。

### C. モード A（ターゲット探し）— 既存挙動の保持

`currentMode = 'A'` で「このモードで始める」→ Sprint 1 / 2 と同じ Training 画面（ガボール格子からターゲット角度を探す）。スコアやベスト記録は `bestScores.A[level]` に書き込まれる。

### D. モード B（神経衰弱）

`currentMode = 'B'` で開始 → 4×4 = 16 カードがすべて裏向きで並ぶ。タップで 1 枚表向き、もう 1 枚タップしてペア一致なら matched に。3 ラウンド以上クリアで完了。`bestScores.B[level]` に保存。

### E. モード C（仲間はずれ）

`currentMode = 'C'` で開始 → 3×3 = 9 ガボールパッチ。1 つだけ向き or 周波数が違う「仲間はずれ」をタップ。Lv1-2 は 45° 差、Lv3-4 は 22.5° 差、Lv5 は同向き＋細かい cycles。`bestScores.C[level]` に保存。

a11y チェック：DevTools の Accessibility パネルで全 9 パッチの aria-label が「パッチ N、ガボール図形」になっていること（正解非露出）。

### F. 難易度・記録のモード独立保存（受け入れ基準②）

ホーム → DifficultyMiniRow で Lv 4 fixed に変更 → モード A の `difficulties.A.level = 4`。ModesScreen を開いてモード B カードを見ると、モード B のサマリーは Lv 2 auto のまま（独立保存）。
ベスト記録：`bestScores.A` のみ更新、B / C は空のまま。

### G. ストリーク・進捗・バッジのモード非依存（受け入れ基準③）

モード A → 完走 → モード B → 完走（同日）：ストリークは 1 のまま（同日 1 回ルール）。翌日にモード C で完走するとストリーク 2 に。
進捗ダッシュボード：A / B / C の sessions が全部合算されている。
バッジ score-200：A / B / C どのモードでも 200 点超えれば取得。

### H. テストランナー

```bash
npx tsx tests/migrate-v2-to-v3.test.ts   # 8 PASS
npx tsx tests/mode-bc.test.ts            # 10 PASS
npx tsx tests/evaluate-badges.test.ts    # 14 PASS（v3 対応版）
npx tsx tests/select-mini-content.test.ts  # 30 PASS
```

### I. ビルド・型チェック

```bash
npm run typecheck   # tsc -b、エラー 0
npm run build       # vite build、bundle 270 KB / gzip 86 KB
```

### J. 既存スプリント回帰

- Sprint 1 Training / Sprint 4 Completed / Sprint 5 Home / Sprint 7 Progress / Sprint 8 Streak / Sprint 9 Records / Sprint 10 Badges / Sprint 11 MiniContent すべてモード A 単独でも従来通り動作
- 演出優先順位（StreakMilestone > LegendaryBadgeUnlock > NewRecord）不変
- Sprint 11 の MicroContentInline / MiniContentCard 差し込みもモード非依存で動作

---

## Sprint 13 — 設定画面（機能 12）

### A. 起動

```bash
npm install   # 初回のみ
npm run dev   # http://127.0.0.1:5173/
# あるいは
npm run build && npm run preview   # http://127.0.0.1:4173/
```

`schemaVersion` は **3 のまま据え置き**（破壊的変更なし、Sprint 12 までの localStorage 互換）。Sprint 13 は既存の `state.settings` / `state.modes.durationsSec` / `state.difficulties` の各フィールドを **UI から書き込み可能** にしたのみ。

### B. ホームから設定画面へ（受け入れ基準①）

1. ホーム画面の「設定」HomeNavTile を押下（Sprint 5 で disabled-coming だったタイルが Sprint 13 で active）。
2. SettingsScreen が開き、6 つの Section が縦に並ぶ：
   - **通知**：3 Toggle（朝 / 夜 / ストリーク途切れ警告）— **disabled-coming**（Sprint 14 解放予定、押下しても切替わらない）
   - **トレーニング**：セッション時間（3/5/10 分の SegmentedControl）+ 難易度（DifficultySelector）+ StatusLine
   - **フィードバック**：効果音 Toggle / 触覚フィードバック Toggle
   - **外観**：カラーテーマ（システム / ライト / ダーク の SegmentedControl）
   - **使い方・情報**：使い方を見直す / 医療免責 / プライバシーポリシー / バージョン
   - **データ**：すべての記録をリセット（danger / icon-trash）

BackHeader の「←」または Esc / Backspace で Home に戻る。

### C. 設定変更が永続化される（受け入れ基準①+③）

各 Toggle / SegmentedControl / DifficultySelector を操作するたびに即時 `storage.save()` が走る。DevTools の Application → Local Storage で `gaborquest:v1` キーを開いて確認可能：

- 効果音 ON → `settings.sound = true`
- 触覚 OFF → `settings.haptics = false`
- カラーテーマ = ダーク → `settings.colorScheme = "dark"`、**かつ即時** `<html data-theme="dark">` 反映（DOM Inspector で確認）。「システム」を選ぶと `data-theme` 属性自体が外れ、`@media (prefers-color-scheme: …)` に従う。
- セッション時間 = 5 分 → `modes.durationsSec.A = 300`（screens.md §3.3.1 通り、`settings.sessionDurationSec` ではなくモード A 経由）。
- 難易度 = Lv 4 固定 → `difficulties.A.mode = "fixed"`、`difficulties.A.level = 4`。

リロードしてもすべて保持される（`mergeWithDefaults` 経由で復元）。

### D. データリセット（受け入れ基準②）

1. Section F の「すべての記録をリセット」を押下 → DataResetConfirmModal が表示。
2. タイトルは `--danger` 色 + `icon-alert-triangle`。本文には削除リストが**動的に**列挙される（例：「セッション履歴（24 セッション）」「連続記録（現在 12 日）」など、実数）。
3. 初期フォーカスは左の「キャンセル」（破壊的操作の誤押し防止）。Esc / モーダル外タップでもキャンセル相当。
4. 右の「リセットする」を押すと `storage.clear()` 実行 → 全 state を `buildDefaultState()` で初期化 → Home に遷移 → 5 秒間トースト「すべての記録をリセットしました。」表示。
5. リセット後の Home は fresh 状態（StreakDisplay = zero、HomeMicroStat = `—` / `0 回`）。
6. リロードすると、`onboarding.completedAt = null` に戻っているためオンボーディングが再表示される。

### E. 使い方を見直す → Onboarding 再表示

Section E「使い方を見直す」を押下すると Sprint 6 の OnboardingScreen が `from='settings'` で起動：

- Step 4 の右ボタンが **「はじめる」→「閉じる」** に切り替わる（screens.md §3.6.1）。
- Esc / 戻る / 「閉じる」ボタンでいずれも `Settings` 画面に戻る（Home には戻らない）。
- `onboarding.completedAt` は**上書きされない**（Sprint 6 §11 申し送り厳守）。
- `onboarding.lastShownAt` は再表示時に新しい ISO で更新される。

DevTools コンソールで永続化を確認：

```js
JSON.parse(localStorage.getItem('gaborquest:v1')).onboarding;
// completedAt は最初の完了時刻のまま、lastShownAt のみ更新されている
```

### F. 医療免責 / プライバシーポリシー Sheet

Section E の各項目 → BackHeader 付きの全画面シートが開く。「閉じる」Button または BackHeader の「←」/ Esc / 戻るで閉じる。フォーカストラップ付き。

### G. テストランナー

```bash
# 単体テスト（永続化 / リセットフロー / 設定変更ラウンドトリップ）
npx tsx tests/sprint13-settings.test.ts        # 8 PASS

# Playwright e2e（要 npm run preview / dev）
node tests/e2e-sprint13-smoke.mjs              # 8 PASS
node tests/e2e-sprint13-sheets.mjs             # 4 PASS

# 既存テスト（回帰確認）
npx tsx tests/migrate-v2-to-v3.test.ts         # 8 PASS（schemaVersion=3 据え置き）
npx tsx tests/mode-bc.test.ts                  # 10 PASS
npx tsx tests/evaluate-badges.test.ts          # 14 PASS
npx tsx tests/select-mini-content.test.ts      # 30 PASS
node tests/e2e-sprint11-smoke.mjs              # 11 PASS
node tests/e2e-sprint11-fullsession.mjs        # 通常 6 PASS（R2→R3 のタイミングで稀に flake、Sprint 12 から既存）
```

合計（Sprint 13 新規 + 既存）：単体 80+8 = **88 PASS**、e2e 11+6+8+4 = **29 PASS**、計 117 PASS。

### H. ビルド・型チェック

```bash
npm run typecheck   # tsc -b、エラー 0
npm run build       # vite build、bundle 298 KB / gzip 94 KB（Sprint 12 比 +28KB / +8KB）
```

### I. 既存スプリント回帰

- Sprint 1〜12 の全画面（Home / Training / Completed / Progress / Records / Badges / Modes / Onboarding）の挙動は不変。
- HomeNavTile は 4 タイル構成のまま。「設定」のみ disabled-coming → active に切替、他 3 タイル（ゲームモード / 進捗 / 実績）は Sprint 12 と同一表示。
- `state.settings.sessionDurationSec` は読み書きしないが値は温存（180 のまま）。Sprint 3 §3.2 規約厳守。
- 触覚フィードバック設定（Toggle）は Training 中の `navigator.vibrate` 呼び出しに反映される（Sprint 1 既存実装が `state.settings.haptics` を読む既存挙動）。

### J. DevTools での状態の確認 / 復元

```js
// 現在の保存内容
JSON.parse(localStorage.getItem('gaborquest:v1'));

// Sprint 13 で UI から書き込み可能になったフィールドを直接確認
const s = JSON.parse(localStorage.getItem('gaborquest:v1'));
console.log({
  sound: s.settings.sound,
  haptics: s.settings.haptics,
  colorScheme: s.settings.colorScheme,
  durationA: s.modes.durationsSec.A,
  difficultyA: s.difficulties.A,
});

// オンボーディングだけリセット（Sprint 6 既存手順）
const d = JSON.parse(localStorage.getItem('gaborquest:v1'));
d.onboarding = { completedAt: null, lastShownAt: null };
localStorage.setItem('gaborquest:v1', JSON.stringify(d));
location.reload();

// 全リセット（UI からのデータリセットと等価。テスト時のみ手動で）
localStorage.removeItem('gaborquest:v1');
location.reload();
```

---

## Sprint 14 — 推奨セッションリマインダー（機能 10）

### 概要

Sprint 13 で `disabled-coming` で先出しされていた SettingsScreen Section A「通知」を **active 化**。ブラウザの Notification API + `setTimeout` ベースで指定時刻に通知が届く。仕様書 機能 10 受け入れ基準：
- 設定した時刻に端末通知が届く
- 通知タップでアプリのトレーニング選択画面（Home）に直接遷移
- 通知をオフにしている間は通知が一切送信されない

### A. 通知許可フロー（double opt-in）

1. 初回起動 / リセット直後は `Notification.permission === "default"`。
2. SettingsScreen Section A の Toggle を ON にすると、まず **NotificationPermissionPromptModal**（事前説明モーダル）が表示される（直接 OS のネイティブダイアログを出さない）。
3. 「通知を許可」を押すと `Notification.requestPermission()` を呼び、OS のネイティブダイアログが出る。
   - `granted` → モーダル閉じる。Toggle を再度押すと即座に ON になり、`setTimeout` でスケジュール登録。
   - `denied` → モーダル閉じる。Toggle は OFF のまま、上端に NotificationDeniedBanner（warning）が出る。
   - `default`（OS ダイアログ閉じる）→ モーダル閉じる、何も変わらない。
4. ブラウザが Notification API 非対応（`window.Notification` が undefined）の場合、Section A 上端に NotificationUnsupportedBanner（info）が出る。

### B. 設定の保存場所

すべて `state.settings.notifications` 配下に additive 追加。`schemaVersion` は **3 のまま据え置き**（Sprint 12 / 13 規約踏襲）：

```js
state.settings.notifications: {
  morning: { enabled: false, time: "08:00" },     // 朝のリマインダー
  evening: { enabled: false, time: "21:00" },     // 夜のリマインダー
  streakReminder: { enabled: false, time: "22:00" }, // ストリーク途切れ警告（時刻固定）
  lastFiredAt: null,                               // 最後に発火した ISO8601
  permissionState: "default",                      // 派生キャッシュ（visibilitychange / focus で再評価）
}
```

### C. スケジューリングと「OFF で送信ゼロ」の二重防御

`useReminderScheduler` フック（`src/hooks/useReminderScheduler.ts`）が次の規約で動く：

- マウント時 / `notifications.{morning,evening,streakReminder}.enabled` または `time` または `permission` が変わるたびに `setTimeout` を再構築。
- 発火直前に **pre-fire check**：
  1. `Notification.permission === "granted"` を**ライブ再読**（OS 設定で取り消されていたらスキップ）
  2. `state.notifications.{name}.enabled === true`
  3. ストリーク警告のみ追加で `state.streak.lastTrainedDate !== TODAY`
- いずれかが満たされなければ `new Notification(...)` を作らない。
- 仕様書「通知をオフにしている間は通知が一切送信されない」を、setTimeout 解除 + pre-fire check の二重で保証。

### D. 通知タップで Home へ着地

通知の `onclick` ハンドラが `window.location` を `?from=reminder` 付きに書き換え、`gq-from-reminder` カスタムイベントを dispatch。App.tsx が拾って `fromReminder` を有効化し、HomeHeroCTA が以下の装飾レイヤーを 1 回だけ表示：

- 「リマインダーから来ました」チップ（`role="status" aria-live="polite"`）
- CTA Button の周りに 800ms のパルスリング（reduced-motion で `display: none`）
- MicroNote「設定したリマインダーで開きました…」

### E. ブラウザで確認するフロー

1. `npm run preview`（`http://127.0.0.1:4173/`）または `npm run dev`（`http://127.0.0.1:5173/`）。
2. オンボーディング → ホーム画面 → 「設定」タイル。
3. **通知 Section** に 3 つの Toggle が表示される（Sprint 13 にあった「準備中」サブピルは消えている）。
4. 朝のリマインダー Toggle を ON → PermissionPromptModal が出る。
   - キャンセル → Toggle OFF のまま。
   - 通知を許可 → ブラウザの OS ダイアログが出る（実ブラウザのみ、Playwright headless ではキャッシュに従う）。
5. permission === granted の状態で時刻ボタン（`8:00 ▸`）を押すと `<input type="time">` のネイティブピッカーが開く（モバイルでは OS native time picker、PC では小さなドロップダウン）。
6. 「テスト通知を送る」ボタンが granted のときのみ active。押すと即座に通知が出る（ブラウザ実機 / OS 設定でアプリ通知を許可済みの環境のみ）。
7. URL に `?from=reminder` を付けて開くと、Home に「リマインダーから来ました」チップが表示される。

### F. テスト

```bash
# 単体（Sprint 14 新規）
npx tsx tests/sprint14-reminders.test.ts        # 19 PASS（schema / merge / reminderTime / passesPreFireCheck）

# e2e（Sprint 14 新規、preview 4173 起動が必要）
node tests/e2e-sprint14-smoke.mjs               # 8 PASS（permission flow / time-input change / OFF 永続化 / from=reminder チップ）

# 既存テスト（回帰）— すべて PASS
npx tsx tests/sprint13-settings.test.ts         # 8 PASS
npx tsx tests/migrate-v2-to-v3.test.ts          # 8 PASS
npx tsx tests/evaluate-badges.test.ts           # 14 PASS
npx tsx tests/select-mini-content.test.ts       # 30 PASS
npx tsx tests/mode-bc.test.ts                   # 10 PASS
node tests/e2e-sprint13-smoke.mjs               # 8 PASS
node tests/e2e-sprint13-sheets.mjs              # 4 PASS（Sprint 14 で active 化されたため Section A 検証は更新済み）
```

合計（Sprint 14 新規 + 既存）：単体 88+19 = **107 PASS**、e2e 25+8+4 = **37 PASS**、計 144 PASS（sprint11 系は dev mode を要求するため preview 経由ではスキップ）。

### G. ビルド・型チェック

```bash
npm run typecheck   # エラー 0
npm run build       # vite build、Sprint 14 で 89 KB CSS / 311 KB JS（Sprint 13 比 +0 KB CSS / +13 KB JS）
```

### H. 既存スプリント回帰

- Sprint 1〜13 の全画面・全動線は不変。
- HomeNavTile / Section A 以外の Section（B トレーニング / C フィードバック / D 外観 / E 使い方・情報 / F データ）は Sprint 13 と同一構造。
- リセットフロー：`storage.clear()` → `buildDefaultState()` で `notifications` も既定値（全 OFF / 既定時刻）に戻る。`Notification.permission` 自体は OS 管理のため変わらないが、state では全 OFF になっているのでリマインダーは出ない（一致状態）。

### I. DevTools での状態確認

```js
// 通知設定の現状
const s = JSON.parse(localStorage.getItem('gaborquest:v1'));
console.log(s.settings.notifications);

// 朝のリマインダーを直接 ON にする（Notification.permission === "granted" 必須）
const d = JSON.parse(localStorage.getItem('gaborquest:v1'));
d.settings.notifications.morning.enabled = true;
d.settings.notifications.morning.time = '07:30';
d.settings.notifications.permissionState = 'granted';
localStorage.setItem('gaborquest:v1', JSON.stringify(d));
location.reload();

// ?from=reminder の Home 装飾を確認
location.href = '/?from=reminder';
```

### J. 既知の制約

- Service Worker / Push API は本スプリント外。タブを閉じた状態では setTimeout が破棄されるため通知は出ない。
- iOS Safari は PWA インストールしないと許可ダイアログが正しく動かないことがある。NotificationDeniedBanner の文言で案内のみ。
- ヘッドレス Playwright の `Notification.permission` は denied 初期化のため、e2e では permission flow の最終 ON 動作は localStorage 直編集 + force-focus でカバー。


## Sprint 15 — 広告タイマー（機能 13）

Sprint 4 で先行実装済みの `bumpAdTimer`（累積 15 分でフラグ立ち、剰余引き継ぎ、!show ガード）を **UI 層から観察・消費できる仕組み** に統合した。具体的には：

1. **起動時のフラグ消費フロー**：`state.adTimer.showAdOnNextLaunch === true` のとき、`Onboarding 完了後・Home 到達前` に `AdPlaceholderScreen`（フルスクリーンのダミー広告画面）を挟み、「広告を閉じる」/ Esc で `consumeAdFlag` を実行 → `showAdOnNextLaunch=false` を永続化 → Home へ遷移。
2. **デバッグ可視化（opt-in）**：SettingsScreen の最下段に Section G「開発者向け表示」を追加。`?dev=1` URL クエリ または `localStorage.gq:dev = "1"` で表示される。`AdTimerStatusCard` で累積秒・残り時間・フラグ状態（○/●、文字、色の3重表現）・最終リセット時刻を読み出せる。3 つのテスト操作（フラグを立てる / 累積をリセット / 開発者モード OFF）を備える。

`schemaVersion` は 3 のまま据え置き（破壊的変更なし、Sprint 14 までの localStorage と完全互換）。

### Sprint 15 で追加された主要ファイル

```
src/storage/session-record.ts  — consumeAdFlag(StoredAdTimer): StoredAdTimer を追加
src/session/devMode.ts         — isDevModeEnabled / persistDevMode / disableDevMode
src/screens/AdPlaceholderScreen.tsx + .css
src/ui/AdTimerStatusCard.tsx + .css
tests/sprint15-ad-timer.test.ts (19 cases)
tests/e2e-sprint15-smoke.mjs   (10 cases)
```

App.tsx の Screen union に `'ad-placeholder'` を追加、起動時 useState lazy initialiser でフラグを判定、Onboarding 完了直後にも `handleOnboardingComplete` から再評価。SettingsScreen に Section G + ConfirmModal (info バリアント) + Toast (info × 3) を追加。

### 動作確認手順

#### A. フラグ立て → 次回起動 → 消費の本筋を確認

```bash
npm run preview  # http://127.0.0.1:4173 でアプリ起動
```

1. `?dev=1` 付きで起動：`http://127.0.0.1:4173/?dev=1`
2. オンボーディングをスキップ → Home → 「設定」HomeNavTile 押下
3. 最下段までスクロールして「開発者向け表示」Section G を確認（AdTimerStatusCard が「累積使用 0:00 / 15:00」「次回広告フラグ ○ オフ」「最終リセット まだなし」を表示）
4. 「テスト用：今すぐフラグを立てる」を押下 → ConfirmModal「次回広告フラグを立てますか？」→「実行する」
5. Toast「次回起動時に広告 placeholder が表示されます。」が 5 秒表示
6. AdTimerStatusCard が「次回広告フラグ ● オン」「最終リセット M月D日 H:mm」に更新
7. **アプリをリロード**：`location.reload()` または ⌘R
8. AdPlaceholderScreen が Home の代わりに表示される（dashed border AdSlot + 中央テキスト「広告（ダミー）」+ 下端 CTA「広告を閉じる」+ MicroNote）
9. 「広告を閉じる」ボタン押下 → Home に遷移
10. 設定 → 開発者向け表示 → AdTimerStatusCard が「次回広告フラグ ○ オフ」に戻る（消費完了）
11. **もう一度リロード** → Home が直接出る（再表示なし、同一起動内 1 回ルール）

#### B. Esc キーでも閉じれることを確認

A の手順 6 まで実施後、リロードして AdPlaceholderScreen を表示 → キーボードの Esc キーを押す → Home に遷移。

#### C. 累積リセット

1. `?dev=1` で Settings → Section G → 「テスト用：累積をリセット」
2. ConfirmModal「広告タイマーをリセットしますか？」→「実行する」
3. Toast「広告タイマーをリセットしました。」
4. AdTimerStatusCard が `0:00 / 15:00` / `○ オフ` / `まだなし` に戻る

#### D. 開発者モード OFF

1. `?dev=1` で Settings → Section G → 「開発者モード OFF」
2. Toast「開発者モードをオフにしました。」
3. Section G「開発者向け表示」が DOM から消え、URL から `?dev=1` がストリップされる
4. リロードしても Section G は出ない

#### E. 累積 15 分の自然到達（DevTools コンソールから）

トレーニングを 15 分実プレイするのは現実的でないため、`bumpAdTimer` を直接呼んで状態を作る：

```js
// 14:30 まで累積させる（フラグはまだ立たない）
const s = JSON.parse(localStorage.getItem('gaborquest:v1'));
s.adTimer.accumulatedSec = 870;
s.adTimer.showAdOnNextLaunch = false;
localStorage.setItem('gaborquest:v1', JSON.stringify(s));
location.reload();
// → Home が普通に出る。Settings → Section G で 14:30 / 15:00 確認

// その後 1 セッション完了する（or accumulatedSec を直接 901 にする）
const s2 = JSON.parse(localStorage.getItem('gaborquest:v1'));
s2.adTimer.accumulatedSec = 901;
s2.adTimer.showAdOnNextLaunch = false;
localStorage.setItem('gaborquest:v1', JSON.stringify(s2));
// この時点で：bumpAdTimer のシミュレーションをするには次のセッション完走が
// 必要。または直接フラグを立てる：
const s3 = JSON.parse(localStorage.getItem('gaborquest:v1'));
s3.adTimer.accumulatedSec = 1;          // 901 を 900 で引いた剰余 1
s3.adTimer.showAdOnNextLaunch = true;
s3.adTimer.lastResetAt = new Date().toISOString();
localStorage.setItem('gaborquest:v1', JSON.stringify(s3));
location.reload();
// → AdPlaceholderScreen が出る → 「広告を閉じる」 → Home
// → リロード後の Section G で「累積 0:01 / 15:00」「フラグ オフ」を確認
//   （剰余 1 sec が引き継がれている）
```

### Sprint 15 のテスト

```bash
# 単体テスト（Sprint 15 新規）
npx tsx tests/sprint15-ad-timer.test.ts   # 19 PASS

# e2e（Sprint 15 新規、preview 4173 起動が必要）
npm run preview &
sleep 3
node tests/e2e-sprint15-smoke.mjs         # 10 PASS

# Sprint 1〜14 リグレッション
for t in tests/*.test.ts; do npx tsx "$t"; done
node tests/e2e-sprint13-smoke.mjs
node tests/e2e-sprint13-sheets.mjs
node tests/e2e-sprint14-smoke.mjs
```

合計（Sprint 15 新規 + 既存）：単体 107+19 = **126 PASS**、e2e 37+10 = **47 PASS**、計 173 PASS（sprint11 系は dev mode を要求するため preview 経由ではスキップ）。

### Sprint 15 のビルドサイズ

```
npm run build     # vite build、Sprint 15 で 92.0 KB CSS / 317.1 KB JS
                  # （Sprint 14 比 +3 KB CSS / +6 KB JS — AdPlaceholder + AdTimerStatusCard 追加分）
```

### 既知の制約 / Sprint 16 への申し送り

- **広告本体は Sprint 16**：30 秒カウントダウン / 自動閉じる / 「次は広告です」事前メッセージ / ロード失敗 UX / 実広告 SDK 組み込みはすべて Sprint 16 のスコープ。Sprint 15 の AdPlaceholderScreen は Sprint 16 で**全面置換される前提**。MicroNote「Sprint 15 ではすぐ閉じれます。Sprint 16 で 30 秒固定に置き換え。」を残しているのはそのため。
- **`?dev=1` の永続化**：一度 `?dev=1` で起動すると `localStorage.gq:dev = "1"` が書き込まれ、以降のリロードで URL からクエリを外しても Section G が表示され続ける（ワークフローを途切れさせないため）。明示的にオフにするには Section G の「開発者モード OFF」を押すか、devtools で `localStorage.removeItem('gq:dev')`。
- **ガボール領域中性グレー**（system.md §0）：本スプリックの画面ではガボール領域が出てこないため発動しない。回帰として既存スプリント（Training）の中性グレーは変更ゼロ。
- **トレーニング・Completed・Home に累積秒を一切表示しない**（screens.md §7）：仕様書「広告タイミングへのクレーム率10%未満」を最大優先。可視化は Section G「開発者向け表示」のみ（opt-in）。

---

## Sprint 16 — 広告画面 / 体験（機能 14）

仕様書最後のスプリック。Sprint 15 で骨格だけ用意した `AdPlaceholderScreen` を、6 状態の状態機械を持つ `AdScreen` に**全面置換**し、`AdProvider` インターフェース + `DummyAdProvider` 実装による広告 SDK の差し替え点を完成させた。

### 状態機械（6 状態）

```
pre-roll(1.5s) ─→ loading ─→ loading-slow(spinner)
                          ─→ playing(30s ± skip) ─→ completed(300ms) → consumeAdFlag → Home
                          ─→ load-failed(1.5s) ─→ Home（フラグ維持、再試行）
                          ─→ load-timeout(1.5s) ─→ Home（フラグ維持、再試行）
```

- **不変条件**：`consumeAdFlag` は **`playing → completed` 経路のみ**呼ばれる。`load-failed` / `load-timeout` ではフラグ維持（仕様書「広告のロード失敗時はホーム画面に遷移し、フラグは維持される」直接対応）。
- 5 秒経過で AdSkipButton が enabled に。Esc キーは `playing >= 5s` または `load-failed/timeout` で AdSkipButton / 「ホームに戻る」と等価。
- pre-roll（1500ms 固定）= 仕様書「1〜2 秒」の中央。「次は広告です（30 秒）」を表示している裏で `provider.load()` を並行実行。
- `loading` → 5 秒経過 → `loading-slow`（スピナー出現）→ 5 秒経過 → `load-timeout`（合計 10 秒）。

### AdProvider 抽象境界

```
src/ad/AdProvider.ts          # interface AdProvider + AdProviderEvent + AdSimMode
src/ad/DummyAdProvider.ts     # Sprint 16 のテスト用実装（4 モード）
src/ad/getAdProvider.ts       # Provider 選定（本番切替コメント付き）
```

- UI 層（`AdScreen`）は `AdProvider` インターフェースのみ参照。具象実装に依存しない。
- 本番リリース時は `src/ad/RealAdProvider.ts` を新規追加して `getAdProvider()` の if-branch を有効化するだけで切替可能。UI 層は無変更（screens.md §16.1）。

### DummyAdProvider のシミュレーションモード

| `?adsim=` クエリ / `localStorage.gaborquest:adsim` | 挙動 |
|---|---|
| `ok`（デフォルト） | 800ms 後に `loaded` → 30 秒 playback → completed |
| `slow` | 7000ms 後に `loaded`（5 秒スレッショルド超え → loading-slow を経由） |
| `fail` | 1500ms 後に `error` → load-failed |
| `timeout` | 何も発火しない → 10 秒タイムアウト → load-timeout |

URL クエリ `?adsim=*` が `localStorage` より優先（一時オーバーライド用、screens.md §7.6）。

### Sprint 16 で追加 / 変更されたファイル

```
src/ad/AdProvider.ts
src/ad/DummyAdProvider.ts
src/ad/getAdProvider.ts
src/screens/AdScreen.tsx + .css         (AdPlaceholderScreen 全面置換)
src/ui/MicroAdNoticeRow.tsx + .css
src/ui/AdProgressTrack.tsx + .css
src/ui/AdSkipButton.tsx + .css
src/ui/AdLoadingSpinner.tsx + .css
src/ui/AdResultStatusRow.tsx + .css
src/ui/icons.tsx                        (MegaphoneIcon 追加)
src/storage/schema.ts                   (StoredAdResult / adLastResult 追加, schemaVersion 据え置き 3)
src/storage/session-record.ts           (recordAdResult 追加)
src/storage/merge.ts                    (mergeAdLastResult)
src/storage/index.ts                    (新 export)
src/App.tsx                             (AdScreen 配線、4 つの adsim ハンドラ)
src/screens/SettingsScreen.tsx          (Section G 拡張：AdResultStatusRow + 4 アクション + 3 ConfirmModal)
tests/sprint16-ad-provider.test.ts      (20 cases NEW)
tests/e2e-sprint16-smoke.mjs            (7 cases NEW)
tests/e2e-sprint15-smoke.mjs            (Sprint 16 の AdScreen 期待に更新)
```

削除：`src/screens/AdPlaceholderScreen.tsx` + `.css`（Sprint 16 で全面置換）。

### 動作確認手順

#### A. 通常完了パス（adsim=ok）

```bash
npm run preview  # http://127.0.0.1:4173

# 1. 設定 → ?dev=1 で Section G を出す
# 2. 「テスト用：今すぐフラグを立てる」→ ConfirmModal → 「実行する」
# 3. localStorage の adTimer.showAdOnNextLaunch === true を確認
# 4. リロード（http://127.0.0.1:4173）
# 5. 「次は広告です（30 秒）」が 1.5 秒表示される（pre-roll）
# 6. 800ms 後に loaded、playing 状態に遷移（dummy ad のグラデーション + AdProgressTrack + AdSkipButton 表示）
# 7. 5 秒経過まで AdSkipButton は disabled「スキップ（あと N 秒）」、5 秒以降 enabled「スキップ」
# 8. 30 秒経過で completed（300ms チェック演出）→ Home
# 9. localStorage で adTimer.showAdOnNextLaunch=false / adLastResult.result='completed' を確認
```

スキップ：5 秒以降に AdSkipButton 押下 → completed → Home（同じく consumeAdFlag）。

#### B. ロード失敗パス（adsim=fail）

```bash
# 1. ?adsim=fail で起動 (フラグ true 状態で)
# 2. pre-roll → 1.5 秒の事前案内 → load-failed（icon-alert-triangle + 「広告を表示できませんでした」）
# 3. 1.5 秒後に Home へ自動遷移、または「ホームに戻る」Button で即時遷移
# 4. localStorage で adTimer.showAdOnNextLaunch=true 維持 / adLastResult.result='failed' を確認
# 5. 再度起動 → AdScreen が再表示される（再試行）
```

#### C. ロードタイムアウトパス（adsim=timeout）

```bash
# 1. ?adsim=timeout で起動
# 2. pre-roll → loading（5 秒）→ loading-slow（5 秒、AdLoadingSpinner 表示）→ load-timeout
# 3. 1.5 秒後に Home / 「ホームに戻る」で即時遷移
# 4. localStorage で adTimer.showAdOnNextLaunch=true 維持 / adLastResult.result='timeout' を確認
```

#### D. 低速ロード（adsim=slow）

```bash
# 1. ?adsim=slow で起動
# 2. pre-roll → loading（5 秒）→ loading-slow（AdLoadingSpinner 出現）→ playing（30 秒）
# 3. 通常完了パスと同じく Home 遷移
```

#### E. Section G の Sprint 16 拡張

```bash
# 1. ?dev=1 で起動 → 設定 → 開発者向け表示
# 2. 「直近の広告結果」行：未表示 = 「まだなし」/ 視聴完了 / ロード失敗 / タイムアウト の 4 バリアント
# 3. 「テスト用：次回ロードを失敗にする」→ ConfirmModal → 「実行する」→ Toast
#    → localStorage.gaborquest:adsim = 'fail' に書き込まれる
# 4. 同様にタイムアウト / 低速も設定可能
# 5. 「テスト用：シミュレーション設定をクリア」→ ConfirmModal なし、即時 Toast
#    → localStorage.gaborquest:adsim が削除される
```

### Sprint 16 のテスト

```bash
# 単体テスト（Sprint 16 新規）
npx tsx tests/sprint16-ad-provider.test.ts   # 20 PASS

# e2e（Sprint 16 新規、preview 4173 起動が必要）
node tests/e2e-sprint16-smoke.mjs            # 7 PASS

# Sprint 1〜15 リグレッション（すべて PASS）
for t in tests/*.test.ts; do npx tsx "$t"; done
node tests/e2e-sprint13-smoke.mjs
node tests/e2e-sprint13-sheets.mjs
node tests/e2e-sprint14-smoke.mjs
node tests/e2e-sprint15-smoke.mjs            # 10 PASS（Sprint 16 の AdScreen 期待に更新済み）
```

合計（Sprint 16 新規 + 既存）：単体 **128 PASS**、e2e **41 PASS**、計 169 PASS（sprint11 系は dev mode を要求するため preview 経由ではスキップ）。

### Sprint 16 のビルドサイズ

```
npm run build     # vite build、Sprint 16 で 97.88 KB CSS / 331.42 KB JS
                  # （Sprint 15 比 +5.88 KB CSS / +14.32 KB JS — AdScreen / 5 新規 UI コンポーネント /
                  #  AdProvider 抽象層 / SettingsScreen 拡張分）
```

### 既知の制約 / 後続作業（仕様外）

- **実広告 SDK の本番組み込み**：`AdProvider` インターフェースと `DummyAdProvider` のみ実装。本番 SDK 同梱は事業判断後の別作業（screens.md §16.1）。
- **`gaborquest:adsim` の永続化**：localStorage キーは Section G「クリア」アクションで削除しない限り残る。本番ビルドで `DummyAdProvider` を含めない前提（`getAdProvider()` の if-branch を有効化したら、`localStorage.gaborquest:adsim` は無視される）。
- **`?from=reminder` との併用**：Sprint 14 の通知タップ装飾は AdScreen 経由でも維持される（screens.md §12.6）。
- **30 秒固定 / 5 秒スキップ固定**：Sprint 16 の DummyAdProvider 仕様。実 SDK 接続時はネットワーク仕様（IMA: 30s / Unity: 動的）に従い、`AdProvider.totalDurationSec` / `skipUnlockSec` を SDK が決定（インターフェースに既に readonly フィールドとして定義済み）。
- **ガボール領域中性グレー**（system.md §0）：本画面ではガボール領域なし → 影響ゼロ。Training の中性グレーは Sprint 1〜2 から変更ゼロ。

### 仕様書の全機能完成状況

Sprint 16 で仕様書 §機能1〜§機能16（全 16 機能）の Done を満たしました。広告 SDK の本番接続は事業判断 + `RealAdProvider.ts` 追加のみで本番リリース可能な状態。

