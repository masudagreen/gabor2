# GaborQuest コンポーネントカタログ

> Sprint 1 で初版を作成。後続スプリントで必要なコンポーネントを追加していく（破壊的変更は避ける）。
> 各コンポーネントは「目的」「アンカー」「サイズ」「状態」「アクセシビリティ」「使用箇所」で記述する。

---

## 一覧

| 名前 | 用途 | 初出スプリント |
|---|---|---|
| Button | 主要 CTA・副次操作 | 1 |
| IconButton | 円形/小型のアイコン操作（中断ボタン等） | 1 |
| Chip | 小さな状態表示（タイマー、残ターゲット数等） | 1 |
| GaborPatch | ガボール図形パッチ（タップ可能セル） | 1 |
| GaborGrid | ガボールパッチを並べるグリッド | 1 |
| TargetPreview | 探す対象のガボールを大きく見せる枠 | 1 |
| SessionHeader | トレーニング画面上部のステータスバー | 1 |
| ConfirmModal | 中断確認等のダイアログ | 1 |
| Toast | 一時的なフィードバック（ラウンドクリア等） | 1 |
| ProgressBar | タイマー残量等の線形ゲージ | 1 |
| StartCard | トレーニング起点カード（ホーム未実装中の代替起点） | 1 |
| DistanceCard | 推奨視距離の案内（セッション開始前のオーバーレイ） | 2 |
| DifficultyBadge | 現在の難易度を示す小さな表示（SessionHeader 内） | 2 |
| DifficultyTrack | 1〜5 の段階を点で示す小型インジケーター | 2 |
| DifficultyChangeToast | 次セッションで難易度が +1/-1 する旨の演出（Toast 拡張バリアント） | 2 |
| DifficultySelector | 自動 / 手動固定（Lv1〜5）の暫定 UI（Entry 画面） | 2 |
| Banner | 画面上部に出る非モーダルの状態バナー（StorageErrorBanner 等） | 3 |
| StatTile | 結果サマリー等で個々の指標を提示するタイル | 4 |
| ScoreHero | 獲得スコアを大きく見せる主役カード | 4 |
| ComparisonRow | 前回比を 1 行で示すバッジ風コンポーネント | 4 |
| NextDifficultyHint | 次セッション難易度を結果画面のインラインで通知（DifficultyChangeToast のインライン版） | 4 |
| BestScoreCelebrationBadge | スコア横に付く「ベスト更新！」のインラインバッジ | 4 |
| BestScoreCelebration | ベスト更新時の控えめなオーバーレイ演出（reduced-motion 対応必須） | 4 |
| HomeHeroCTA | ホーム画面の主役。「トレーニング開始」CTA と当日ステータスを束ねるカード（StartCard の Sprint 5 拡張） | 5 |
| StreakDisplay | 現在のストリーク日数を大きく見せる（ホーム画面の常設要素） | 5 |
| TodayStatusChip | 当日トレーニング済み / 未済を 1 チップで識別 | 5 |
| HomeNavTile | モード / 進捗 / 設定への導線タイル（disabled「準備中」も同コンポーネントで） | 5 |
| HomeMicroStat | ホームに置く小さな統計（ベスト・累計セッション数）。StatTile の sm バリアント想定 | 5 |
| DifficultyMiniRow | ホームから難易度をすばやく確認・変更する省スペース行（DifficultySelector の薄いラッパー） | 5 |
| OnboardingSlide | オンボーディング 1 画面分のレイアウト（メディア + タイトル + 本文） | 6 |
| StepIndicator | 多段ステップの現在位置を示す小さなドット列（オンボーディング 1/4 等） | 6 |
| OnboardingFooter | スキップ / 戻る / 進む（最終で「はじめる」）を束ねるフッター | 6 |
| DisclaimerCard | 医療免責など強調すべき注意文を囲うカード（OnboardingSlide 内に置ける） | 6 |
| BackHeader | 画面上部の「戻る」アイコン + タイトルの汎用ヘッダー（ProgressScreen 等の二次画面で使用） | 7 |
| StatBigTile | 累計統計を 3 つ並べる大型数値タイル（ProgressHeader 用、StatTile の lg 拡大版） | 7 |
| HeatmapStrip | 直近 N 日のトレーニング量をマス目で示すヒートマップ（GitHub コントリビューション風） | 7 |
| CalendarView | 月単位カレンダー（または直近 4 週間）。当日完了日にチェック、ストリーク起点・現在地をマーク | 7 |
| TrendChart | 難易度推移 + 平均正答率のラインチャート（SVG ラフ仕様、Generator 実装でライブラリ任せまたは軽量自前 SVG） | 7 |
| EmptyState | データなし状態の汎用コンポーネント（励まし文 + CTA、Sprint 9/10 でも再利用想定） | 7 |
| StreakMilestoneCelebration | ストリークが節目（7/14/30/50/100/365 日）に達した瞬間の祝福オーバーレイ演出（reduced-motion 対応必須） | 8 |
| StreakRestartCard | ストリークが途切れて再スタートした日の Completed 画面に出す、罪悪感を煽らない肯定的なメッセージカード | 8 |
| StreakRow | Completed 画面のインラインで「ストリーク N 日になりました」を控えめに伝える小さなカード（incremented / firstDay バリアント） | 8 |
| RecordsTable | 1 つの難易度に紐づく 3 指標（最高スコア / 最長コンボ / 最短全クリア）を 1 枚にまとめたカード（RecordsScreen で 5 難易度分並べる） | 9 |
| RecordCell | RecordsTable の 1 セル。1 つの指標を提示する小さな統計タイル（null は「──」） | 9 |
| NewRecordBadge | ScoreHero に重なる「新記録達成」インラインバッジ（Sprint 4 BestScoreCelebrationBadge を一般化、3 指標対応） | 9 |
| NewRecordCelebration | 新記録達成時の控えめなオーバーレイ演出（Sprint 4 BestScoreCelebration を一般化、3 指標対応） | 9 |
| BadgeCard | BadgesScreen の 1 個分カード。取得済み / 未取得 の 2 バリアント | 10 |
| BadgeGrid | BadgeCard を 3 列グリッドで並べる薄いラッパー | 10 |
| BadgeUnlockToast | Completed 画面のインラインでバッジ取得を告知する小さなカード（最大 3 個 + 「+N more」集約） | 10 |
| LegendaryBadgeUnlockCelebration | レジェンダリー（最高レアリティ）バッジ取得時のオーバーレイ演出（reduced-motion 対応必須、ストリーク系 legendary は対象外） | 10 |
| AchievementHeader | BadgesScreen の取得状況サマリー（「N / M 個取得」+ 進捗バー） | 10 |
| MicroContentInline | Training 中のラウンド遷移時に TargetPreview スロットへ 1.4 秒だけ差し込む雑学・名言ミニカード | 11 |
| MiniContentCard | Completed 画面のインライン雑学・名言カード（4 カテゴリ） | 11 |
| ModeCard | ModesScreen の各モードカード（A / B / C） | 12 |
| ModePreviewIllustration | ModeCard 内のモードプレビューイラスト | 12 |
| ModeBadge | モード識別用バッジ（A / B / C 文字 + ラベル） | 12 |
| ModeTabBar | RecordsScreen のモード切替タブ（WAI-ARIA tabs） | 12 |
| ModeStatusRow | ModeCard 内のモード状態行（Lv 表示 + 時間設定） | 12 |
| ModeBestRow | ModeCard 内のベストスコア表示行（モードに応じて単位文言を切替） | 12 |
| SettingsListItem | 設定画面の 1 行（ラベル + 任意のサブテキスト + Control）。toggle / segmented / navigation / value / danger / time-picker（Sprint 14 追加）の 6 バリアント | 13 |
| Toggle | ON/OFF を切替えるスイッチ UI（`role="switch"`）。設定画面の boolean 値専用 | 13 |
| SegmentedControl | 3〜5 個の排他的選択肢を横並び pill で提示（`role="radiogroup"`）。設定画面のセッション時間 / カラーテーマで使用 | 13 |
| NotificationPermissionPromptModal | 通知許可の事前説明モーダル（ConfirmModal の派生、double opt-in パターン） | 14 |

---

## Button

### 目的
主要操作 CTA、ダイアログのアクション。

### バリアント
- **primary**：背景 `--accent`、文字 `--bg-app` 上の高コントラスト色。CTA 用。
- **secondary**：背景 `--bg-surface-2`、ボーダー `--border-subtle`、文字 `--fg-primary`。
- **danger**：背景 `--danger-soft`、文字 `--danger`。中断確認の確定など。
- **ghost**：背景透明、文字 `--fg-secondary`。キャンセル等。

### サイズ
- **lg**：高さ 56px、`--text-body` 700、左右パディング `--space-5`、`--radius-md`。CTA 用。
- **md**：高さ 44px、`--text-label` 600、左右パディング `--space-4`、`--radius-md`。ダイアログ用。

### 状態
- default / hover / pressed / focus-visible（`outline 2px var(--accent)` + offset 2px） / disabled（`--fg-disabled`、不透明度 0.6）。
- pressed 時はトランジション `--motion-fast` で 0.97 倍にスケール。

### アクセシビリティ
- 必ずテキストラベルを持つ。アイコン併用時はアイコン自体を `aria-hidden="true"`。
- 最小ターゲット 44px。

### 使用箇所
- ConfirmModal の確定/キャンセル
- StartCard の「トレーニングを始める」CTA
- セッション完了画面の「もう一度」「ホームに戻る」（Sprint 1 簡易版でも使用）

---

## IconButton

### 目的
小さなアイコンだけのアクション（中断ボタン等）。

### サイズ
- 直径 40px、`--radius-circle`、内部アイコン 20px。
- タッチ判定は外側 +4px 拡張で 48px 確保。

### バリアント
- **subtle**：背景 `--bg-surface-2`、アイコン `--fg-secondary`。
- **danger-subtle**：背景 `--danger-soft`、アイコン `--danger`。

### 状態
- default / pressed（0.92 倍スケール）/ focus-visible / disabled。

### アクセシビリティ
- 必ず `aria-label` を持つ（例：「セッションを中断する」）。

### 使用箇所
- SessionHeader の中断ボタン（`danger-subtle`）。

---

## Chip

### 目的
状態を一目で示す小さなバッジ。タイマー・残ターゲット数・ラウンド表示など。

### サイズ
- 高さ 32px、左右パディング `--space-3`、`--radius-pill`、`--text-label`。
- アイコン併用時は左 16px アイコン + 6px 余白 + ラベル。

### バリアント
- **neutral**：背景 `--bg-surface-2`、文字 `--fg-primary`。タイマー・ラウンドの通常状態。
- **accent**：背景 `--accent-soft`、文字 `--accent`。残ターゲット数（強調用）。
- **warning**：背景 `--warning-soft`、文字 `--warning`。残時間 < 30秒、難易度低下表示。
- **success**：背景 `--success-soft`、文字 `--success`。難易度上昇表示。
- **info**（Sprint 2 で追加）：背景 `--info-soft`、文字 `--info`。推奨視距離やニュートラルな案内に。

### 状態
- default のみ（押下対象ではない）。

### アクセシビリティ
- 数値が動的に変わるチップ（タイマー・残ターゲット数）は `aria-label` を「残り 12 秒」「残り 3 個」のような自然文にする。
- 残ターゲット数チップは `aria-live="polite"`、タイマーは `aria-live="off"`（前述）。

### 使用箇所
- SessionHeader のタイマー、残ターゲット数、ラウンド数。

---

## GaborPatch

### 目的
ガボール図形 1 個を描画し、タップ可能な単位として扱うセル。トレーニング体験の中核。

### 構造
```
┌──────────────────────────────┐
│  [Canvas/SVG: gabor pattern] │  ← 中性グレー背景にサイン縞
│                              │
└──────────────────────────────┘
```

- 形状：正方形、`--radius-md`（角を丸めて目に優しく）。
- サイズ：64px〜96px（コンテナ幅から計算、§3.2 参照）。
- 描画：Canvas で sin(2π·f·(x·cosθ + y·sinθ)) × Gauss(x,y) を実装。Sprint 1 ではデフォルト難易度のみ（θ ∈ {0°,45°,90°,135°}、空間周波数固定、コントラスト固定）。
- 背景は `--bg-gabor-field`（`#808080`）。
- パッチの周囲には何もボーダーを描かない（縞の知覚を阻害する）。**選択状態のみ薄いリングを外側に描く**（パッチ画像本体には触れない）。

### 状態
| 状態 | 視覚 | 備考 |
|---|---|---|
| default | パッチ画像のみ | 選択前 |
| pressed（瞬間） | 外側に薄い `--accent-soft` リング 60ms | タップ感のみ |
| correct（正解で発見済） | 外側に `--success` リング 2px、上に `icon-check`（角に小さく）、パッチ全体を 60% に半透過 | タップ無効になる |
| incorrect-flash（不正解の瞬間） | 外側に `--danger` リング 2px、180ms でフェードアウト | パッチ自体は通常状態に戻る、再タップ可能（仕様：「中断されないが不正解として記録」） |
| disabled（ラウンド外） | 30% 半透過、タップ不可 | ラウンド遷移直後など |

### アクセシビリティ
- `role="button"`、`aria-pressed`（`correct` のとき true）。
- `aria-label="ガボール図形 1 番"` のような位置ベースのラベル。**「ターゲットと一致するか」をラベルに含めない**（ゲーム性を破壊する）。
- フォーカスリングはパッチの外側 2px に `--accent`、`outline-offset: 4px`。

### 使用箇所
- GaborGrid のセル
- TargetPreview にも同じ描画を使う（ただしタップ不可、サイズ大）

---

## GaborGrid

### 目的
複数の GaborPatch を均等に並べる。Sprint 1 では 4 列固定（デフォルト難易度）。

### レイアウト
- CSS Grid: `grid-template-columns: repeat(4, 1fr); gap: var(--space-2);`。
- 行数は配置するパッチ数に応じて自動（Sprint 1 は 5 行 = 20 パッチ）。
- 上下左右 `--space-3`（12px）の余白を持つラッパーに入る。
- 背景：`--bg-gabor-field`（コンテナ全体を中性グレーで満たし、パッチ間のすき間も同じ色）。

### 状態
- ロード中：パッチを `--bg-gabor-field` のままプレースホルダで描画（=何も描かない、目に優しい）。
- アクティブ：通常配置。

### アクセシビリティ
- `role="grid"`、各行 `role="row"`、各セル `role="gridcell"`。
- ただし「タップ操作」のシンプルさを優先し、グリッドナビゲーションを必須にはしない（タッチ前提）。

---

## TargetPreview

### 目的
「これと同じものを探してください」というターゲットガボールを表示する固定枠。

### レイアウト
- 横長カード：高さ 80px、左に GaborPatch（64×64px）、右に「ターゲット」というラベルと「残り 〇 個」の説明文。
- 背景 `--bg-surface`、ボーダー `--border-subtle`、`--radius-md`。
- 画面上部、SessionHeader の直下に固定（スクロールせず常時可視）。

### 状態
- default
- found-all（このラウンドの全ターゲットを発見）：薄い `--success` リングが一瞬光ってから次ラウンドのターゲットに切り替わる。

### アクセシビリティ
- `aria-label="ターゲット：このガボール図形と同じものを探してください"`。
- 「残り 〇 個」のテキストは `aria-live="polite"`。

---

## SessionHeader

### 目的
トレーニング画面の上部に常時表示するステータスバー。

### 構成（左から右）
1. 中断 IconButton（`danger-subtle`、`icon-close`）
2. ラウンド Chip（`neutral`、例：「ラウンド 2」）
3. タイマー Chip（`neutral`、例：「02:48」、残 30 秒以下で `warning` バリアントに切替）
4. 残ターゲット数 Chip（`accent`、例：「残り 4」）
5. （Sprint 2 から）DifficultyBadge（`info`、例：「Lv 2」）— **目立たせ過ぎない**ため右端 / 最小サイズで配置。狭幅では「ラウンド」Chip より先に省略候補となる（優先度：中断 > タイマー > 残ターゲット数 > 難易度 > ラウンド）。

### SessionHeader 狭幅優先度ルール（Sprint 2 評価で追記・しきい値更新）
SessionHeader が横方向にあふれない保証として、以下の規則を実装側は **必ず**守ること：

1. ヘッダーコンテナに `overflow-x: hidden` を設定し、子要素 ( IconButton / Chip / DifficultyBadge ) に `min-width: 0` を併用する。これによりどの幅でも右端のはみ出しが視覚的に発生しない（ただし優先度の低い要素はクリップされる可能性があるので 2 を併用）。`overflow-x` のみにすることで縦方向の focus-ring がクリップされない。
2. **`@media (max-width: 380px)`** で、ラウンド Chip ( `.chip.round-chip` ) を `display: none` にする。**しきい値は 360px ではなく 380px** とする。理由：iPhone X / 11 / 12 mini / 13 mini など 375px 幅デバイスを確実にカバーするため。Sprint 2 評価で 360px しきい値だと 375px 幅で 19px のオーバーフローが発生したため、380px に引き上げた。
3. それでも入りきらない場合（極端に小さい iframe 等）は、Chip 全体のサイズを `sm`（高さ 28px、`--text-caption`）に下げる選択肢を取る。Sprint 2 のモック実装では既に sm サイズを採用済み。
4. DifficultyBadge は省略しない：難易度が現在何で動いているかは仕様の柱情報であり、ラウンド数より優先する。

### レイアウト
- 横一列、高さ 56px、左右パディング `--space-4`、`safe-area-inset-top` を考慮した上余白。
- 背景は `--bg-app`（シェル色）。ガボール領域とは色で明確に分離。

### 細い ProgressBar（タイマー残量）
- SessionHeader のすぐ下に高さ 3px の ProgressBar を配置（Chip のテキストだけでなく長さでも残量を伝える）。
- 色：通常 `--accent`、残 30 秒以下で `--warning`、残 10 秒以下で `--danger`。
- アクセシビリティ：`role="progressbar"`、`aria-valuenow`/`min`/`max` を持つ。

---

## ConfirmModal

### 目的
破壊的・取り消せない操作の確認（中断・データリセット等）。

### 構造
- 全画面スクリム（`--bg-overlay`）+ 中央のカード（`--bg-surface`、`--radius-lg`、`--elev-2`）。
- カード幅：min(360px, 90vw)、内部パディング `--space-5`。
- 内容：タイトル（`--text-heading`）+ 本文（`--text-body`）+ アクション 2 つ（横並び、`gap: --space-3`）。

### 状態
- アクション領域：プライマリは右、副次（キャンセル）は左。中断確認では右が `danger`、左が `secondary`（GaborQuest 規約）。
- 開閉アニメ：スクリムは `--motion-base` でフェード、カードは `--motion-base` で `translateY(8px) → 0` + フェード。

### アクセシビリティ
- `role="dialog"`、`aria-modal="true"`、`aria-labelledby`/`aria-describedby` を必ず設定。
- フォーカストラップ。Esc キーで閉じる（モバイルでは戻る操作で閉じる）。
- 開いた瞬間に最初のフォーカスをキャンセル（左）に置く（破壊的選択を誤押しで実行させない）。

### 使用箇所
- セッション中断確認

---

## Toast

### 目的
画面遷移を伴わない短いフィードバック（「ラウンドクリア」「残り 30 秒」等）。

### 構造
- 画面下端に固定、`safe-area-inset-bottom + --space-4`。
- カード：高さ 48px、横幅は内容に応じる（左右 `--space-4`）、`--bg-surface`、`--radius-pill`、`--elev-2`。
- アイコン + テキスト。

### バリアント
- **info**（neutral）
- **success**（左ボーダー or アイコンが `--success`）
- **warning**
- **difficulty-up**（Sprint 2 で追加）：success バリアントを基調に、左に「↑ Lv N」のミニチップを置く。
- **difficulty-down**（Sprint 2 で追加）：warning バリアントを基調に、左に「↓ Lv N」のミニチップを置く。
- **difficulty-keep**（Sprint 2 で追加・評価で明確化）：**info バリアントを基調**に、左バンド・アイコン背景・Track オン色をすべて `--info` にする。`success` を流用しない（変化が無いことを「成功」と取り違えさせない）。

### 状態
- 出現：下から `--space-3` 分スライドアップ + フェード（`--motion-base`）。
- 滞在：1.6 秒。
- 消失：フェードアウト（`--motion-base`）。
- `prefers-reduced-motion: reduce` のときはフェードのみ・滞在 2.4 秒。

### アクセシビリティ
- `role="status"`、`aria-live="polite"`。
- 「ラウンドクリア」のように一瞬で消えるトーストでも、テキストはスクリーンリーダーに読まれる。

### 使用箇所
- ラウンドクリア通知
- 残時間警告（30秒・10秒）

---

## ProgressBar

### 目的
タイマー残量や進捗の線形ゲージ。

### サイズ
- 高さ：3px〜8px（用途に応じる）。
- 角丸：`--radius-pill`。
- 背景：`--bg-surface-2`、塗り：`--accent`（バリアントで `--warning` / `--danger` に変化）。

### アクセシビリティ
- `role="progressbar"`、`aria-valuenow`、`aria-valuemin="0"`、`aria-valuemax`、`aria-label`。

---

## StartCard

### 目的
Sprint 1 ではホーム画面が未実装のため、「トレーニング画面に到達する起点」として最低限のカードを用意する。Sprint 5 でホーム画面が完成すると本コンポーネントは廃止または再利用に切り替える。

### 構造
- 中央寄せのカード：幅 min(420px, 92vw)、`--bg-surface`、`--radius-lg`、`--elev-1`、内部パディング `--space-6`。
- 構成（Sprint 1 → 2 で順序を変えずに難易度セレクタを追加）：
  - アプリ名「GaborQuest」（`--text-title`）
  - 説明 1〜2 文（`--text-body`、`--fg-secondary`）：「ターゲットと同じガボール図形をタップして、3 分間で全て見つけよう」
  - **（Sprint 2 から）DifficultySelector** — 「自動」/ Lv1〜5 を選べる小さなチップ群。CTA の上に配置。
  - Primary Button（`lg`）：「トレーニングを始める」
  - 補足キャプション（`--text-caption`、`--fg-secondary`）：「画面から目を 30〜40cm 離してください」

### 状態
- default。
- （Sprint 2 から）`difficulty=auto` のとき DifficultySelector の「自動」チップが選択状態。`difficulty=fixed:N` のとき Lv N が選択状態。

### 使用箇所
- Sprint 1 / 2 のエントリ画面。

---

## DistanceCard（Sprint 2 で追加）

### 目的
セッション開始前に推奨視距離（30〜40cm）の目安を 1 度提示する案内オーバーレイ。仕様書 §機能2 の受け入れ基準「セッション開始時に推奨視距離の案内が 1 度は表示される」に対応。

### 表示タイミング
- Entry 画面で「トレーニングを始める」を押した直後、Training 画面に遷移する前に**全画面オーバーレイ**として 1 回だけ表示。
- 「OK / はじめる」または自動 3 秒経過のいずれかで閉じる（ユーザーがすぐ進みたい場合の自動進行も可）。
- セッション開始ごと（毎回）に出すか、初回のみかは Generator 側の状態保持次第だが、**仕様書「1度は」の最小要件として「初回起動セッション」では確実に出す**。Sprint 2 ではシンプルに「セッション開始のたびに表示」で実装可能（ユーザーが煩わしいと感じる場合は Sprint 13 の設定でオプトアウト）。

### 構造
- 全画面スクリム（`--bg-overlay`）+ 中央のカード（`--bg-surface`、`--radius-lg`、`--elev-2`）。
- カード幅：min(420px, 92vw)、内部パディング `--space-6`、`gap: --space-4`、テキスト中央寄せ。
- 構成（上から）：
  1. **視覚的ヘッダー**：簡素な絵（顔の横顔と画面、距離を示す矢印）または「30〜40cm」の大きな数値（`--text-display`、`--accent` 色）。**実機では SVG イラスト推奨。テキスト主体のフォールバックでも可**。
  2. タイトル（`--text-title`）：「目との距離は 30〜40cm」
  3. 説明（`--text-body`、`--fg-secondary`）：「肘を曲げて画面を持つと、ちょうどよい距離です。メガネ・コンタクトはふだん通りで OK。」
  4. アクション（縦積み）：
     - Primary Button（`md`）「はじめる」（autofocus）
     - **Ghost Button「あとで」**（Sprint 2 評価で必須化）：押下で **オートクローズタイマーをキャンセルし**、Entry に戻る。Esc 操作と同等の経路を**視覚的にも提示**することで、キーボード非利用者にも明示的なキャンセル経路を保証する。
  5. オートクローズの目視カウンタ（`--text-caption`、`--fg-secondary`）：「3 秒後に自動で開始します」（オプション。`prefers-reduced-motion: reduce` のときは無効化）。「あとで」または「はじめる」が押されたら**カウントダウンを停止する**（停止後はテキストを非表示）。

### 状態
- 出現：スクリム `--motion-base` でフェードイン、カード `translateY(8px) → 0` + フェード。
- 滞在：3 秒（オートクローズ ON 時）。
- 消失：`--motion-base` でフェード。
- `prefers-reduced-motion: reduce` のとき：オートクローズを無効化、ユーザー操作で閉じる。

### アクセシビリティ
- `role="dialog"`、`aria-modal="true"`、`aria-labelledby`（タイトル）、`aria-describedby`（説明）。
- フォーカストラップ。Esc / 戻るで閉じる（ただし「はじめる」と同等扱い、Training に進む）。
- オートクローズのカウントダウン文言は `aria-live="polite"` だが、毎秒の更新読み上げを避けるため、3→0 の節目だけ更新する。
- 色だけに頼らない：「30〜40cm」をテキストで明示、距離アイコンはあくまで補助。

### 使用箇所
- Entry → Training 遷移時のインタースティシャル。

### Sprint 2 での例外
- 仕様書「セッション開始時に 1 度は」を満たすため、毎回出すか・初回のみ出すかは Generator 判断。最小構成は「ローカルストレージにフラグを置き、初回のみ出す」で、**ただしユーザーが Entry の「視距離を確認」リンクを押したらいつでも再表示**できる導線を Entry に置く（Sprint 2 では Entry 画面の「画面から目を 30〜40cm 離してください」キャプションを押下可能なリンクにする）。

---

## DifficultyBadge（Sprint 2 で追加）

### 目的
現在のセッションの難易度レベルを SessionHeader 内に「目立たせ過ぎず」表示する。仕様書 §機能2 の「難易度レベルが複数存在し、空間周波数・コントラストが段階的に変化する」を、ユーザーがいつでも確認できるようにする。

### 構造
- Chip（`info` バリアント）の派生：高さ 28〜32px（SessionHeader が `sm` の場合 28px）、左右パディング `--space-3`、`--radius-pill`、`--text-label`。
- 構成：左側に小さな DifficultyTrack（**compact バリアント**：4px ドット / gap 3px、現在のレベル位置だけ塗り）、右側にラベル「Lv 2」、必要に応じて末尾に補助マーク「自動」「固定」。
- アクセント色は `--info`（青系）。**`--accent`（青緑、CTA 色）と区別**する。理由：CTA と難易度 UI の意味的衝突を避ける。

### バリアント
- **auto-on**：右端に小さい「自動」マーク（`--text-caption`、`--info`）を付加。例：`[•••○○ Lv 2 自動]`。
- **fixed**：右端に小さい「固定」マーク。例：`[•••○○ Lv 3 固定]`。

### 状態
- default のみ（押下不可）。タップしたら設定に飛ぶような将来拡張の余地はあるが、Sprint 2 ではタップ動作なし。
- 難易度がセッション開始時に変わった場合、Training 画面に入った瞬間にだけ脈動 1 回（`--motion-fast` × 1）。

### アクセシビリティ
- `aria-label="難易度レベル 2、自動調整中"` のような自然文。
- `aria-live="polite"` は不要（セッション中は変化しない）。

### 使用箇所
- SessionHeader 右端（ラウンド Chip より優先度低、狭幅では非表示）。

---

## DifficultyTrack（Sprint 2 で追加）

### 目的
1〜5 の難易度を 5 個の小さなドットで示す視覚インジケーター。**色を頼りに難易度の高低を判断させない**よう、位置・塗りつぶし数で表現する。

### 構造
- 横並びの 5 ドット。`--radius-circle`。
- 現在レベル以下のドットは `--info` 塗り、それより上は `--border-subtle` 塗り（中空）。
  - 例：Lv 3 → `● ● ● ○ ○`
- ベースラインに合わせて親要素のラベルと垂直中央揃え。

### サイズバリアント（Sprint 2 評価で追記）
DifficultyTrack には 2 つのサイズバリアントがあり、使用箇所により使い分ける：

| バリアント | ドット直径 | gap | 全幅（5 ドット） | 使用箇所 |
|---|---|---|---|---|
| **standard** | 6px | 4px | 46px | DifficultySelector の各チップ内（Entry 画面）。チップ自体が 56px 高なので余裕がある |
| **compact**  | 4px | 3px | 32px | DifficultyBadge（SessionHeader 内、28px 高）、DifficultyChangeToast 内。狭い帯域に Track + ラベル + デルタを横並びで収めるため |

> **規約**：`compact` バリアントは「Chip 高さ ≤ 32px の容器」または「他の要素と横一列で並ぶ Toast の中」でのみ使用すること。それ以外は `standard` を使う。実装側は `.track--compact` 等のサイズ修飾子で切替。

### バリアント（カラー）
- **info（標準）**：DifficultyBadge 内、Entry の DifficultySelector 内など。
- **success**（任意）：難易度上昇トースト内で「次回」を強調するときの一瞬の演出。
- **warning**（任意）：難易度低下トースト内。

### アクセシビリティ
- 装飾的要素として `aria-hidden="true"`。意味は親要素のテキストラベル（「Lv 2」）に持たせる。

### 使用箇所
- DifficultyBadge
- DifficultyChangeToast
- DifficultySelector の各チップの上部に小さく表示

---

## DifficultyChangeToast（Sprint 2 で追加、Toast の特殊バリアント）

### 目的
セッション結果が確定した直後に「次セッションで難易度が +1 / -1 / 維持」されることをユーザーに伝える。仕様書 §機能2「正答率 80% 以上維持で次セッション難易度+1、低下で -1 or 維持」に対応。

### 表示タイミング
- セッション完了画面（Sprint 4 で本格化）の表示と同時に、画面下端に出現。Sprint 2 では Completed 画面（仮置き）の上に Toast として出す。
- 滞在 2.4 秒（通常 Toast より長め。重要情報のため）。

### 構造（パターン別）

> **共通レイアウト規約（Sprint 2 評価で確定）**
> - 内部 flex は **横一列固定**。`[leading（icon + DifficultyTrack compact）] [body（title + sub、各 1 行）] [delta]` の 3 区画。
> - title / sub / delta すべて `white-space: nowrap`、はみ出しは `text-overflow: ellipsis`。**375px 幅で破綻しない短文**を採用すること（例：「次は Lv 3 へ！」→「次は Lv 3」）。
> - DifficultyTrack は `compact` バリアント（4px ドット / gap 3px）を使用。
> - Toast カード本体は `border-radius: var(--radius-md)`、最大幅 360px、画面内側余白を 16px ずつ確保。
> - 左バンド `::before`（4px 幅）でバリアント色を視覚化：up=`--success`、down=`--warning`、keep=`--info`。

**A: 難易度アップ**（success 系）
```
[↑ Lv3] 次のセッションは難易度が上がります  Lv 2 → Lv 3
```
- 左にミニ DifficultyTrack（success 色で次のレベルを点灯）+「↑」アイコン。
- 中央にメッセージ。
- 右に小さく「Lv 2 → Lv 3」（`--text-caption`、`--font-mono`）。

**B: 難易度ダウン**（warning 系）
```
[↓ Lv1] 次のセッションは少しやさしくなります  Lv 2 → Lv 1
```
- メッセージは罪悪感を煽らない柔らかい言い回し（「少しやさしく」）。

**C: 維持**（info 系、抑制目に）
- 表示頻度を下げるため、**前回も維持・前回上下があった場合のみ**表示。連続維持で毎回出さない。
- メッセージ例：「Lv 2 のまま続けましょう」+ サブ「続けることに価値があります」
- **左バンド / アイコン背景 / Track オン色は `--info`（青系）を使用**。Sprint 2 評価で「`success` を流用してはいけない」点が明確化された。実装上は `.toast.keep` クラスを独立させ、`up` クラスを再利用しないこと。
- 構造例：`[≡ ●●○○○] Lv 2 のまま続けましょう  Lv 2 → Lv 2`（左にミニ DifficultyTrack（compact、info 色）+ 横棒アイコン、中央メッセージ、右に旧 → 新）。

### 状態
- 出現・消失アニメは Toast 標準と同じ。
- `prefers-reduced-motion: reduce` のときはフェードのみ・滞在 3.6 秒。

### アクセシビリティ
- `role="status"`、`aria-live="polite"`、`aria-label="次のセッションは難易度が上がります。レベル 2 からレベル 3 へ。"` のように「方向 + 旧 → 新」を含む自然文。
- アイコン（↑↓）は `aria-hidden="true"`、意味は文字でも伝わるように。

### 使用箇所
- ~~Sprint 2 の Completed 画面（仮置き）の Toast。~~ Sprint 4 で **NextDifficultyHint**（インライン）に置き換えられた。
- 現状コードベース上は `src/ui/DifficultyChangeToast.tsx` が残っているが、Sprint 4 以降は**呼び出し箇所なし**。後続スプリント（例：Sprint 5 ホーム画面で「直近の難易度変動」を一時的に再告知したい等）で再利用する場合は、本ドキュメントを更新する。

---

## DifficultySelector（Sprint 2 で追加、暫定 UI）

### 目的
仕様書 §機能2 の受け入れ基準「設定画面で難易度の手動固定が可能」を、Sprint 13（設定画面）が来る前に満たすための**暫定 UI**。Entry 画面に置く。Sprint 13 で正式な設定画面に移植され、Entry からは「自動 / 固定中」のステータス表示のみが残る予定。

### 構造（横スクロール可、または 2 段組）

```
難易度
[ 自動 ]  [ Lv1 ]  [ Lv2 ]  [ Lv3 ]  [ Lv4 ]  [ Lv5 ]
 ●●●●●     ●○○○○    ●●○○○    ●●●○○    ●●●●○    ●●●●●
やさしい                                       エキスパート
```

- 上段：チップ群（横スクロール可、モバイル幅で折り返し許可）。各チップは Chip コンポーネントの `info` バリアントを基調。選択中は `info` の濃いトーン（背景 `--info`、文字 `--bg-app` 上の高コントラスト色 = `--fg-on-accent`）。
- 各チップの内部：上に小さい DifficultyTrack（5 ドット、レベル位置を塗り、「自動」のチップだけは 5 ドット全部塗り）、下に「自動」または「Lv N」ラベル。
- 「自動」と「Lv1〜5」は同じ親グループの単一選択（`role="radiogroup"`）。
- 下に「やさしい」「エキスパート」を両端に小さく（`--text-caption`、`--fg-secondary`）。

### サイズ
- チップ高さ：48px（タップ判定確保）、最小幅 56px、`--radius-md`。
- チップ間の `gap: --space-2`、横スクロール時はパディング両端 `--space-3`。

### 状態
- **default**（未選択）：Chip(info, 背景 `--info-soft`)。
- **selected**：背景 `--info`、文字 `--fg-on-accent`、`--elev-1`。`aria-checked="true"`。
- **focus-visible**：外側に `--accent` のフォーカスリング 2px。
- pressed：`scale(0.97)` 120ms。

### アクセシビリティ
- `role="radiogroup"` + `aria-label="難易度の選び方"`。
- 各チップ：`role="radio"`、`aria-checked`、矢印キーで移動可。
- 「自動」を選んだ瞬間、`aria-live="polite"` の領域で「難易度を自動調整に設定しました」と通知。
- ラベルは色だけに頼らない：選択中はチップ自身の塗りに加え、下に小さなチェックマーク（`icon-check`、`--fg-on-accent`）を付加。

### 振る舞い
- 「自動」を選択 → ローカル状態 `difficulty: auto` に保存（Sprint 3 で永続化）。次セッションで仕様書のルール（80% で +1、低下で -1）に従い計算した値を使う。
- 「Lv N」を選択 → ローカル状態 `difficulty: fixed-N` に保存。次セッションは固定値で開始。自動上下は適用しない。
- 選択は次セッションから反映（仕様書「変更は次セッションから反映される」に整合）。

### 使用箇所
- Entry 画面（Sprint 2 / Sprint 13 までの暫定）。
- Sprint 13 の設定画面に正式版を実装する時、本コンポーネントの定義をそのまま流用してよい。

---

## Banner（Sprint 3 で追加）

### 目的
画面上部に出る非モーダルの状態通知。**操作を阻害しない**前提で、ユーザーに環境的な状態（ストレージが使えない、データが破損したなど）を伝える。

> Sprint 3 の主たる利用は **StorageErrorBanner**（後述の `warning` バリアント＋特定文言）として Entry 画面に出る。後続スプリントで「オフライン中です」「広告のロードに失敗しました（Sprint 16）」など同種の通知が必要になったら、本コンポーネントを再利用する。

### 構造

```
┌─────────────────────────────────────────────┐
│ ⚠  保存データを読み込めませんでした。       │
│    これまでの記録は復元できません。         │  [×]
│    新しい記録は保存されます。               │
└─────────────────────────────────────────────┘
```

- カード：`--radius-md`、内部パディング `--space-4`、左右マージン `--space-4`、上下マージン `--space-3`。
- 構成：左にステータスアイコン（20px）、中央に文言（タイトル `--text-label` 600 + 本文 `--text-body`）、右上に閉じる IconButton（`subtle`、`icon-close`、20px）。
- 左側 4px の縦バーをバリアント色で描く（左ボーダーで実装、または `::before` の絶対配置で実装）。

### バリアント

| バリアント | 背景 | 左バー / アイコン色 | 用途 |
|---|---|---|---|
| **warning** | `--warning-soft` | `--warning` | ストレージ利用不可・データ破損など、ユーザー操作で改善可能な注意事項 |
| **info** | `--info-soft` | `--info` | 中立的な状態通知（オフライン中など、Sprint 16 以降で使うかも） |
| **danger** | `--danger-soft` | `--danger` | 重大なエラー（Sprint 3 では使わない） |

### サイズ
- 高さは内容により可変（最小 64px）。文言は **2〜3 行に収める** ことを推奨（長文はリンクで詳細ページに飛ばす）。

### 状態
- default のみ。出現時 `--motion-base` でフェードイン + `translateY(-4px) → 0`。
- 閉じる：押下で `--motion-base` フェードアウト → DOM から除去。

### アクセシビリティ
- `role="status"`、`aria-live="polite"`（モーダルではなく、フォーカスを奪わない）。
- 閉じる IconButton の `aria-label="このバナーを閉じる"`。
- アイコンは `aria-hidden="true"`（意味は文字で伝える）。
- 色だけに頼らない：必ずアイコン（`warning` なら `icon-alert-triangle`、`info` なら `icon-info`、`danger` なら `icon-alert-octagon`）と文言で意味を補強。
- フォーカス順序：ページ最上位（Entry の場合は StartCard より前、スキップリンクの直後）。
- ユーザーが閉じた後は再表示しない（同一起動セッション内）。永続化はしない（次回起動時に状態が解決していなければ再度出す）。

### 使用箇所
- **StorageErrorBanner**（Sprint 3）：Entry 画面の上部、`localStorage` 不可 or データ破損時。`warning` バリアント。
- 後続スプリントで再利用する場合は本ドキュメントに使用箇所を追記する。

---

## StatTile（Sprint 4 で追加）

### 目的
セッション結果サマリー等で、個々の指標（所要時間・発見数・正答率・不正解など）を等価な視覚密度で並べるためのタイル。後続スプリント（Sprint 7 進捗ダッシュボード、Sprint 9 ベスト記録一覧）でも再利用される想定。

### 構造

```
┌─────────────────┐
│ 🕐 所要時間      │  ← icon + label（--text-caption / --fg-secondary）
│                 │
│ 02:54           │  ← 大型数値（24px、--font-mono、tabular-nums）
└─────────────────┘
```

- 背景：`--bg-surface-2`（ScoreHero の `--bg-surface` と階層差をつける）。
- ボーダー：なし（`--bg-surface-2` 単体で識別可能）。
- 角丸：`--radius-md`。
- パディング：上下 `--space-3`、左右 `--space-4`。
- 高さ：96px（固定。グリッドで複数並んだ際の整列を担保）。
- 内部レイアウト：縦並び。上段にアイコン (20px、`--fg-secondary`) + ラベル (`--text-caption`、`--fg-secondary`) を横並び、下段に大型数値 (24px、`--font-mono`、`--fg-primary`) + 単位 (`--text-caption`、`--fg-secondary`) を bottom-align。

### サイズバリアント
- **md**（標準）：上記。Sprint 4 結果サマリーで使用。
- 将来：`sm`（高さ 64px、ホーム画面のミニ統計用）を Sprint 5 で追加する余地あり（Sprint 5 Designer 判断）。

### 状態
- default のみ。アニメーションなし。
- 値が `null` / 算出不能のとき：「—」（emダッシュ）を `--fg-secondary` 色で表示。

### アクセシビリティ
- `role="group"`、`aria-label="所要時間 2 分 54 秒"` のような自然文（数値はスクリーンリーダー向けに人間語化）。
- アイコンは `aria-hidden="true"`（意味は文字で伝える）。
- 数値だけが動的に変わる場合の `aria-live` は不要（結果サマリーは静的、Completed 画面表示時に固まる）。

### バリアント（カラー）
- **neutral**（標準）：背景 `--bg-surface-2`、文字 `--fg-primary`。
- 色だけに頼らないため、特定の指標に色付けはしない（Sprint 1〜3 では正答率を `--success` で塗っていたが、Sprint 4 から StatTile では塗らない方針。達成感は ScoreHero / BestScoreCelebration に集約）。

### 使用箇所
- Sprint 4 Completed 画面の指標グリッド（4 つを 2×2 で並べる）。
- Sprint 7 進捗ダッシュボードでの累計値表示（候補）。
- Sprint 9 ベスト記録一覧での難易度別記録表示（候補）。

---

## ScoreHero（Sprint 4 で追加）

### 目的
結果サマリー画面で「獲得スコア」を最も目立たせる主役カード。視線が最初に行く位置に置く。

### 構造

```
┌───────────────────────────┐
│                           │
│  スコア                    │  ← --text-label / --fg-secondary
│                           │
│   248                     │  ← 大型数値（40px、--font-mono、--accent）
│                           │
│  [✦ ベスト更新！]          │  ← BestScoreCelebrationBadge（更新時のみ重ねる）
│                           │
└───────────────────────────┘
```

- 背景：`--bg-surface`、ボーダー `1px solid --border-subtle`、`--radius-lg`、内部パディング `--space-5`。
- 最小高：128px。
- 中央寄せ：`text-align: center`、要素間 `gap: --space-2`。
- 数値スタイル：40px、`--font-mono`、`font-variant-numeric: tabular-nums`、`--accent` 色、`font-weight: 700`。

### 状態
- **default**：通常表示。
- **best-updated**：右上に BestScoreCelebrationBadge が absolute 配置で重なる。

### アクセシビリティ
- `role="group"`、`aria-labelledby` でラベルと数値を結ぶ。
- スクリーンリーダーには「スコア 248、ベスト更新」のような自然文として読まれる。

### 使用箇所
- Sprint 4 Completed 画面（結果サマリーの主役）。

---

## ComparisonRow（Sprint 4 で追加）

### 目的
前回スコアとの差分（前回比）を 1 行で簡潔に示す。

### 構造

```
┌───────────────────────────┐
│ +18  ↑       前回スコア 230 │
└───────────────────────────┘
```

- 背景：`--bg-surface-2`、`--radius-md`、内部パディング `--space-3 --space-4`。
- 高さ：56px。
- 水平 flex、`justify-content: space-between`、`align-items: center`。
- 左：差分 (22px、`--font-mono`、tabular-nums) + 矢印アイコン（22px）。
- 右：「前回スコア N」（`--text-caption`、`--fg-secondary`、`--font-mono` の数値）。

### バリアント

| バリアント | 矢印 | 差分テキスト色 | 文言例 |
|---|---|---|---|
| **up** | ↑ | `--success` | `+18` |
| **down** | ↓ | `--warning` | `−12` |
| **same** | `=`（横線） | `--fg-secondary` | `±0` |

色だけに頼らないため、矢印アイコン + 符号文字（`+` / `−` / `±`）を必ず併用。

### 状態
- default のみ（出現時は親の Completed 画面と一緒にフェードイン）。

### アクセシビリティ
- `role="group"`、`aria-label="前回より 18 点上、前回スコア 230"` のような自然文。
- 矢印アイコンは `aria-hidden="true"`。

### 使用箇所
- Sprint 4 Completed 画面（ScoreHero と StatTile グリッドの下）。
- Sprint 7 進捗ダッシュボードでの「先週比」「先月比」表示にも応用候補。

---

## NextDifficultyHint（Sprint 4 で追加、DifficultyChangeToast のインライン版）

### 目的
次セッションの難易度変化を、Toast ではなく**結果サマリー画面のインラインで**落ち着いて伝える。Sprint 2 で導入した DifficultyChangeToast の意味論を引き継ぎつつ、消えずに残るバッジ化する。

### 構造

```
┌───────────────────────────────────┐
│ ●●●○○ ↑  次は Lv 3 へ      Lv 2 → Lv 3 │
│         正答率 80% 達成              │
└───────────────────────────────────┘
```

- 水平 flex、`--radius-md`、左 4px のバンド（バリアント色、`::before` で実装）、内部パディング `--space-3 --space-4`、高さ 64px、フル幅。
- 構成（左→右、3 区画）：
  1. **leading**：DifficultyTrack（compact バリアント、4px ドット）+ アイコン（↑ / ↓ / `=`、24px、バリアント色背景の円形）。
  2. **body**：title「次は Lv 3 へ」（`--text-label`、`--fg-primary`、太字）+ sub「正答率 80% 達成」（`--text-caption`、`--fg-secondary`）。
  3. **delta**：「Lv 2 → Lv 3」（`--font-mono`、`--text-caption`、`--bg-surface-2` の pill）。

### バリアント

| バリアント | 左バンド色 | 背景 | アイコン | 用途 |
|---|---|---|---|---|
| **up** | `--success` | `--success-soft` | `↑` | 難易度が上がる |
| **down** | `--warning` | `--warning-soft` | `↓` | 難易度が下がる（罪悪感を煽らない文言） |
| **keep** | `--info` | `--info-soft` | `=` | 維持（連続維持の場合は表示頻度を抑制） |

DifficultyChangeToast と同じ意味論。**`--success` と `--info` の区別を厳守**（Sprint 2 評価で確認された規約）。

### 状態
- default のみ。アニメーションなし。Completed 画面と一緒にフェードイン。

### アクセシビリティ
- `role="status"`、`aria-live="polite"`。
- `aria-label="次のセッションは難易度が上がります。レベル 2 からレベル 3 へ。正答率 80 パーセント。"` のような自然文。
- 矢印・トラックは `aria-hidden="true"`、意味は文字で伝える。

### 使用箇所
- Sprint 4 Completed 画面。
- DifficultyChangeToast との共存規約（同時に出さない）は `screens.md (sprint-4) §3.7` を参照。

---

## BestScoreCelebrationBadge（Sprint 4 で追加、インライン）

### 目的
ScoreHero 内に控えめに付くベスト更新通知バッジ。

### 構造

```
[✦ ベスト更新！]
```

- 横長 pill：高さ 28px、左右パディング `--space-3`、`--radius-pill`。
- 背景：`--accent-soft`、文字 `--accent`、フォント `--text-caption` 600。
- 左に星アイコン（14px、`--accent`）。

### バリアント
- **bestUpdated**：「ベスト更新！」（`bestScore.value !== null` で更新時）
- **firstBest**：「初ベスト！」（`bestScore.value === null` の初回時）

### 状態
- 表示時：`prefers-reduced-motion: reduce` でない場合、星アイコンが 320ms かけて 1 回転（`--motion-slow`）+ pill 全体が 80ms スケール 0.92→1.0。
- `prefers-reduced-motion: reduce`：即座にスタティック表示（回転なし）。

### アクセシビリティ
- `role="status"`、`aria-live="polite"`。
- 自然文「ベストスコアを更新しました」を `aria-label` に持つ。
- 色だけに頼らない：必ずテキスト「ベスト更新！」を含む。

### 使用箇所
- Sprint 4 ScoreHero の右上に absolute 配置。
- Sprint 9 で同様の演出を再利用予定（難易度別ベスト更新時）。

---

## BestScoreCelebration（Sprint 4 で追加、オーバーレイ演出）

### 目的
ベストスコア更新時の祝福を、ガボールアプリの基本思想（system.md §0「動きは最小限・短く」）に沿った形で控えめに提示する。**画面シェイク・大きなフラッシュ・全画面パーティクルは禁止**。

### 構造

- Completed 画面の上に position: fixed で重なる軽量レイヤー。
- 中央に縦並び：
  1. 大きな星アイコン（80px、`--accent`、円形のソフトリング背景 `--accent-soft` 直径 120px）
  2. 「ベスト更新！」または「初ベスト！」テキスト（`--text-title`、`--fg-primary`）
  3. 「245 → 268」（`--text-label`、`--fg-secondary`、`--font-mono`、tabular-nums）
- 周囲に**最大 6 個の小さな円**（直径 6〜10px、`--accent-soft` または `--accent`）が中央から外側に最大 ±32px 移動しつつフェード。**ガボール領域は本画面に存在しないが、視覚負荷を抑える基本思想を守る**。
- 背景：薄いスクリム `rgba(0,0,0,0.30)`（ダーク）/ `rgba(255,255,255,0.40)`（ライト）。Completed 画面の指標は背後で薄ら見えてよい。

### タイミング

| フェーズ | 時間 | 内容 |
|---|---|---|
| 0.0s | 開始 | スクリム + 中央要素フェードイン開始 |
| 0.4s | ピーク | 星と文字が完全可視、円が外側へフェードしながら移動 |
| 1.2s | 維持 | 0.8 秒間ホールド |
| 1.5s | 終了 | フェードアウト → DOM 除去 |

合計 1.2〜1.5 秒。`--motion-base` / `--motion-slow` を組み合わせて構成。

### `prefers-reduced-motion: reduce` 対応（必須）

- 中央要素：フェード・回転を無効、即座にスタティック表示 → 1.5 秒滞在 → 即時消滅（フェードなし）。
- 周囲の小さな円：**そもそも描画しない**（移動を含むため）。
- スクリム：即時表示・即時消滅。

### アクセシビリティ

- `role="status"`、`aria-live="polite"`。
- aria-label「ベストスコアを更新しました。新しいスコア 268、これまでのベスト 245。」
- フォーカスは奪わない（Completed 画面のタイトルが既にフォーカスを持っている）。
- 演出中もユーザーが「もう一度」を押せる：押下を検知したら演出を即時終了して Training に進む。
- 色だけに頼らない：星アイコン + 「ベスト更新！」テキスト + 旧→新の数値で意味を冗長化。
- 音：Sprint 4 では出さない（Sprint 13 の設定で本格化）。

### 振る舞いの規約

- 表示は**ベスト更新時のみ**。スコアが既存ベストと同点・以下の場合は出さない。
- 中断時は出さない（公正な比較ではないため §screens.md §7.5）。
- 同一セッション内で 2 回以上発火しない（演出疲れ防止）。

### 使用箇所
- Sprint 4 Completed 画面（ベスト更新時のみ）。
- Sprint 9 でも難易度別ベスト更新時に再利用予定（Sprint 9 Designer の判断で文言を「Lv 3 ベスト更新！」のように拡張可能）。

---

## HomeHeroCTA（Sprint 5 で追加、StartCard の置き換え）

### 目的
Sprint 5 で **Sprint 1〜4 の暫定 Entry 画面（StartCard）を置き換える**正式なホーム画面の主役。仕様書 §機能15 の「大きなトレーニング開始 CTA」「当日トレーニング済み/未済の視覚識別」「ストリーク・直近のベスト/累計の確認」を 1 つのカードに集約する。

### 構造

```
┌───────────────────────────────────────┐
│ [TodayStatusChip: 今日まだです 0/1]    │  ← 上端、左寄せ
│                                       │
│   今日のトレーニングを始めよう          │  ← --text-title
│   3 分で OK・続けることが力になります   │  ← --text-body / --fg-secondary
│                                       │
│ ┌───────────────────────────────────┐ │
│ │       トレーニングを始める          │ │  ← Primary Button (lg)、フル幅 64px
│ └───────────────────────────────────┘ │
│                                       │
│  Lv 2 ・ 自動調整中  [変更]            │  ← DifficultyMiniRow（小さく）
└───────────────────────────────────────┘
```

- 背景：`--bg-surface`、ボーダー `1px solid --border-subtle`、`--radius-lg`、`--elev-1`。
- 内部パディング：上下 `--space-5`、左右 `--space-5`、モバイル幅では左右 `--space-4`。
- 横幅：`width: min(420px, 100%)`、ホーム画面の縦スタックで中央寄せ。
- 内部 gap：`--space-4`（タイトル・CTA・難易度行の間）。

### バリアント

| バリアント | 想定状況 | 視覚差分 |
|---|---|---|
| **fresh** | 初回起動・未トレーニング | TodayStatusChip(`未済`)、文言「はじめてのトレーニングを始めよう」 |
| **untrained-today** | 当日まだ | TodayStatusChip(`未済`)、文言「今日のトレーニングを始めよう」 |
| **completed-today** | 当日完了済み | TodayStatusChip(`済`)、文言「今日のトレーニングは完了！」、CTA は **Secondary** に変化（「もう一度やる」）。**色だけに頼らず、CTA ラベルで完了状態を伝える** |

> CTA をバリアントごとに `Primary → Secondary` に変える設計は意図的。完了済みの日にも追加トレーニングは可能だが、「強い CTA で次を促す」必要はないため Secondary で十分。Sprint 5 評価で「完了後にも Primary が点滅していると圧が強い」フィードバックを避けるための先手対応。

### 状態
- default / pressed / focus-visible / hover：内部の Button 仕様に従う（HomeHeroCTA 自体はクリック対象ではなく、CTA Button が実際の押下対象）。
- `prefers-reduced-motion: reduce` 時：祝福系のアニメーションを止める（後述）。

### `completed-today` バリアントの軽い演出（任意）
- 当日トレーニング完了直後に Completed 画面 → ホームに戻ったとき、TodayStatusChip(`済`) が `--motion-base` でフェードイン + 0.92→1.0 のミニスケールアップ（1 回限り）。
- セッションをまたいだ起動では演出なし（既に完了済みであることが既知）。

### アクセシビリティ
- `role="region"`、`aria-labelledby` でカード内タイトルを参照。
- CTA Button は `Button` コンポーネント仕様を継承（`aria-label="トレーニングを始める"` 相当）。
- TodayStatusChip / DifficultyMiniRow はそれぞれ独立したアクセシビリティ責務を持つ。

### 使用箇所
- ホーム画面（Sprint 5 以降）。Sprint 1〜4 の StartCard はこの実装で置換される。

### StartCard との関係
- StartCard は Sprint 5 をもって**ホーム経路から廃止**。コンポーネント定義自体は残しておく（テストや将来の onboarding スクリーンなどで再利用可能性があるため、削除はしない）。
- Sprint 1〜4 の Entry 画面 (`/`) はホーム画面 (`/`) に統合され、URL は同じ。Generator は実装でルーティングを差し替える。

---

## StreakDisplay（Sprint 5 で追加）

### 目的
仕様書 §機能5（Sprint 8 で本格実装）の前提として、「現在のストリーク日数」を**ホーム画面の目立つ位置に常時表示**する UI を Sprint 5 で先行用意する。Sprint 5 時点では値は暫定（読み出すフィールドが未確定なら 0 表示でフォールバック）。

### 構造

```
┌───────────────────────────────────┐
│  🔥                                │  ← アイコン（焚火 / 36px）
│  7                  日              │  ← 大きな数値 + 単位
│  連続トレーニング中                  │  ← サブテキスト
└───────────────────────────────────┘
```

- 背景：`--bg-surface`、`--radius-lg`、`--border-subtle` 1px、`--elev-0`（影なし、目に優しい）。
- 内部パディング：上下 `--space-4`、左右 `--space-5`。
- 構成（横並び）：
  - 左：アイコン（円形バッジ、48px、背景 `--accent-soft`、アイコン `--accent`）。**炎アイコンの色は `--accent`（青緑）**で、いわゆる「燃える赤」は使わない。理由：本アプリの基本思想（低彩度・目に優しい）に反するため。アイコン形状で「ストリーク」と認識させる。
  - 中央：縦 2 段。上段に数値 (`--text-display`、`--font-mono`、`--fg-primary`、tabular-nums) + 単位「日」(`--text-label`、`--fg-secondary`)、下段にサブテキスト「連続トレーニング中」(`--text-caption`、`--fg-secondary`)。
  - 右：余白（または将来の「節目バッジ」用スペース、Sprint 8 で活用）。

### バリアント

| バリアント | 条件 | 視覚差分 |
|---|---|---|
| **active** | streak >= 1 | 上記の標準表示。 |
| **zero** | streak === 0（初回 or 途切れ後） | 数値「0」を `--fg-secondary` で控えめに表示、アイコン背景を `--accent-soft` から `--bg-surface-2` に、アイコン色を `--accent` から `--fg-secondary` に置き換え。サブテキストを「**今日からはじめよう**」（罪悪感を煽らない肯定文）に差し替え。**形状（炎アイコン・全体レイアウト）は active と同じ**。色を `--fg-secondary` に寄せる意図は「ストリーク 0 を視覚的に控えめに見せ、まだ何も達成していない状態であることを過度に主張しない」ため（罪悪感を煽らない設計の延長）。 |
| **milestone**（Sprint 8 で追加予定） | streak が 7 / 30 / 100 等の節目 | 右側にバッジ「7日達成！」を pill で添える。Sprint 5 ではプレースホルダ枠だけ確保。 |

### 状態
- default のみ。
- 値の変化（Sprint 8 で +1 する瞬間）には祝福演出が乗るが、Sprint 5 ではホーム画面のロード時の静的表示のみ。

### アクセシビリティ
- `role="group"`、`aria-label="連続トレーニング 7 日"`。zero 時は `aria-label="連続トレーニング 0 日。今日からはじめましょう"`。
- アイコンは `aria-hidden="true"`。意味は数値 + 単位「日」 + サブテキストで伝える（色だけに頼らない）。
- 数値が動的に変わる場合の `aria-live` はホーム画面では不要（起動時に確定済み）。

### 使用箇所
- ホーム画面（Sprint 5）。Sprint 8 のストリーク本格実装で表示ロジックが繋がるが、UI は Sprint 5 で確定。

### Sprint 5 における暫定実装ルール
- Sprint 3 で確立されたスキーマには `streak` フィールドが**まだ存在しない**。Sprint 5 では `mergeWithDefaults` に `streak: { current: 0, longest: 0, lastTrainedDate: null }` の既定値を**追加して構わない**（破壊的でない追加。`schemaVersion` は据え置き）。
- 値が読めなければ 0 表示。Sprint 8 で実際の +1 ロジックを実装する。

---

## TodayStatusChip（Sprint 5 で追加）

### 目的
仕様書 §機能15「当日トレーニング済み/未済の状態が視覚的に識別できる」を満たす最小単位。

### 構造

```
[ ✓ 今日完了 ]    または    [ ◯ 今日まだです ]
```

- Chip コンポーネントの派生。高さ 32px、左右パディング `--space-3`、`--radius-pill`、`--text-label`。
- 左に 16px のアイコン + 6px gap + ラベル。

### バリアント

| バリアント | 条件 | 背景 | 文字 / アイコン色 | アイコン | ラベル |
|---|---|---|---|---|---|
| **completed** | 当日 >= 1 セッション完了 | `--success-soft` | `--success` | `icon-check` | 今日完了 |
| **pending** | 当日未完了 | `--bg-surface-2` | `--fg-secondary` | `icon-circle`（中空丸） | 今日まだです |

色だけに頼らない：アイコン形状（チェック vs 中空丸）と文言（「完了」vs 「まだです」）の両方で区別。

### 状態
- default のみ。押下対象ではない（タップしても何も起きない）。

### アクセシビリティ
- `role="status"`、`aria-label="今日のトレーニング状況：完了"` または「未完了」。
- `aria-live="polite"`（セッション完了からホーム遷移時に読み上げ）。
- アイコンは `aria-hidden="true"`、意味は文字で伝える。

### 使用箇所
- HomeHeroCTA の上端。
- 将来：進捗ダッシュボード（Sprint 7）の当日カードでも再利用候補。

---

## HomeNavTile（Sprint 5 で追加）

### 目的
ホーム画面下部に並ぶ「モード」「進捗」「設定」への導線タイル。Sprint 5 時点では本物の遷移先がほぼ未実装のため、**ほとんどが disabled「準備中」**だが、UI は完成状態でリリースする（後続スプリントで disabled を外すだけ）。

### 構造

```
┌───────────────────┐
│  [icon]           │  ← 24px アイコン
│  ゲームモード       │  ← --text-label / --fg-primary
│  準備中             │  ← --text-caption / --fg-disabled（disabled 時のみ）
└───────────────────┘
```

- 背景：`--bg-surface-2`、`--radius-md`、内部パディング `--space-4`。
- 高さ：96px（StatTile と揃える）。
- 内部レイアウト：縦並び、`gap: --space-2`。
  - 上：アイコン円形バッジ（32px、背景透明、`--fg-secondary` のアイコン）。
  - 中：ラベル（`--text-label` 600）。
  - 下：サブラベル「準備中」（disabled 時のみ表示、`--text-caption`、`--fg-disabled`）。

### バリアント

| バリアント | 用途 | 状態 |
|---|---|---|
| **active** | 押下可能（Sprint 5 ではどれも該当しない） | 通常タップ可 |
| **disabled-coming** | 「準備中」（Sprint 12/7/13 の到来待ち） | `aria-disabled="true"`、`opacity: 0.5`、`cursor: not-allowed`、サブラベル「準備中」を表示。**`pointer-events: none` は使わない**：押下抑止は `onClick` ハンドラで `event.preventDefault()` する（フォーカス取得とスクリーンリーダー読み上げを保つため。`disabled-coming` 共通規約。詳細は本ファイル末尾「disabled-coming 共通規約」を参照） |

> **Sprint 4 で確立された disabled パターン（completed.html の「進捗を見る」）と完全に同じ規約**を採用。`disabled` 属性ではなく `aria-disabled="true"` を使い、`tabindex="0"` でフォーカスは取れるが押下は無効（`onClick` で `event.preventDefault()`）、`aria-describedby` で「Sprint N で実装予定」相当の説明を持たせる。

### 状態
- default / pressed / focus-visible / disabled-coming。
- pressed（active 時）：`scale(0.98)` 120ms。
- disabled-coming：active 化されるまでアニメーションしない。

### アクセシビリティ
- `role="link"` または `role="button"`（Generator 判断。本アプリは SPA なので `role="button"` + 内部ルーティングが現実的）。
- `aria-label="ゲームモード（準備中）"` のように disabled 状態をラベルに含める。
- フォーカスリングは外側 2px `--accent`、`outline-offset: 2px`。
- 色だけに頼らない：disabled は半透明 + 「準備中」テキスト + `aria-disabled` で表現。

### 各タイルの個別仕様（Sprint 5 時点）

| タイル | アイコン | ラベル | 状態 | 解放スプリント |
|---|---|---|---|---|
| ゲームモード | `icon-grid-3x3` | ゲームモード | disabled-coming | Sprint 12 |
| 進捗を見る | `icon-bar-chart-2` | 進捗を見る | disabled-coming | Sprint 7 |
| 設定 | `icon-settings` | 設定 | disabled-coming | Sprint 13 |

3 タイルを横並び（3 列グリッド）で配置。狭幅では 1 列（縦並び）にフォールバックさせず、**3 列固定**で文字を `--text-caption` に縮小する（Sprint 5 評価で挙動を確定）。

### 使用箇所
- ホーム画面下部（Sprint 5）。
- 後続スプリントで対応する画面が実装されるごとに、対応タイルを active に切り替える（Sprint 7 / 12 / 13）。

---

## HomeMicroStat（Sprint 5 で追加、StatTile の sm バリアント）

### 目的
ホーム画面で「ベストスコア」「累計セッション数」のような小さな統計を 1〜2 個並べる。Sprint 4 の StatTile は md（96px 高）だが、ホームでは情報密度を抑えたいため sm（高さ 64px）として定義する。

### 構造

```
┌─────────────────────────┐
│ ✦ ベスト                 │  ← 上段：アイコン + 短縮ラベル
│   248                   │  ← 下段：数値（+ 単位）
└─────────────────────────┘
```

- 背景：`--bg-surface-2`、`--radius-md`、内部パディング `--space-3 --space-4`。
- 高さ：72px（**Sprint 5 評価の M4 修正**：1 行レイアウトでは 375px / 360px でラベルが省略表示になり情報伝達が損なわれたため、2 段組に変更し高さを 64px → 72px に拡大）。
- レイアウト：縦 2 段（`flex-direction: column`、`justify-content: center`、`gap: 4px`）。
  - 上段：アイコン (14px、`--fg-secondary`) + **短縮ラベル**（`--text-caption` 12px、`--fg-secondary`、`gap: 6px`）。
  - 下段：数値 (`--font-mono`、tabular-nums、22px、`--fg-primary`) + 単位 (`--text-caption`、`--fg-secondary`、`align-items: baseline`、`gap: 2px`）。
- 値が `null` のとき：「—」（emダッシュ、`--fg-secondary`）。
- ラベル `text-overflow: ellipsis` は理論上はそのままだが、短縮ラベル採用により 360px でも実用上省略は発生しない。

### ラベル文言（短縮）

Sprint 5 評価の M4 修正により、**短縮ラベル**を正規とする（375px / 360px の物理幅で省略が発生しないことを優先）。完全形は `aria-label`（SR 用）のみで使う。

| バリアント | 視覚ラベル（短縮） | aria-label（完全形） |
|---|---|---|
| best-score | 「ベスト」 | 「ベストスコア 248」/ 値が null なら「ベストスコア 未記録」 |
| total-sessions | 「累計」 | 「累計セッション 12 回」 |

> **アイコン + 短縮ラベル**で意味が伝わる設計。アイコン形状（trophy / check-circle）が「何の数字か」を補助し、短縮ラベル「ベスト」「累計」+ 数値の組み合わせでユーザーに伝える。完全形ラベルは SR 経由で確実に読み上げられるため、視覚的省略によるアクセシビリティ低下はない。

### バリアント

- **best-score**：アイコン `icon-sparkle` または `icon-trophy`、視覚ラベル「ベスト」、値 `bestScore.value`、単位なし。
- **total-sessions**：アイコン `icon-check-circle`、視覚ラベル「累計」、値 `sessions.length`、単位「回」。

複数並べる際は **2 列グリッド**（`gap: --space-2`）。Sprint 5 では best-score と total-sessions の 2 つを並べる。

### 状態
- default のみ。アニメーションなし。

### アクセシビリティ
- `role="group"`、`aria-label="ベストスコア 248" / "累計セッション 12 回"`。
- アイコンは `aria-hidden="true"`。

### 使用箇所
- ホーム画面（Sprint 5）。HomeHeroCTA と HomeNavTile の間に配置。
- 将来：進捗ダッシュボード（Sprint 7）でも再利用可（Sprint 7 Designer 判断）。

---

## DifficultyMiniRow（Sprint 5 で追加、DifficultySelector の薄いラッパー）

### 目的
Sprint 2 で Entry 画面に置いていた DifficultySelector（チップ群）を、ホーム画面では**省スペースな 1 行表示**に縮約する。Sprint 13 で正式設定画面が来るまでの暫定。

### 構造

```
●●○○○  Lv 2  自動調整中  [変更 ▾]
```

- 高さ：40px、内部パディング `--space-2 --space-3`、`--radius-md`、背景 `--bg-surface`（HomeHeroCTA 内に置くため透明 or surface 同色）。
- 構成（横一列）：
  1. 左：DifficultyTrack（compact、4px ドット）。
  2. ラベル「Lv 2」（`--text-label`、`--fg-primary`）。
  3. ステータス「自動調整中」または「固定中」（`--text-caption`、`--fg-secondary`）。
  4. 右端：「変更」ボタン（ghost、`--text-caption`、`--fg-secondary`、押下で DifficultySelector を展開）。

### 振る舞い
- 「変更」を押すと**画面内 expand**（DifficultyMiniRow の下に Sprint 2 の DifficultySelector を展開）または**ボトムシート**で DifficultySelector を表示（Generator 判断、Sprint 5 の最小実装は inline expand で十分）。
- DifficultySelector の値変更は Sprint 2 と同じ振る舞い：「次セッションから反映」。

### 状態
- **collapsed**（既定）：1 行表示。
- **expanded**：直下に DifficultySelector を展開（既存コンポーネントをそのまま使用）。
- 「変更」ボタン focus-visible：外側 2px `--accent`。

### アクセシビリティ
- `role="group"`、`aria-label="現在の難易度：レベル 2、自動調整中"`。
- 「変更」ボタン：`aria-expanded="false"`（collapsed 時）/ `"true"`（expanded 時）、`aria-controls` で展開先を指す。
- 展開時、フォーカスは DifficultySelector の現選択チップに移す。

### 使用箇所
- ホーム画面の HomeHeroCTA 内（CTA Button の下）。
- Sprint 13 で本格設定画面に移行したら、ホームからは「Lv 2 自動」のステータス表示のみ残し、変更導線は設定画面に集約する想定。

---

## 命名・配置に関する規約（実装側への申し送り）

- コンポーネントの DOM/JSX のクラス名・ファイル名はパスカルケース（例：`GaborPatch`）。
- スタイルは CSS Variables（前章のトークン）を参照すること。直接色値を書かない。
- 表示文言（日本語）は将来の i18n を阻害しないよう、まとめて取り出せる形にしておくのが望ましい（Generator 判断、強制ではない）。

---

## disabled-coming 共通規約（Sprint 5 で確定）

「未実装機能の導線を **UI として先出し** するが、Sprint N まで押下無効にする」パターンを `disabled-coming` と呼ぶ。Sprint 4 の Completed 画面の「進捗を見る」ボタンで初出。Sprint 5 の HomeNavTile（モード / 進捗 / 設定）で 3 倍に増えたため、規約を本セクションで**一本化**する。

### 必須プロパティ

- `aria-disabled="true"`（`disabled` 属性は **使わない**：`disabled` だとフォーカスも取れずスクリーンリーダーも飛ばすため）
- `tabindex="0"`（フォーカス可達性を保つ）
- `aria-describedby`：「Sprint N で実装予定」相当の説明を `.vh`（visually hidden）で持たせる
- `aria-label` には「（準備中）」を含める：例 `aria-label="ゲームモード（準備中）"`

### 必須振る舞い

- **`pointer-events: none` は使わない**。押下抑止は **JS の `onClick` ハンドラで `event.preventDefault()`**（および必要なら `event.stopPropagation()`）で行う。
  - 理由：`pointer-events: none` を付けるとマウスホバー / focus-visible / active scale 演出も無効化される。また、CSS だけで押下を止めるとイベント自体が DOM に届かないため、テストで「押せないこと」を検証しづらくなる。
- キーボード（Enter / Space）も同様に `keydown` で `event.preventDefault()` する。
- `:hover` / `:focus-visible` の演出は通常通り出す（**フォーカスが「死んでいない」ことを視覚的に示す**ため）。

### 視覚プロパティ

- `opacity: 0.5`
- `cursor: not-allowed`
- ラベル直下にサブラベル「準備中」（`--text-caption`、`--fg-disabled`）

### 禁止事項

- `pointer-events: none` ❌
- `disabled` HTML 属性 ❌
- `tabindex="-1"` ❌（フォーカスから外すと「ナビゲーションの存在自体」が SR ユーザーに伝わらない）
- 色だけで disabled を表現すること ❌（必ずサブラベル「準備中」を出す）

### 解放されたとき

- `aria-disabled` を外し、`aria-describedby` を外し、`aria-label` の「（準備中）」を外す。
- `onClick` の `preventDefault` を外して通常のナビゲーションに戻す。
- サブラベル「準備中」を非表示。
- これだけで `active` バリアントに切り替わる（DOM 構造を変えなくて済む設計）。

### 該当コンポーネント

- HomeNavTile（Sprint 5、3 個）
- Completed 画面の「進捗を見る」ボタン（Sprint 4）
- HomeMicroStat（Sprint 5、押下無効だが視覚的には disabled-coming ではないため `aria-disabled` は付けない。本規約の対象外）
- StreakDisplay（同上、押下対象でないため対象外）

### Sprint 4 との後方整合性

Sprint 4 のモック（completed.html）で「進捗を見る」ボタンが `e.preventDefault()` で押下を止めているのは本規約に**整合**。もし `pointer-events: none` を入れていた箇所があれば、それは本規約により**削除する**（Sprint 5 評価で確認済み：Sprint 4 の Completed 画面実装は本規約と一致）。

---

## OnboardingSlide（Sprint 6 で追加）

### 目的
オンボーディングの 1 画面分（4 画面のうちのいずれか）を構成する標準レイアウト。**メディア（イラスト / 数値ヒーロー）+ タイトル + 本文**を縦積みで配置し、4 画面で構造を揃えることで「次へ進む」期待が安定する（学習負荷の低減）。

### 構造

```
┌─────────────────────────────────────┐
│                                     │
│         [media]                     │  ← 上部 40〜45% を占める視覚要素
│   （ガボールプレビュー / 数値ヒーロー │     画面内固定領域、中央寄せ
│     / 距離アイコン / 注意アイコン）   │
│                                     │
│   タイトル（--text-title）            │  ← 中央寄せ、最大 2 行
│                                     │
│   本文（--text-body / --fg-secondary）│  ← 中央寄せ、最大 4 行
│   ・キーワードは強調可                │
│                                     │
│   [DisclaimerCard など補助要素]       │  ← 任意。Step 4 の医療免責で使用
│                                     │
└─────────────────────────────────────┘
```

- 親コンテナ：`max-width: min(420px, 100%)`、画面中央に縦中心寄せ。
- 内部レイアウト：`display: flex; flex-direction: column; gap: var(--space-5);`。
- メディア領域の最小高：240px（縦画面 375×667 想定でファーストビュー上半分を支配）。
- パディング：上 `--space-6`、左右 `--space-5`、下 `--space-5`（フッターは別領域）。
- 背景：`--bg-app`（カード化しない。**全画面 1 枚仕様**で集中させる）。

### メディア領域の中身（画面ごとに異なる）

| Step | メディア種別 | 詳細 |
|---|---|---|
| 1 | **ガボールプレビュー** | 中性グレー（`--bg-gabor-field` = `#808080`）の正方形パネル（160×160px）、内部に SVG または Canvas でガボール（向き 45°、空間周波数中程度、コントラスト 0.7）を 1 つ描画。`--radius-md`、外側に `1px solid --gabor-field-border`。**この領域は絶対に色を変えない**（system.md §1.2 の絶対ルール）。 |
| 2 | **数値ヒーロー** | 「1日 3〜10分」を中央に大きく（`--text-display`、`--accent`、`--font-mono`）。下に補助テキスト「週 3〜5 回 / 最低 2〜4 週間」（`--text-label`、`--fg-secondary`）。**カウントアニメーションはしない**（reduced-motion 既定）。 |
| 3 | **距離アイコン** | 顔と画面・矢印の SVG 線画（120×120px、stroke 1.5px、`--fg-primary`）。下に「30〜40cm」を大きく（`--text-display`、`--accent`、`--font-mono`）。 |
| 4 | **注意アイコン** | 中央に円形の警告アイコン（80×80px、`--info` カラーの `icon-alert-triangle` を `--info-soft` の円形 120px 内に配置）。**`--danger` を使わない**理由：「眼科を否定する強い赤」ではなく「冷静な案内」として受け取らせるため。 |

### 状態
- default のみ（押下対象ではない）。
- 出現：親 OnboardingScreen のステップ切替時、`--motion-base` でフェードイン。`prefers-reduced-motion: reduce` のとき即時表示。
- 横方向のスライド演出は**しない**（視点を動かさない方針、system.md §5.4 演出の上限規約に整合）。

### アクセシビリティ
- ルート要素：`<section>` + `aria-labelledby="onboarding-title-N"`（タイトル要素を参照）。
- タイトル：`<h1>` または `<h2>`（OnboardingScreen の DOM 階層に応じる、Generator 判断）。
- メディア：装飾的（`role="img"` + `aria-label="..."`、または `aria-hidden="true"` でテキストで意味補完）。
- フォーカスは Slide 自体には当てない。タイトルがフォーカスを受ける（ステップ切替時に `tabIndex=-1` のタイトルへプログラム的にフォーカス、SR が読み上げる）。

### バリアント
- **standard**：Step 1〜3。メディア + タイトル + 本文。
- **with-disclaimer**：Step 4。本文に加えて DisclaimerCard を 1 枚埋める。

### 使用箇所
- Sprint 6 オンボーディング 4 画面すべて。
- 将来：設定画面からの「使い方を見直す」（Sprint 13）でも同じ構造を再利用。

---

## StepIndicator（Sprint 6 で追加）

### 目的
オンボーディングや任意の多段ステップで「現在位置 / 全体数」を非言語的に伝える。**進捗バーよりも目立たせず、しかし確実に位置を示す**ためのドット列。

### 構造

```
○○●○    （4 ステップの 3 番目）
```

- 横並びの N 個のドット（Sprint 6 では N=4）。
- ドット直径：8px、`--radius-circle`。間 gap：`--space-2`（8px）。
- 現在のステップ：塗り `--accent`、`width: 24px` の **横長ピル**（`--radius-pill`）に拡張。これにより「点」と「現在位置」が一目で区別できる（色だけに頼らない）。
- 過去のステップ：塗り `--accent-soft`、形状はドットのまま 8×8px。
- 未来のステップ：塗り `--border-subtle`、形状はドットのまま 8×8px。
- 全体高さ：8px。中央寄せ。

### サイズ
- 標準：上記。
- 小：ドット 6px、現在ピル 18px。Sprint 6 では使わないが将来用に予約。

### 状態
- default のみ。
- ステップ切替時：現在ピルが `--motion-base` で「直前ステップのドット位置 → 新位置」に slide する（横方向 transform）。`prefers-reduced-motion: reduce` のとき即時切替（アニメーションなし）。

### アクセシビリティ
- ルート：`<ol>`、`role="list"` または独自 role なし。
- 各ドット：`<li>`、`aria-current="step"`（現在のステップのみ）。
- 装飾的に見えても**意味があるため `aria-hidden` にしない**。SR への読み上げは別途タイトル直前に「ステップ 3／4」をテキスト併記する（`--text-caption`、`--fg-secondary`）。
- 視覚的な数字テキストとドットの**両方を提供**（色 + 形 + 数字の三重表現）。

### 使用箇所
- Sprint 6 オンボーディングのフッター上端（OnboardingFooter の上に配置）。
- 将来：他の多段フロー（例：Sprint 9 のベスト記録チュートリアル等）でも再利用可。

---

## OnboardingFooter（Sprint 6 で追加）

### 目的
オンボーディングの全画面共通で下部に置くナビゲーション。**スキップ / 戻る / 進む（最終で「はじめる」）** を一定の位置で提供し、画面間でフッター位置がブレないことで操作の予測性を高める。

### 構造

```
┌───────────────────────────────────────┐
│             ●●●○                       │  ← StepIndicator
│                                       │
│ [スキップ]                  [次へ →]    │  ← Step 1：戻るなし
│                                       │
└───────────────────────────────────────┘

┌───────────────────────────────────────┐
│             ●●●●                       │
│                                       │
│ [← 戻る]                  [はじめる]    │  ← Step 4：スキップなし、CTA は primary
│                                       │
└───────────────────────────────────────┘
```

- ルート：`<nav>`、`role="navigation"`、`aria-label="オンボーディング操作"`。
- 縦構造：上端に StepIndicator（中央寄せ）→ `--space-4` → 操作行。
- 操作行：`display: flex; justify-content: space-between; align-items: center;`、左右に最大 2 つのボタン。
- フッター高：可変（StepIndicator + 操作行 + パディング ≒ 96px）。
- パディング：左右 `--space-5`、上 `--space-4`、下 `max(--space-5, env(safe-area-inset-bottom))`。
- 背景：`--bg-app`（OnboardingSlide と同じ背景でフラットに）。

### ボタン配置ルール（ステップごと）

| Step | 左ボタン | 右ボタン |
|---|---|---|
| 1 | スキップ（ghost、`--text-label`、`--fg-secondary`） | 次へ →（secondary、`md`） |
| 2 | ← 戻る（ghost） | 次へ →（secondary、`md`） |
| 3 | ← 戻る（ghost） | 次へ →（secondary、`md`） |
| 4 | ← 戻る（ghost） | **はじめる**（primary、`lg`、フル幅相当の大きさ） |

> **規約**：
> - 「スキップ」は **Step 1 にのみ**置く。Step 2 以降では「戻る」が出るため、スキップを残すと操作が混乱する（過剰な離脱導線）。Step 2 以降のスキップは Esc キー / 端末戻る操作に集約し、視覚要素から外す。
> - 「次へ」と「はじめる」は**右側固定**。最終ステップの CTA だけ大型 / primary に切り替えることで、ユーザーに「ここがゴール」を明示する（CVR 向上）。
> - 進捗を視覚的に裏付けるため、StepIndicator は**常時可視**。フッターの上端に固定。

### 状態
- default / pressed / focus-visible：内部の Button / IconButton 仕様に従う。
- ステップ切替で左右ボタンのラベルが変わるが、**コンポーネント自体はマウントしたまま**（DOM 差し替えは最小、フォーカスのジャンプを避ける）。

### アクセシビリティ
- 各ボタンは Button コンポーネント仕様（`aria-label` 含む）を継承。
- 「次へ →」「← 戻る」のアイコンは `aria-hidden="true"`、意味はテキストで伝える。
- キーボードショートカット（OnboardingScreen 全体で扱う、本コンポーネントは描画のみ）：
  - `→` または `Enter`：次へ / はじめる
  - `←`：戻る（Step 2 以降）
  - `Esc`：オンボーディング全体を閉じる（= スキップして完了状態に進む）
- フォーカス順序：Step 切替後、**最初のフォーカスは「次へ」（または最終 Step では「はじめる」）に置く**。「戻る」よりも前進を優先するため。

### 使用箇所
- Sprint 6 オンボーディング 4 画面共通。
- 将来：設定画面からの「使い方を見直す」（Sprint 13）。Sprint 13 では「閉じる」ボタンを追加するか、Esc / 戻るで設定画面に戻る形を選択する（Sprint 13 Designer 判断）。

---

## DisclaimerCard（Sprint 6 で追加）

### 目的
医療免責のような**ユーザーに必ず認知させたい注意文**を、本文より一段強調して提示するカード。Sprint 6 では Step 4「医療免責」で使用。後続スプリント（Sprint 13 設定画面の「医療免責の再表示」）でも再利用する想定。

### 構造

```
┌───────────────────────────────────────┐
│ ⓘ  本アプリは医療機器ではありません      │  ← タイトル（--text-label 600）
│                                       │
│   視力改善を保証するものではなく、       │  ← 本文（--text-body）
│   眼科受診の代替にはなりません。         │
│   違和感や痛みがある場合は、利用を中止し  │
│   眼科専門医にご相談ください。           │
└───────────────────────────────────────┘
```

- 背景：`--info-soft`（中立的・冷静）。
- 左側 4px の縦バー（`::before` で実装、`--info` 色）。**Banner と同じ視覚言語**を継承（一貫性）。
- ボーダー：なし（背景色とバーで識別可能）。
- 角丸：`--radius-md`。
- 内部パディング：`--space-4`。
- 上部にアイコン（20px、`icon-info` または `icon-alert-circle`、`--info`）+ タイトル（`--text-label` 600、`--fg-primary`）の横並び。
- 下に本文（`--text-body`、`--fg-primary`、複数行可）。

### バリアント（カラー）

| バリアント | 用途 | 左バー / アイコン色 | 背景 |
|---|---|---|---|
| **info（標準）** | 医療免責など中立的・必須認知の注意 | `--info` | `--info-soft` |
| **warning**（任意） | 「視力に違和感を感じたら中止」のような警告寄り | `--warning` | `--warning-soft` |

> **Sprint 6 では `info` のみ使用**。`--danger`（赤）は使わない理由：仕様書非機能要件「目に優しい・低彩度」基本思想と、医療免責が「禁止」ではなく「冷静な案内」であるべき性格に合致するため。Sprint 13 で「データ削除」など強い警告が必要なら、そのときの Designer 判断で `danger` バリアントを追加する。

### サイズ
- 高さ：内容により可変（最小 80px）。Sprint 6 Step 4 では 4〜5 行で 120〜140px 程度を想定。

### 状態
- default のみ。
- 表示時：親 OnboardingSlide のフェードインと同期（個別アニメーションなし）。

### アクセシビリティ
- `role="note"`（強い `role="alert"` ではない：オンボーディング画面で読み上げ済み、再フォーカス不要）。
- アイコンは `aria-hidden="true"`、意味はタイトル文で伝える。
- 色だけに頼らない：必ずアイコン + タイトル文「本アプリは医療機器ではありません」を併記。
- 本文は地の文と同じ `--fg-primary` で読みやすさ優先（コントラスト 4.5:1 以上を確保）。

### 使用箇所
- Sprint 6 オンボーディング Step 4（with-disclaimer バリアントの OnboardingSlide 内）。
- Sprint 13 設定画面の「医療免責の再表示」モーダル / 画面で再利用。
- 将来：データリセット確認ダイアログで `warning` バリアントを使う候補。

---

## BackHeader（Sprint 7 で追加）

### 目的
ホーム以外の二次画面（進捗ダッシュボード・将来のベスト記録・設定など）の上部に置く、戻る導線 + タイトルの汎用ヘッダー。**ホームに戻る経路を視覚的にも明示**することで、二次画面に閉じ込められたと感じさせない。

### 構造

```
┌─────────────────────────────────────────────┐
│ [←]   進捗                                   │
└─────────────────────────────────────────────┘
```

- 高さ：56px（SessionHeader と揃える）。
- 左右パディング：`--space-3`（左の IconButton 用に詰める） + `--space-4`（右側）。`safe-area-inset-top` を上余白に加算。
- 構成（左→右）：
  1. **戻る IconButton**（`subtle` バリアント、`icon-arrow-left`）：押下で前画面（ホーム）に遷移。
  2. **タイトル**（`--text-heading`、`--fg-primary`、左寄せ、IconButton から `--space-3` の余白）。
  3. 右側は空白（将来：右上アクション用に拡張可能。Sprint 7 では使用しない）。
- 背景：`--bg-app`（シェル色）。**カードではなく地続き**で、コンテンツとの境界を出さない（ボーダー・影なし）。
- スクロール時の挙動：Sprint 7 ではスクロール時もスティッキーにしない（自然スクロール）。将来的に長尺画面で必要になったら sticky 化を検討。

### バリアント
- **standard**（既定）：上記。
- **with-action**（将来）：右側に IconButton を 1 つだけ追加する余白を持つ。Sprint 7 では使わない。

### 状態
- default のみ。
- 戻る IconButton：IconButton コンポーネント仕様（pressed / focus-visible）に従う。

### アクセシビリティ
- ルート：`<header>`、`role="banner"`（ページの上端ヘッダーとして）。
- タイトル：`<h1>` で画面のメインタイトルを担う（`role="banner"` 内の見出しは画面のランドマーク見出しとなる）。
- 戻る IconButton：`aria-label="ホームに戻る"`（具体的な遷移先を含めてユーザーに分かりやすく）。
- フォーカス順序：ページロード時は **タイトル `<h1>` を `tabindex="-1"` でプログラム的にフォーカス**して読み上げ → Tab 順で戻る IconButton → コンテンツへ。
- キーボード：Esc / Backspace で戻る IconButton と同等の挙動を任意で実装可能（Generator 判断）。

### 使用箇所
- Sprint 7 ProgressScreen の最上部。
- 将来：Sprint 9 ベスト記録一覧画面、Sprint 13 設定画面、Sprint 10 バッジ一覧画面など二次画面全般。

---

## StatBigTile（Sprint 7 で追加、StatTile の lg 拡大版）

### 目的
進捗ダッシュボードのヘッダーで、3 つの累計指標（累計セッション数 / 累計分数 / 平均正答率）を**等価な視覚密度で並べ、一目で把握させる**ためのタイル。Sprint 4 の StatTile（高さ 96px）よりも数値を大きく見せ、画面の主役にする。

### 構造

```
┌────────────────────────┐
│ 🕐                     │  ← 上段：アイコン（24px、--accent-soft 円形 32px 内）
│                        │
│ 36                     │  ← 大型数値（32〜36px、--font-mono、--fg-primary）
│ 分                     │  ← 単位（--text-label、--fg-secondary、数値の右下 baseline）
│                        │
│ 累計トレーニング         │  ← ラベル（--text-caption、--fg-secondary）
└────────────────────────┘
```

- 背景：`--bg-surface`、ボーダー `1px solid --border-subtle`、`--radius-lg`、`--elev-0`（影なし、目に優しい）。
- パディング：上下 `--space-4`、左右 `--space-4`。
- 高さ：120px（固定。3 つ並んだとき整列を担保）。
- 内部レイアウト：`display: flex; flex-direction: column; justify-content: space-between;`。
  - **DOM 順序は `アイコン → ラベル → 値`**（ラベルが値の上、視覚的にも値が下端に置かれる）。`margin-top: auto` を使うとラベル領域が縦方向に潰れる事故が起きるため、`justify-content: space-between` でブロックごとに高さを保証し、各子要素は `flex: 0 0 auto` を明示する。
  - アイコン：円形 32px、背景 `--accent-soft`、アイコン `--accent`、SVG 18〜20px。
  - ラベル（中段に位置取り）：`--text-caption`（12px / line-height 1.4）、`--fg-secondary`、1 行、`text-overflow: ellipsis`、`min-height: calc(12px * 1.4)` を必ず付与（ラベル高 6px 潰れの防止）。
  - 値：大型数値（32px、`--font-mono`、`tabular-nums`、`--fg-primary`、`font-weight: 700`、`line-height: 1`）+ 単位（`--text-label`、`--fg-secondary`、`align-items: baseline`、左 `gap: 4px`）。下端に揃う。

### バリアント

| バリアント | アイコン | ラベル | 単位 | 値の例 |
|---|---|---|---|---|
| **total-sessions** | `icon-check-circle` | 累計セッション | 回 | 「12」 |
| **total-minutes** | `icon-clock` | 累計トレーニング | 分 | 「36」 |
| **avg-accuracy** | `icon-target` | 平均正答率 | % | 「84」 |

### サイズバリアント
- **lg**（標準・Sprint 7 で使用）：上記、高さ 120px。
- 将来：`xl`（高さ 160px、ヒーローレベル）を Sprint 9 で追加余地あり。

### レイアウト
- 3 個並べる場合：3 列グリッド（`grid-template-columns: repeat(3, 1fr); gap: var(--space-2);`）。375px 幅でも 3 列固定（数値が小さくなっても情報の比較性を優先）。
- 360px 以下では `padding` を `--space-3` に詰め、数値サイズを 28px に縮小。

### 状態
- default のみ。アニメーションなし。
- 値が `null` または 0 のとき：「0」または「—」（emダッシュ）を表示（**`null` と 0 の表示を区別**：`null` は「データ未取得」、0 は「実績ゼロ」）。
- empty 状態（1 件もセッションがない）：3 つとも「0」（`avg-accuracy` のみ「—」）を `--fg-secondary` で淡色表示。

### アクセシビリティ
- `role="group"`、`aria-label="累計セッション数 12 回" / "累計トレーニング時間 36 分" / "平均正答率 84 パーセント"`（自然文、単位含む）。
- アイコンは `aria-hidden="true"`、意味は文字で伝える。
- 数値の動的更新は本画面ではないため `aria-live` は不要。

### 使用箇所
- Sprint 7 ProgressScreen の ProgressHeader（3 つ横並び）。
- 将来：Sprint 9 のベスト記録画面でも `lg` バリアントを再利用候補。

### Sprint 4 StatTile との関係
- Sprint 4 の StatTile（md、高さ 96px）は **Completed 画面の指標 4 つ** を 2×2 で並べる用途。本コンポーネント（lg、120px）は **Progress 画面のヘッダー 3 つ** を横一列で並べる用途。情報密度・サイズ感が異なるため、別バリアントとして定義する。両方とも components.md に残す（StatTile は Completed で継続使用）。

---

## HeatmapStrip（Sprint 7 で追加）

### 目的
仕様書 §機能4「直近 30 日のヒートマップ（GitHub コントリビューション風）」を満たす。**「最近続けているか」を直感的に把握**できる時系列ビュー。GitHub コントリビューションの構造を踏襲しつつ、本アプリの色設計（低彩度・accent 青緑）に合わせる。

### 構造

```
最近 7 週間
                       ← 各列が 1 週、各行が曜日（月〜日）
M  □ □ □ ■ ■ ■ ▣
T  □ □ ■ ■ ■ ■ ▣
W  □ □ □ ■ ■ ▣ □
T  □ □ ■ ■ ■ ▣ ▣
F  □ ■ ■ ■ ■ ▣ ▣
S  □ □ □ □ ■ ■ ▣
S  □ ■ □ ■ ▣ ▣ ▣

   少ない  □ ▫ ▤ ▣ ■  多い      ← 凡例
```

- 表示範囲：**直近 7 週 × 7 曜日 = 49 マス**（仕様書「直近 30 日」の要件を満たしつつ、週単位で揃える）。当日が右下の最新マスになるよう各列を週単位で並べる。
- マス：6×6 SVG セル、`--radius-sm`（2px 角丸）、`gap: 3px`。
- 全体高：`(6 + 3) * 7 - 3 = 60px` ＋ 曜日ラベル（左 16px）+ 凡例（下 24px）。
- 配置：縦 7 行（曜日）× 横 7 列（週）。GitHub のように左から古い週、右が今週。
- 各マスの色（4 段階 + 0 段階）：

| 段階 | 条件（その日のセッション数） | ダーク色 | ライト色 |
|---|---|---|---|
| 0（未訓練） | 0 セッション | `--bg-surface-2` | `--bg-surface-2` |
| 1（薄） | 1 セッション | `rgba(123,200,192,0.30)` ≒ accent 30% | `rgba(61,155,146,0.20)` |
| 2 | 2 セッション | `rgba(123,200,192,0.55)` | `rgba(61,155,146,0.40)` |
| 3 | 3 セッション | `rgba(123,200,192,0.80)` | `rgba(61,155,146,0.65)` |
| 4（濃） | 4 セッション以上 | `--accent`（不透明） | `--accent` |

> **規約**：`--bg-surface-2` を 0 段階として使うのは「未訓練 = 通常 UI と同じ色 = 何もない」の意味論。仕様書からの要請（「未訓練=`--bg-surface-1`、薄=accent-100、濃=accent-500」）の意図を**本アプリのトークン体系に翻訳した**実装。トークン名は新規追加せず、既存の `--bg-surface-2` と `--accent` の透明度バリエーションで表現する（DRY）。

- **当日マス**：通常の塗りに加えて外枠 `2px solid --accent-strong`（`outline: 2px solid var(--accent-strong); outline-offset: -1px`）で「今日」を視覚的に強調。
- 曜日ラベル：左に縦並び（`月 / 火 / 水 / 木 / 金 / 土 / 日` の頭文字または日本語 1 文字、`--text-caption`、`--fg-secondary`）。**奇数曜日のみ表示**（月 / 水 / 金 / 日）して視覚ノイズを下げる。
- **曜日ラベル列は本体グリッドと同じ高さ・同じ行数で構成し、各曜日が対応する本体行と縦中心で整列すること**：
  - ラベル列は `display: grid; grid-template-rows: repeat(7, 1fr); gap: 3px;`（本体 grid と同じ 7 行・同じ gap）。
  - ラッパは `display: flex; align-items: stretch;` でラベル列を本体高に追従させる。
  - 各ラベル span は `display: flex; align-items: center;` で行内中央配置。
  - 固定高（例：`9px × 7`）でラベル列を縮める実装は禁止（曜日と本体行の対応関係が壊れる）。
- 凡例：下部に「少ない □ ▫ ▤ ▣ ■ 多い」を 5 マスで横並び（`--text-caption`）。
- ヘッダー：上に「最近 7 週間」のタイトル（`--text-label`、`--fg-secondary`、左寄せ）。

### サイズ
- マス：6px 角（モバイル幅で 7 列が破綻しないサイズ）。375px 幅では `(375 - 32 padding - 16 weekday - 6*7 cells - 3*6 gap) ≒ 257px` の余白に収まる。
- 360px 以下では各マスを 5px に縮小。

### 状態
- default のみ。アニメーションなし（時系列ビューに動きを付けない）。
- 出現時：`prefers-reduced-motion` でない場合、各マスが**左から右へ 16ms 間隔**でフェードイン（最長 49 * 16 = 784ms、画面初回ロード時のみ）。CSS の `@keyframes` + `animation-delay: calc(var(--cell-index) * 16ms)` で実装する想定。`prefers-reduced-motion: reduce` メディアクエリ内で `animation: none !important; opacity: 1 !important; transform: none !important;` を効かせて即時表示にする（reduced-motion 時に opacity 0 のまま残らないように）。

### empty 状態（1 件もセッションがない）
- 全マスが 0 段階（`--bg-surface-2`）。
- 凡例下に「ここにあなたのトレーニング記録が積み上がっていきます」（`--text-caption`、`--fg-secondary`、中央寄せ、最大 2 行）。
- ヒートマップ自体は描画する（**クラッシュしない**ことが受け入れ基準）。

### アクセシビリティ
- ルート：`role="img"`、`aria-label="直近 7 週間のトレーニング記録ヒートマップ"`。
- 各マス：`aria-label="2026 年 4 月 25 日：3 セッション"` または「2026 年 4 月 25 日：未訓練」。**全 49 マスに必ず aria-label を付ける**（色だけに頼らない、SR で日付ごとに読み上げ可能にする）。
- 当日マス：`aria-current="date"` を付加し、`aria-label` の末尾に「（今日）」を追加。
- 凡例：`role="group"`、`aria-label="ヒートマップ凡例：少ない から 多い まで 5 段階"`。
- 色だけに頼らない：`title` 属性 / `aria-label` の数値で各マスの正確なセッション数を伝える。
- フォーカス：マス自体は押下対象でないため `tabindex` を付けない（押下対象でないと SR は読み上げない場合もあるため、ルート `aria-label` で全体像を伝え、詳細は CalendarView で読み上げる責務分担）。

### 使用箇所
- Sprint 7 ProgressScreen のメインカード 1 つ。
- 将来：Sprint 8 のストリーク詳細画面でも再利用候補。

---

## CalendarView（Sprint 7 で追加）

### 目的
仕様書 §機能4「カレンダー形式で『今日トレーニングしたか』を表示」「過去のセッションが日付ごとに識別できる形で一覧表示」を満たす。HeatmapStrip が「最近の継続度」を密度で示すのに対し、CalendarView は**月単位の絶対的な日付**で記憶を辿らせる。

### 構造

```
┌─────────────────────────────────────────────┐
│ ◀  2026 年 4 月  ▶                  [今日へ] │  ← 月ヘッダー
├─────────────────────────────────────────────┤
│  日  月  火  水  木  金  土                  │  ← 曜日ヘッダー
├─────────────────────────────────────────────┤
│       1   2   3   4   5   6                 │
│  7   8   9  10  11  12  13                  │
│ 14  15  16  17  18  19  20                  │
│ 21  22  23  24  25 [✓] 26  27               │  ← 当日「25」、完了日にチェック
│ 28  29  30                                  │
└─────────────────────────────────────────────┘

凡例：[ ✓ ] 完了日   [ 25 ] 今日   [ 21 ] 未訓練
```

- 月ヘッダー：高さ 40px、左右パディング `--space-3`。中央に「2026 年 4 月」、左右に IconButton（前月 / 次月）。右端に「今日へ」テキストボタン（ghost、`--text-caption`）。
- 曜日ヘッダー：高さ 24px、`--text-caption`、`--fg-secondary`、`text-align: center`。日 / 土 のみ `--fg-secondary` のまま（赤・青の色分けはしない＝本アプリの低彩度方針）。
- 日マス：正方形（`aspect-ratio: 1 / 1`）、`--radius-md`、各マス内に日付数字（`--text-label`、`--font-mono`、`tabular-nums`、中央寄せ）。グリッドは `grid-template-columns: repeat(7, 1fr); gap: 4px;`。

### マスの状態（カラー設計）

| 状態 | 視覚 | 意味 |
|---|---|---|
| **completed** | 背景 `--success-soft`、文字 `--success`、右上に小さな `icon-check` SVG（10px、`stroke: --success`、`stroke-width: 1.8`、`fill: none`、`stroke-linecap: round`、`stroke-linejoin: round`、`viewBox="0 0 24 24"`、`<polyline points="5 12 10 17 19 7" />`）。**CSS 疑似要素の border 回転による代替は禁止**（下向き V 字になり ✓ にならない／system.md §6 「色だけに頼らない」と §7 アイコン規定に違反） | 当日内に完了セッション 1 件以上 |
| **untrained** | 背景 `--bg-surface-2`、文字 `--fg-secondary` | 未訓練（過去日） |
| **today-completed** | `completed` の上に外枠 `2px solid --accent-strong`、`outline-offset: -1px` | 当日完了済み |
| **today-pending** | `untrained` の上に外枠 `2px solid --accent-strong` + 右上に `icon-circle`（中空丸、`--accent`） | 当日未完了 |
| **future** | 背景透明、文字 `--fg-disabled`、ボーダー `1px dashed --border-subtle` | 未来日（押下不可） |
| **outside-month** | 表示しない（前後月日を表示しない方針。**Sprint 7 ではシンプルさを優先**） | — |

- **ストリーク起点・現在地のマーク**（任意・Sprint 7 で実装）：current streak の「初日」と「最終日（今日 or 直近の完了日）」のマスに、上端中央に小さな triangle pointer を付ける。streak が 1 日のみ・streak が 0 のときは付けない。色だけに頼らないため `aria-label` でも「ストリーク 開始日」「ストリーク 最新日」を含める。
  - 通常マス：5px 幅 × 6px 高、`border-bottom-color: --accent-strong`、`top: -5px`。
  - **today マス上に重なる場合は `top: -7px` に持ち上げ、`border-bottom-color: --accent-strong` を維持**（today の `outline 2px solid --accent-strong` と区別するため、サイズと位置で視認性を確保）。
  - `filter: drop-shadow(0 0 1px rgba(0,0,0,0.4))` を付け、薄背景でも輪郭がボケないようにする。

### サイズ
- 全体幅：HeatmapStrip と同じ `width: 100%` のカード内（左右 `--space-4` パディング）。
- マス：`min-height: 40px`（タップ判定 44px に達しないが、Sprint 7 では押下対象ではないため許容）。
- 月当たり 5〜6 行 × 7 列。

### 振る舞い
- 月切替：◀ / ▶ で前後月へ。データ範囲は `sessions[]` から計算。**最古セッションのある月より前へは戻れない**（左 IconButton を `aria-disabled` で無効化）。**未来月へは進めない**（右 IconButton を当月で無効化）。
- 「今日へ」ボタン：押下で当月に戻し、当日マスに視覚的フォーカス（一瞬の脈動）を当てる。
- マス押下：Sprint 7 では押下不可（`role="gridcell"` のみ、`button` ではない）。将来 Sprint 9（ベスト記録）や Sprint 8（ストリーク詳細）で「マス押下でその日のセッション一覧モーダル」を開く拡張余地。

### 状態
- default / 月切替遷移（`--motion-base` で前月→新月のフェード）。`prefers-reduced-motion: reduce` のとき即時切替。
- ロード中：マスを `--bg-surface-2` でプレースホルダ（数字なし）。Sprint 7 ではローカルストレージ即時取得のため通常は表示しない。

### empty 状態（1 件もセッションがない）
- 当月（今日を含む月）を表示する。
- 全マスが `untrained` 状態（または `today-pending` を 1 マスだけ）。
- カード下部に「最初のトレーニングを始めましょう」（`--text-caption`、`--fg-secondary`）+ 「進捗ダッシュボードに戻りトレーニングを始める」のテキストリンク（任意、Sprint 7 では EmptyState コンポーネントが上位で出るため省略可）。

### アクセシビリティ
- ルート：`role="grid"`、`aria-label="2026 年 4 月のカレンダー"`。
- 各行：`role="row"`、各マス：`role="gridcell"`。
- 各マスの `aria-label`：「4 月 25 日（土）：完了」「4 月 25 日（土）：未訓練」「4 月 25 日（土）：今日、未完了」のような自然文。
- 当日：`aria-current="date"`。
- ストリーク起点・現在地マーク：`aria-label` の末尾に「ストリーク 開始日」「ストリーク 最新日」を追加。
- 月切替 IconButton：`aria-label="前月へ" / "次月へ"`。
- 色だけに頼らない：完了日にはチェックアイコン、当日には外枠 + 中空丸（pending 時）、未来日には dashed ボーダーで形状的に区別。

### 使用箇所
- Sprint 7 ProgressScreen のメインカード 1 つ。

---

## TrendChart（Sprint 7 で追加、SVG ラフ仕様）

### 目的
仕様書 §機能4「累計セッション数・累計分数・平均正答率・難易度推移をグラフ表示」のうち、**難易度推移と平均正答率の時系列ライン**をグラフで示す。長期的な「成長感」を視覚的に与える。

> **Sprint 7 ではこの SVG ラフ仕様のみを定義**。実装の選択肢は Generator 判断（軽量自前 SVG / 軽量チャートライブラリのいずれか）。

### 構造

```
┌─────────────────────────────────────────────┐
│ 推移グラフ                       [難易度|正答率] │  ← タイトル + タブトグル
├─────────────────────────────────────────────┤
│  Lv5 ─                                      │
│  Lv4 ─        ╭──╮                          │
│  Lv3 ─    ╭──╯    ╰──╮                      │
│  Lv2 ─╭──╯            ╰──────╮              │
│  Lv1 ─                        ╰──           │
│       └────────────────────────────────     │
│         3/29  4/2  4/9  4/16  4/23  4/25   │
└─────────────────────────────────────────────┘

タブ切替で：
正答率 100% ─                    
       80% ─    ╭──╮  ╭──╮
       60% ─╭──╯    ╰──╯
       40% ─
        0% ─└────────────────────────
```

- 高さ：200px（モバイル縦画面でカードに収まる範囲）。
- 横軸（X）：日付。直近 30 日分のセッションを横に並べる。**セッション 1 件＝1 ポイント** とする（同日に複数セッションがあれば複数ポイント）。
- 縦軸（Y）：
  - **難易度モード**：1〜5 の整数スケール（Lv1〜Lv5）。Y 軸ラベルは左側に `Lv1 / Lv2 / Lv3 / Lv4 / Lv5`。
  - **正答率モード**：0〜100% のスケール。Y 軸ラベルは `0% / 25% / 50% / 75% / 100%`。
- ライン：`stroke: --accent`、`stroke-width: 2px`、`fill: none`、`stroke-linecap: round`、`stroke-linejoin: round`。
- ポイント：各ポイントに 4px 円（`fill: --accent`）。
- グリッド線：横方向のみ、`stroke: --border-subtle`、`stroke-width: 1px`、`stroke-dasharray: 2 4`（点線）。
- X 軸ラベル：5〜6 個程度の日付（`--text-caption`、`--fg-secondary`）。すべての日付は出さず、間引いて表示。
- タブトグル：右上に「難易度 / 正答率」の 2 ボタン（Chip 風、選択中は `--accent-soft` 背景 + `--accent` 文字）。

### バリアント（タブ）
- **difficulty**（既定）：難易度推移。Y 軸 1〜5。
- **accuracy**：正答率推移。Y 軸 0〜100%。

### サイズ
- 全体幅：100%（カード内）。
- グラフ描画領域：`viewBox` 内で正規化（実装は SVG `preserveAspectRatio="none"`）。

### 状態
- default / タブ切替（`--motion-base` でラインがフェード差し替え）。`prefers-reduced-motion: reduce` のとき即時切替。
- ロード中：プレースホルダ（破線で枠のみ描画）。

### empty 状態（1 件もセッションがない）
- グラフ描画領域に「データなし。トレーニングを始めるとグラフが表示されます」を中央に表示（`--text-caption`、`--fg-secondary`）。
- 軸・グリッドは描画しない（誤解を招くため）。

### アクセシビリティ
- ルート：`role="img"`、`aria-label="難易度推移グラフ：直近 30 日"` または「正答率推移グラフ：直近 30 日」。
- `aria-describedby` で**要約説明**を visually hidden で持たせる：例「直近 30 日で難易度は Lv 2 から Lv 4 まで上昇傾向。最高 Lv 4 は 4 月 18 日。」（Sprint 7 では Generator が動的に生成するロジック。最小実装は固定文「グラフは最近のトレーニング推移を示しています」でも可）。
- タブトグル：`role="tablist"` / `role="tab"` / `aria-selected`。
- 色だけに頼らない：データテーブル相当の隠し `<table>` を `.vh` で持たせる（Generator 判断、Sprint 7 では推奨だが必須ではない）。
- `prefers-reduced-motion: reduce` でラインの描画アニメーションを無効化。

### 使用箇所
- Sprint 7 ProgressScreen のメインカード 1 つ（HeatmapStrip と CalendarView の下）。
- 将来：Sprint 8 のストリーク本格化、Sprint 9 のベスト記録画面でも応用候補。

### Generator への申し送り
- Sprint 7 では SVG 軽量自前実装を**推奨**（外部依存を避け、オフライン要件を満たすため）。chart.js / recharts 等を入れるならバンドルサイズに注意。
- ポイント数が 30 を超える場合は X 軸を間引く（例：直近 7 日の毎日 + 過去はサンプリング）。
- グラフが 1 ポイントしかない（最初の 1 セッション後）ときは、ライン描画なしでポイント 1 個 + 「もう一度トレーニングするとグラフが描かれます」のヒントを出す。

---

## EmptyState（Sprint 7 で追加、汎用）

### 目的
データが空の状態（1 セッションも実施していない、ベスト記録がまだない、バッジが 1 つもない等）を、**罪悪感を煽らず励ましの言葉と次のアクションを 1 つ提示する**ためのプレースホルダ。Sprint 7 で進捗ダッシュボードの empty 状態に使用、Sprint 9（ベスト記録未記録）/ Sprint 10（バッジ未取得）でも再利用想定。

### 構造

```
┌─────────────────────────────────────────────┐
│                                             │
│          ✦                                  │  ← アイコン or イラスト（48〜64px）
│                                             │
│   まだデータがありません                      │  ← タイトル（--text-heading）
│                                             │
│   最初のトレーニングを完了すると              │  ← 説明（--text-body / --fg-secondary）
│   ここに記録が積み上がっていきます            │
│                                             │
│   ┌────────────────────────────────────┐    │
│   │   トレーニングを始める               │    │  ← Primary CTA Button (md or lg)
│   └────────────────────────────────────┘    │
│                                             │
└─────────────────────────────────────────────┘
```

- カード：`--bg-surface`、ボーダー `1px solid --border-subtle`、`--radius-lg`、内部パディング `--space-6`。
- 内部レイアウト：`flex-direction: column; align-items: center; gap: --space-4; text-align: center;`。
- アイコン：48〜64px、`--accent` の円形ソフトリング（`--accent-soft` 背景、80px 円）。
- タイトル：`--text-heading`（18px）、`--fg-primary`、`font-weight: 600`。
- 説明：`--text-body`、`--fg-secondary`、最大 3 行、中央寄せ。
- CTA：Primary Button（md または lg）、最大幅 `min(280px, 100%)`、中央配置。

### バリアント

| バリアント | 用途 | アイコン | タイトル | 説明 | CTA |
|---|---|---|---|---|---|
| **no-sessions** | Sprint 7 進捗（1 セッションもない） | `icon-bar-chart-2` | まだトレーニング記録がありません | 最初のトレーニングを完了すると、ここに進捗が積み上がっていきます。3 分から始められます。 | トレーニングを始める |
| **no-best-scores**（将来） | Sprint 9 ベスト記録未記録 | `icon-trophy` | ベスト記録はこれから | セッションを完了するとベストスコアが記録されます。 | トレーニングを始める |
| **no-badges**（将来） | Sprint 10 バッジ未取得 | `icon-sparkle` | バッジはこれから | トレーニングを続けるとバッジが手に入ります。最初の 1 つはすぐそこ。 | トレーニングを始める |

### 状態
- default のみ。
- 出現：親画面のフェードインに同期。

### アクセシビリティ
- ルート：`role="region"`、`aria-labelledby` でタイトルを参照。
- アイコンは `aria-hidden="true"`、意味はタイトル文で伝える。
- CTA Button：通常の Button コンポーネント仕様（`aria-label`）に従う。
- フォーカス：画面ロード時、CTA Button に**フォーカスを置かない**（強制誘導しない）。Tab 順で到達可能にする。

### 振る舞いの規約
- **罪悪感を煽らない文言**を必ず使う：「まだ〇〇がありません」（NG：「あなたは〇〇をしていません」）。
- 「最初の 1 歩」を肯定的に提示：CTA は「始める」「やってみる」など能動的・前向きな動詞。
- アイコンは画面の主役にしない：あくまで補助。**ガボール領域のような色覚負荷の高い要素は置かない**（system.md §0 基本思想に整合）。

### 使用箇所
- Sprint 7 ProgressScreen の empty 状態（カード 1 枚で画面の主役を担う）。
- 将来：Sprint 9 / 10 / 11（ストーリー未読）等で再利用。

---

## StreakMilestoneCelebration（Sprint 8 で追加、オーバーレイ演出）

### 目的
ストリークが節目（7 / 14 / 30 / 50 / 100 / 365 日）に達した瞬間、Completed 画面（Sprint 4）の上に**短く控えめに**祝福を提示する。BestScoreCelebration（Sprint 4）と同じ演出フレームを継承し、**system.md §5.5 演出の上限**を厳守する。**画面シェイク・大きなフラッシュ・全画面パーティクルは禁止**。

### 構造

- Completed 画面の上に `position: fixed; inset: 0; z-index: 100;` で重なる軽量レイヤー。
- スクリム：`rgba(0,0,0,0.30)`（ダーク）/ `rgba(255,255,255,0.40)`（ライト）。
- 中央に縦並び：
  1. **炎アイコン**（80px、`--accent`、円形ソフトリング背景 `--accent-soft` 直径 120px）。**色は `--accent`（青緑）固定**。「燃える赤」は使わない（StreakDisplay と同じ規約継承）。
  2. **タイトル**（`--text-title`、`--fg-primary`）：「7 日達成！」「14 日達成！」「30 日達成！」「50 日達成！」「100 日達成！」「365 日達成！」のいずれか。
  3. **サブテキスト**（`--text-label`、`--fg-secondary`）：「連続トレーニング」。
- 周囲に**最大 6 個の小さな円**（直径 6〜10px、`--accent-soft` または `--accent`）が中央から外側に最大 ±32px 移動しつつフェード。**`prefers-reduced-motion: reduce` のときは描画しない**。

### タイミング

| フェーズ | 時間 | 内容 |
|---|---|---|
| 0.0s | 開始 | スクリム + 中央カードフェードイン開始（炎アイコン scale 0.96→1.0） |
| 0.4s | ピーク | 炎と文字が完全可視、周囲の円が外側へフェードしながら移動 |
| 1.2s | 維持 | 0.8 秒間ホールド |
| 1.5s | 終了 | フェードアウト → DOM 除去 |

合計 1.2〜1.5 秒。`--motion-base` / `--motion-slow` を組み合わせて構成。**system.md §5.5 演出の上限**：時間 ≤ 1.5s、同時要素 ≤ 7 個（中央 1 + 周囲最大 6）、移動量 ≤ ±32px、ガボール領域に被せない。

### `prefers-reduced-motion: reduce` 対応（必須）

- 中央要素：フェード・スケールを無効、即座にスタティック表示 → 1.5 秒滞在 → 即時消滅（フェードなし）。
- 周囲の小さな円：**そもそも描画しない**（移動を含むため）。
- スクリム：即時表示・即時消滅。

### 表示条件

- セッション完了直後の Completed 画面で、`current` がちょうど MILESTONES（7/14/30/50/100/365）のいずれかに到達したとき。
- `streak.lastMilestoneSeenAt === current` のときは出さない（同じ節目で重複演出しない）。
- 中断時は出さない（節目検出はそもそも完了時のみ）。
- 同一セッション内で 2 回以上発火しない（保証）。

### 振る舞いの規約

- 演出が完全に終わった瞬間（DOM 除去時）に `state.streak.lastMilestoneSeenAt = milestone` を永続化（screens.md sprint-8 §6.6）。
- ユーザーが演出中に「もう一度」「ホームに戻る」を押した場合：演出を即時終了して該当遷移へ。`lastMilestoneSeenAt` も同時に更新（演出を見たことに準ずる扱い）。
- **BestScoreCelebration との同時発火**：節目達成 + ベスト更新の場合、StreakMilestoneCelebration を優先して再生し、BestScoreCelebration オーバーレイは**省略**する（BestScoreCelebrationBadge のインライン pill は ScoreHero に常に重ねる、Sprint 4 既定）。詳細は screens.md sprint-8 §8.4。

### アクセシビリティ

- `role="status"`、`aria-live="polite"`。
- aria-label「ストリーク 7 日達成しました」/ 「30 日」など節目に応じた自然文。
- フォーカスは奪わない（Completed 画面のタイトルが既にフォーカスを持っている）。
- 演出中もユーザーが「もう一度」を押せる：押下を検知したら演出を即時終了。
- 色だけに頼らない：炎アイコン形状 + 「N 日達成！」テキスト + サブ「連続トレーニング」で意味を冗長化。
- 音：Sprint 8 では出さない（Sprint 13 の設定で本格化）。

### 使用箇所
- Sprint 8 Completed 画面（節目達成時のみ）。
- 将来：Sprint 10（バッジ）でストリーク系バッジ取得演出と整合。同時には出さない（StreakMilestoneCelebration を優先）。

### BestScoreCelebration との関係（Sprint 4 既存コンポーネントとの差分）

| 項目 | BestScoreCelebration | StreakMilestoneCelebration |
|---|---|---|
| 中央アイコン | 星（`icon-star`、80px、`--accent`） | 炎（`icon-flame`、80px、`--accent`）|
| タイトル | 「ベスト更新！」「初ベスト！」 | 「7 日達成！」「30 日達成！」など |
| サブ | 旧→新スコア（`--font-mono`、tabular-nums） | 「連続トレーニング」（`--text-label`） |
| 演出時間・上限 | 1.5 秒、要素 ≤ 7、移動 ±32px | **同じ**（system.md §5.5 厳守） |
| reduced-motion 対応 | 必須 | **同じ**（必須） |

両者は構造的に対称。実装上は共通ベースから派生してよい（Generator 判断）。

---

## StreakRestartCard（Sprint 8 で追加、罪悪感を煽らない再スタートメッセージ）

### 目的
ストリークが途切れたあと（差分日数 ≥ 2 でリセット）、その日の最初のセッションを完了したときに**罪悪感を煽らず肯定的に**「再スタートできた」事実を伝える。仕様書 §機能5「ストリークが途切れた翌日、復帰した際は『再スタート』を肯定的にメッセージする（罪悪感を煽らない）」に対応。

### 構造

```
┌─────────────────────────────────────┐
│ 🌱  今日からまた、再スタート         │  ← --text-label 600 + アイコン
│                                     │
│   久しぶりのトレーニング、お疲れさま  │  ← --text-body
│   でした。次回の完了で 2 日連続に     │
│   なります。                          │
└─────────────────────────────────────┘
```

- 背景：`--info-soft`（中立的・冷静）。
- 左側 4px の縦バー（`::before` で実装、`--info` 色）。**Banner / DisclaimerCard と同じ視覚言語**を継承（一貫性）。
- ボーダー：なし（背景色とバーで識別可能）。
- 角丸：`--radius-md`。
- 内部パディング：`--space-4`。
- 構成：
  - 上部：アイコン（20px、`icon-sprout` または `icon-rotate-ccw`、`--info` 色）+ タイトル（`--text-label` 600、`--fg-primary`）の横並び（`gap: --space-2`）。
  - 下部：本文（`--text-body`、`--fg-primary`、複数行可）。

### サイズ
- 高さ：内容により可変（最小 80px）。Sprint 8 の文言（パターン A〜C）では 4 行で約 100〜120px を想定。

### バリアント（文言、Designer 規約）

Sprint 8 ではユーザーの再スタート体験を白々しくしないよう、3 パターンの文言からランダムまたはローテーションで選ぶ：

#### パターン A（標準）
- タイトル：「今日からまた、再スタート」
- 本文：「久しぶりのトレーニング、お疲れさまでした。次回の完了で 2 日連続になります。」

#### パターン B（過去の最長を肯定）
- タイトル：「おかえりなさい」
- 本文：「これまでの最長は {longest} 日でした。その記録は消えていません。今日から、新しい連続記録を積み上げていきましょう。」
- `longest === 0` のときはパターン A にフォールバック。

#### パターン C（短期コミット）
- タイトル：「また、はじめよう」
- 本文：「1 日のお休みもトレーニングの一部です。次の 7 日を目指してみませんか？」

### 文言で禁止する表現

- 「ストリークが途切れました」（過去の負の事実を言わない）
- 「残念でしたが」「惜しい」「またゼロから」（マイナスの感情語）
- 「サボってしまいましたね」「今度は頑張りましょう」（説教調）
- 「{N} 日連続を逃してしまいました」（過去の数値を引き合いに出して責める）
- タイトルに数字を入れない、本文先頭に過去の数値を出さない

### 表示条件

- セッション完了時、§3.2 の更新フローで diffDays >= 2 → current = 1 にリセットされたとき。
- かつ `prevCurrent >= 1` だった場合（=以前一度はストリークがあった）。
- 初回セッション（`prevCurrent === 0` かつ `lastTrainedDate === null`）では出さない。
- 中断時は出さない。
- StreakRow との同時表示は禁止（StreakRestartCard が出ているときは StreakRow を抑制）。

### 状態
- default のみ。
- 表示時：親 Completed 画面のフェードインに同期（個別アニメーションなし）。

### アクセシビリティ
- `role="note"`（DisclaimerCard と同じ。強い `role="alert"` は使わない）。
- `aria-labelledby` でタイトルを参照、`aria-describedby` で本文を参照。
- アイコンは `aria-hidden="true"`、意味はタイトルと本文で伝える。
- 色だけに頼らない：必ずアイコン + タイトル文 + 本文を併記。
- フォーカス対象ではない（読み物カード）。Tab はスキップ。

### 使用箇所
- Sprint 8 Completed 画面（再スタート時のみ）。
- 将来：Sprint 13 設定画面の「データリセット完了後」案内でも `info` バリアントの再利用候補（Sprint 13 Designer 判断）。

---

## StreakRow（Sprint 8 で追加、Completed 画面のインライン）

### 目的
通常の +1（`current` が増えた）や初回セッションのとき、結果サマリー画面のインラインに**目立たせず**「ストリークが伸びた」事実を伝える小さなカード。StreakRestartCard よりは軽い見た目で、StreakMilestoneCelebration よりは控えめ。

### 構造

```
┌─────────────────────────────────────┐
│ 🔥 ストリーク 8 日                    │
└─────────────────────────────────────┘
```

- 高さ 48px、`--bg-surface-2`、`--radius-md`、内部パディング `--space-3 --space-4`。
- 構成（横一列、`align-items: center`）：
  - 左：炎アイコン（20px、`--accent`、ソフト円背景なし、行内に小さく配置）。
  - 中央：「ストリーク **N 日**」（`--text-label`、`--fg-primary`、数値部分のみ `--font-mono`、tabular-nums で強調）。

### バリアント

| バリアント | 条件 | 文言 |
|---|---|---|
| **incremented** | diff=1 で +1 された | 「ストリーク **N 日**」（N は新しい current） |
| **firstDay** | 初回セッション完了（last === null） | 「ストリーク **1 日** — はじまりの 1 日です」 |

### 表示条件

- セッション完了直後の Completed 画面。
- 同日 2 回目（diff=0）では**出さない**（`current` が変わらないため）。
- 途切れて再スタート（diff>=2）のときは StreakRestartCard を出すので、StreakRow は出さない。
- 中断時は出さない。
- 節目達成（current が MILESTONES のいずれか）のときも StreakRow は通常通り出す（StreakMilestoneCelebration はオーバーレイで別枠）。

### 状態
- default のみ。アニメーションなし（親 Completed 画面のフェードインに同期）。

### アクセシビリティ
- `role="status"`、`aria-live="polite"`。
- aria-label「ストリーク 8 日になりました」「ストリーク 1 日、はじまりの 1 日です」のような自然文。
- アイコンは `aria-hidden="true"`、意味はテキストで伝える。
- 数値部分は `--font-mono` 視覚強調のみで、aria 上はラベル全体で 1 文として読まれる。

### 使用箇所
- Sprint 8 Completed 画面（通常 +1 / 初回時）。

---

## StreakDisplay（Sprint 5 既存コンポーネントの拡張、Sprint 8 で `milestone` バリアント active 化）

> 既存定義は本ドキュメント上方の StreakDisplay セクションを参照。Sprint 5 で `active` / `zero` バリアントを完成、Sprint 8 で `milestone` バリアントを active 化する。

### Sprint 8 で active 化される milestone バリアント

| 要素 | active（既存） | milestone（Sprint 8 で active 化） |
|---|---|---|
| アイコン背景 | `--accent-soft` | `--accent-soft`（同じ）|
| アイコン色 | `--accent` | `--accent`（同じ）|
| 数値色 | `--fg-primary` | `--fg-primary`（同じ）|
| サブテキスト | 「連続トレーニング中」 | 「**N 日達成！**」（N は現在の節目数値） |
| **右側のバッジ pill** | なし | 「7日達成」「30日達成」など節目に応じた pill：背景 `--accent-soft`、文字 `--accent`、`--text-caption` 600、左に `icon-sparkle`（14px、`--accent`） |

### milestone バリアント表示条件

- 当日トレーニング完了済み（`lastTrainedDate === today`）。
- かつ `displayed === current` が MILESTONES（7 / 14 / 30 / 50 / 100 / 365）のいずれか。
- 翌日（diff=1）以降は active バリアントに戻る（バッジ pill は当日内のみ表示）。

> **注意**：milestone バリアントは「演出」ではなく「持続表示のバッジ」。Home に戻ってきたあと当日内は何度開いてもバッジが見える。**StreakMilestoneCelebration（オーバーレイ演出）とは別物**で、両者は補完的（Celebration が「達成の瞬間」、バッジが「達成した記録」）。

### Sprint 8 での値ロジックの本格化

- Sprint 5 までは値が常に 0（`streak.current = 0` でフォールバック）。
- Sprint 8 では `getDisplayedStreak(state, now)` の結果を表示（screens.md sprint-8 §3.4）。
- `getDisplayedStreak()` の判定：
  - diff=0（当日訓練済み）→ `current` を表示
  - diff=1（昨日訓練、今日まだ）→ `current` を表示（ぎりぎり間に合う状態）
  - diff>=2（途切れ）→ 0 を表示（zero バリアントへ）

### Sprint 8 での zero バリアントの文言ルール

| 状況 | サブテキスト |
|---|---|
| 初回起動 / `lastTrainedDate === null` | 「今日からはじめよう」（Sprint 5 既定） |
| 途切れ後（`lastTrainedDate !== null` かつ `displayed === 0`） | 「**今日からまた、はじめよう**」（**Sprint 8 で追加**） |

罪悪感を煽らない設計：「途切れました」「失敗」「再開」のような言及は禁止。「今日からまた、はじめよう」の「また」だけが過去のセッションの存在を肯定的に示唆する。

### バリアント切替の永続値・表示値分離

Sprint 8 ではホーム画面のレンダリング時に毎回 `getDisplayedStreak()` を計算する。永続化された `streak.current` を毎日 0:00 にバックグラウンドで書き換えない（端末オフ・アプリ未起動でも整合性が取れる設計）。詳細は screens.md sprint-8 §3.4。

---

## RecordsTable（Sprint 9 で追加）

### 目的
仕様書 §機能8 の受け入れ基準「記録一覧画面で全難易度の記録を一覧確認できる」を満たすため、**1 つの難易度に紐づく 3 指標（最高スコア / 最長コンボ / 最短全クリア）を 1 枚のカードに集約**して提示する。RecordsScreen では 5 難易度分（Lv 1〜5）を縦に並べる。

### 構造

```
┌───────────────────────────────────┐
│  Lv 3  しっかり                     │  ← ヘッダー行
│ ┌─────────┬─────────┬─────────┐   │
│ │ ✦ 最高   │ ⚡ 最長   │ ⏱ 最短   │   │  ← RecordCell × 3 を 3 列グリッドで横並び
│ │ スコア   │ コンボ   │ 全クリア │   │
│ │  248    │   9     │  02:54  │   │
│ └─────────┴─────────┴─────────┘   │
│  最終更新 2026-04-25                │  ← 補助行（任意）
└───────────────────────────────────┘
```

- 背景：`--bg-surface`、ボーダー `1px solid --border-subtle`、`--radius-lg`、`--elev-0`（影なし、目に優しい）。
- 内部パディング：`--space-4`。
- 高さ：内容により可変（最小 ~140px、補助行込み）。

### 子要素

| パート | 役割 | スタイル |
|---|---|---|
| **ヘッダー行** | 左に「Lv N」（`--text-label` 700、`--fg-primary`）、右に難易度ラベル（`--text-caption`、`--fg-secondary`） | 高さ ~28px、横 flex justify-between、下マージン `--space-3` |
| **3 列グリッド** | `grid-template-columns: repeat(3, 1fr); gap: var(--space-2);`、375px / 360px 幅でも 3 列固定 | RecordCell × 3 |
| **補助行**（任意） | 「最終更新 YYYY-MM-DD」（最も新しい `achievedAt` のローカル日付）。3 指標すべて null のときは「まだ挑戦していません」 | 上マージン `--space-3`、`--text-caption`、`--fg-secondary`、左寄せ |

### 難易度ラベル（system.md §9.1 厳守）

| Level | ラベル |
|---|---|
| 1 | やさしい |
| 2 | ふつう |
| 3 | しっかり |
| 4 | むずかしい |
| 5 | エキスパート |

### 状態
- default のみ。アニメーションなし（出現時は親 RecordsScreen のフェードに同期）。
- 値の動的更新は本画面では発生しないため `aria-live` 不要。

### 補助行の文言ルール（決定論）

```
if (score.value === null && maxCombo.value === null && fastestClear.seconds === null) {
  // 全 3 指標が null
  return "まだ挑戦していません";
}
// それ以外（少なくとも 1 つ記録あり）
const latestAt = max(achievedAt of non-null records);
return `最終更新 ${formatLocalDate(latestAt)}`;
```

`formatLocalDate` は ISO8601 を `YYYY-MM-DD`（ローカル日付）に変換。Sprint 8 §3 の `toLocalDateString` と同じ規約。

### バリアント

`level` プロパティ（1〜5）のみ。それ以外のバリアントはなく、5 難易度共通のレイアウト・スタイル。

### アクセシビリティ

- ルート：`role="region"`、`aria-labelledby` でヘッダー行を参照（例：「Lv 3 しっかりのベスト記録」）。
- ヘッダー行：`<h2>` または `<div role="heading" aria-level="2">` で、画面内のセクション見出しとして扱う。
- 補助行：`<p>` で十分（`role="status"` は不要、静的情報）。
- 色だけに頼らない：3 指標が null のとき補助行に「まだ挑戦していません」のテキストで明示。

### 使用箇所
- Sprint 9 RecordsScreen（5 難易度を縦並び）。
- 将来：Sprint 12（ゲームモード）でモード別記録になった場合、同じレイアウトを「モード × 難易度」マトリクスに展開する余地あり。

---

## RecordCell（Sprint 9 で追加）

### 目的
RecordsTable の 1 セルとして、**1 つの指標**（最高スコア / 最長コンボ / 最短全クリア時間）を提示する小さな統計タイル。「未達成（null）」を中立に「──」で表現する規約を持つ。

### 構造

```
┌─────────────┐
│ ✦ 最高       │  ← 上段：アイコン (16px) + 短縮ラベル（--text-caption / --fg-secondary）
│ スコア       │     ラベルは最大 2 行（「最高 / スコア」）
│             │
│  248        │  ← 下段：値（22px、--font-mono、--fg-primary）+ 単位（--text-caption）
└─────────────┘
```

- 背景：`--bg-surface-2`（RecordsTable の `--bg-surface` と階層差をつける）。
- ボーダー：なし（背景色で識別可能）。
- 角丸：`--radius-md`。
- 内部パディング：`--space-3`。
- 最小高：80px（3 セル並びの整列を担保）。
- レイアウト：`display: flex; flex-direction: column; justify-content: space-between;`。
  - 上段：`display: flex; align-items: flex-start; gap: 6px;`、アイコン (16px、`--fg-secondary`) + ラベル（`--text-caption`、`--fg-secondary`、最大 2 行、`line-height: 1.3`、改行可）。
  - 下段：`display: inline-flex; align-items: baseline; gap: 3px;`、値（22px、`--font-mono`、`tabular-nums`、`--fg-primary`、`font-weight: 700`、`line-height: 1`）+ 単位（`--text-caption`、`--fg-secondary`）。

### バリアント

| バリアント | アイコン | ラベル（短縮） | 単位 | 値の例 | null 時 |
|---|---|---|---|---|---|
| **score** | `icon-sparkle` | 「最高 / スコア」（2 行） | （単位なし） | 「248」 | 「──」 |
| **maxCombo** | `icon-bolt` または `icon-zap` | 「最長 / コンボ」（2 行） | 「連続」 | 「9」 + 「連続」 | 「──」 |
| **fastestClear** | `icon-flag` または `icon-clock` | 「最短 / 全クリア」（2 行） | （単位なし、`MM:SS`） | 「02:54」 | 「──」 |

> 短縮ラベルを 2 行にする理由：375px 幅 / 360px 幅で 3 列に並べたとき、1 行に「最高スコア」「最長コンボ」「最短全クリア」を収めるとフォントが 10px 未満になる。Sprint 5 HomeMicroStat で確立した「短縮ラベル + アイコンで補助」の規約に沿いつつ、本セルは縦に余裕があるので 2 行表記を採用。

### 値表示の規約

| 状態 | 表示 |
|---|---|
| score: number | `value` を整数表示（カンマ区切りなし、〜400 のレンジを想定） |
| score: null | 「──」（em ダッシュ、`--font-mono`、`--fg-secondary`） |
| maxCombo: number | `value` を整数 + 「連続」 |
| maxCombo: null | 「──」 |
| fastestClear: number | `MM:SS`（`Math.floor(seconds / 60).toString().padStart(2, '0') + ":" + (seconds % 60).toString().padStart(2, '0')`） |
| fastestClear: null | 「──」 |

### 状態
- default のみ。アニメーションなし。**`null` セルでも視覚的に存在感を消さない**：背景は同じ `--bg-surface-2`、値の文字色のみ `--fg-secondary` に落とす。

### サイズバリアント

`md`（標準・Sprint 9 で使用）：上記、最小高 80px。

### アクセシビリティ

- ルート：`role="group"`、`aria-label` は値ありと null で文言を分ける：

| バリアント | aria-label（値あり） | aria-label（null） |
|---|---|---|
| score | 「最高スコア 248」 | 「最高スコア 未達成」 |
| maxCombo | 「最長コンボ 9 連続」 | 「最長コンボ 未達成」 |
| fastestClear | 「最短全クリア 2 分 54 秒」 | 「最短全クリア 未達成」 |

- アイコンは `aria-hidden="true"`、意味は文字で伝える。
- 色だけに頼らない：「──」は必ず aria-label で「未達成」と読み上げる。
- 押下対象ではない（`tabindex` なし）。

### レイアウト・360px 対応

- 360px 以下：内部パディング `--space-3 → --space-2`、値 22px → 20px に縮小（`@media (max-width: 360px)`）。
- ラベル省略は発生しない（短縮ラベル + 改行が前提のため）。

### 使用箇所
- Sprint 9 RecordsTable（5 難易度それぞれの 3 セル）。
- Sprint 9 Completed 画面では使わない（StatTile を使う）。RecordCell は「ベスト記録の値」、StatTile は「セッションの値」と意味が異なるため区別する。

---

## NewRecordBadge（Sprint 9 で追加、Sprint 4 BestScoreCelebrationBadge を一般化）

### 目的
ScoreHero の右上に控えめに付く「**新記録達成**」バッジ。Sprint 4 では「ベストスコア更新」専用だったが、Sprint 9 で 3 指標すべて（score / maxCombo / fastestClear）に対応する一般形に拡張する。複数指標が同時更新の場合は ScoreHero 上に**最大 3 個まで縦並び**で表示する。

### 旧名との関係

- Sprint 4 の `BestScoreCelebrationBadge` を改名・一般化したもの。**components.md ではエイリアスとして残し**、Sprint 4 互換コードのために `BestScoreCelebrationBadge = NewRecordBadge(variant="score")` と等価扱いとする。
- Generator は新規コードでは `NewRecordBadge` を使う。Sprint 4 で書かれた既存コードはそのまま動く（DOM 構造・aria は同じ）。

### 構造

```
[✦ 最高スコア 更新！]
```

- 横長 pill：高さ 28px、左右パディング `--space-3`、`--radius-pill`。
- 背景：`--accent-soft`、文字 `--accent`、フォント `--text-caption` 600。
- 左に 14px のアイコン（指標ごとに変わる、`--accent`）。

### バリアント

| variant | 文言 | アイコン | 用途 |
|---|---|---|---|
| `score` | 「最高スコア 更新！」 | `icon-sparkle`（星） | スコア更新時 |
| `score-first` | 「初ベスト！」 | `icon-sparkle` | スコア初記録 |
| `combo` | 「最長コンボ 更新！」 | `icon-bolt` または `icon-zap` | コンボ更新時 |
| `combo-first` | 「初コンボ記録！」 | `icon-bolt` | 初記録 |
| `fastestClear` | 「最短全クリア 更新！」 | `icon-flag`（または `icon-clock`） | 全クリアタイム更新時 |
| `fastestClear-first` | 「初の全クリア！」 | `icon-flag` | 全クリア初達成 |

> Sprint 4 の `bestUpdated` / `firstBest` は Sprint 9 でそれぞれ `score` / `score-first` のエイリアスとなる。

### サイズと状態

- 表示時：`prefers-reduced-motion: reduce` でない場合、アイコンが 320ms かけて 1 回転（`--motion-slow`）+ pill 全体が 80ms スケール 0.92→1.0。
- `prefers-reduced-motion: reduce`：即座にスタティック表示（回転なし）。
- 複数バッジ同時表示時のスタガー：各バッジを 60ms ずつディレイして登場させる（最大 3 個 × 60ms = 180ms、system.md §5.5 上限内に収まる）。reduced-motion 時はディレイなしで全部即時表示。

### 配置（個数に応じた切替規約）

> **Sprint 9 v2 規約（v1 改定後）**：1 個のときのみ ScoreHero 内オーバーレイ、2 個以上は ScoreHero 直下の独立行。
> 旧 v1 規約（全件 ScoreHero 右上に縦カスケード）は 375px 幅でスコア値と重なる事故が発生したため改定。

#### 1 個のとき（Sprint 4 既定踏襲）

ScoreHero の右上に absolute 配置：

```css
.score-hero {
  position: relative;
  min-height: 128px;          /* 変わらず */
}
.score-hero .new-record-badges {
  position: absolute;
  top: var(--space-3);
  right: var(--space-3);
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  align-items: flex-end;
  max-width: calc(50% - var(--space-3));
}
```

- ScoreHero の `min-height` は **拡張しない**（Sprint 4 既定 128px のまま）。
- スコア値と重ならないよう `max-width: calc(50% - var(--space-3))` で右半分に収める。

#### 2 個・3 個のとき（**Sprint 9 新規・既定**）

ScoreHero の DOM ノードの**外側**に独立行 `.new-record-row` として配置する：

```html
<section class="score-hero">…</section>
<div class="new-record-row" role="status" aria-live="polite" aria-label="…">
  <span class="new-record-badge">…</span>
  <span class="new-record-badge">…</span>
  <span class="new-record-badge">…</span>
</div>
<section class="stats">…</section>
```

```css
.new-record-row {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  align-items: stretch;
}
.new-record-row .new-record-badge {
  min-height: 32px;
  justify-content: center;       /* 親幅に対しアイコン+テキストを中央寄せ */
  padding: 6px var(--space-4);
  font-size: 13px;               /* 1 個オーバーレイ時の 12px から少し大きく */
  line-height: 1.2;
  white-space: nowrap;
}
```

- ScoreHero とは別 DOM なのでスコア値と重なることが**原理的にありえない**（375 / 360 / 1280px 同じ）。
- 独立行内では各バッジが親幅にフィット（stretch）。視覚的に「祝福通知行」として読める強さを持つ。
- 上限 3 個（仕様上、3 指標同時更新の最大）。
- 順序：score → fastestClear → combo（screens.md sprint-9 §5.4 の優先度）。
- ScoreHero の min-height は拡張しない（128px のまま）。`.score-hero--multi-badge` や `:has(.new-record-badge:nth-child(2))` も不要。
- レイアウト切替は Generator が「`flagsAreNewRecord` の true 個数」を見て決める：1 個 → ScoreHero 内オーバーレイ、2 個以上 → 独立行。

### ScoreHero との連動

- **常に `min-height: 128px`**（Sprint 4 既定踏襲）。複数バッジでも拡張しない。
- 1 個のとき：ScoreHero 内に `.new-record-badges`（オーバーレイ）。
- 2 個以上：ScoreHero の DOM 外、`.stack` の次の子として `.new-record-row`。

### アクセシビリティ（**統一規約**）

- **個数に関わらず親要素に `role="status"` と `aria-live="polite"` を集約**する規約とする（v2 で統一）。
  - 1 個（オーバーレイ）：親 `.new-record-badges` に `role="status" aria-live="polite" aria-label="..."`、子 `.new-record-badge` には `aria-hidden` を付けない（テキスト「〇〇 更新！」を SR が読んでも害がない；ただし「自然文 aria-label」が親に集約されているので親優先で読まれる）。
  - 2 個以上（独立行）：親 `.new-record-row` に `role="status" aria-live="polite" aria-label="..."`、子 `.new-record-badge` は `aria-hidden="true"`（読み上げの重複防止）。
- 自然文 aria-label：
  - 1 個 score：「最高スコアを更新しました」
  - 1 個 score-first：「初ベスト達成」
  - 1 個 combo：「最長コンボを更新しました」
  - 1 個 combo-first：「初めてのコンボ記録です」
  - 1 個 fastestClear：「最短全クリアタイムを更新しました」
  - 1 個 fastestClear-first：「初めて全クリアを達成しました」
  - 2 個：「2 つの新記録を達成しました：〇〇、△△」（〇〇 / △△ は優先度順）
  - 3 個：「3 つの新記録を達成しました：最高スコア、最短全クリア、最長コンボ」
- 色だけに頼らない：必ずテキスト「〇〇 更新！」「初〇〇」を含む。
- aria-live 連続発火を 1 つに集約することで、SR が短時間に複数の status を読み上げて負荷になる事態を防ぐ。

### 使用箇所
- Sprint 9 ScoreHero の右上に absolute 配置（複数並びは縦カスケード）。
- 将来：Sprint 10（バッジ）で同じ pill 形式を BadgeUnlockBadge（仮）に流用する余地あり。

---

## NewRecordCelebration（Sprint 9 で追加、Sprint 4 BestScoreCelebration を一般化）

### 目的
新記録達成時の祝福を、ガボールアプリの基本思想（system.md §0「動きは最小限・短く」）に沿った形で控えめに提示する。Sprint 4 BestScoreCelebration の演出フレームを完全継承し、3 指標どれにも対応できるよう一般化する。**画面シェイク・大きなフラッシュ・全画面パーティクルは禁止**（system.md §5.4 / §5.5 厳守）。

### 旧名との関係

- Sprint 4 の `BestScoreCelebration` を改名・一般化したもの。**components.md ではエイリアスとして残し**、Sprint 4 互換コードのために `BestScoreCelebration = NewRecordCelebration(variant="score")` と等価扱いとする。
- Generator は新規コードでは `NewRecordCelebration` を使う。

### 構造

- Completed 画面の上に position: fixed; inset: 0; z-index: 100 で重なる軽量レイヤー。
- スクリム：`rgba(0,0,0,0.30)`（ダーク）/ `rgba(255,255,255,0.40)`（ライト）。
- 中央に縦並び：
  1. **アイコン**：80px、`--accent`、円形ソフトリング背景（`--accent-soft`、120px 円）。指標ごとに形が違う。
  2. **タイトル**：「最高スコア 更新！」など（`--text-title`、`--fg-primary`）。
  3. **サブテキスト**：旧→新の対比（`--text-label`、`--fg-secondary`、`--font-mono`、tabular-nums）。
- 周囲に**最大 6 個の小さな円**（直径 6〜10px、`--accent-soft` または `--accent`）が中央から外側に最大 ±32px 移動しつつフェード。

### バリアント別の中央コンテンツ

| variant | アイコン | タイトル | サブテキスト |
|---|---|---|---|
| `score` | `icon-sparkle` | 「最高スコア 更新！」 | 旧 245 → 新 268 |
| `score-first` | `icon-sparkle` | 「初ベスト達成！」 | 「スコア 268」 |
| `combo` | `icon-bolt` / `icon-zap` | 「最長コンボ 更新！」 | 旧 7 → 新 9（連続） |
| `combo-first` | `icon-bolt` | 「初コンボ記録！」 | 「9 連続」 |
| `fastestClear` | `icon-flag` / `icon-clock` | 「最短全クリア 更新！」 | 旧 03:18 → 新 02:54 |
| `fastestClear-first` | `icon-flag` | 「初の全クリア達成！」 | 「02:54」 |

### タイミング（system.md §5.5 厳守、Sprint 4 / Sprint 8 と同一）

| フェーズ | 時間 | 内容 |
|---|---|---|
| 0.0s | 開始 | スクリム + 中央カードフェードイン開始（アイコン scale 0.96→1.0） |
| 0.4s | ピーク | アイコンと文字が完全可視、周囲の円が外側へフェードしながら移動 |
| 1.2s | 維持 | 0.8 秒間ホールド |
| 1.5s | 終了 | フェードアウト → DOM 除去 |

合計 1.2〜1.5 秒。`--motion-base` / `--motion-slow` を組み合わせて構成。

### `prefers-reduced-motion: reduce` 対応（必須）

Sprint 4 / Sprint 8 と同じ規約：

- 中央カード：フェード・スケールを無効、即座にスタティック表示 → 1.5 秒滞在 → 即時消滅。
- 周囲の小さな円：そもそも描画しない。
- スクリム：即時表示・即時消滅。

### 表示条件

- セッション完了直後の Completed 画面で、`onSessionCompleted` が `newRecords` のいずれかを true にしたとき。
- 中断時は出さない（ベスト判定が走らないため）。
- 同一セッション内で 2 回以上発火しない。
- `StreakMilestoneCelebration` が同時発火するときは出さない（screens.md sprint-9 §7、StreakMilestoneCelebration を優先）。

### 複数指標同時更新時の代表バリアント選択（重要）

screens.md sprint-9 §6.5 の優先度：

1. score / score-first を優先
2. それ以外で fastestClear / fastestClear-first
3. それ以外で combo / combo-first

中央カードには代表 1 つだけを表示し、他指標の事実は ScoreHero 上の NewRecordBadge 群で示す。役割分担：

- 中央演出（NewRecordCelebration）：「達成の瞬間」を強く 1 指標に絞って体験
- ScoreHero 上のバッジ群（NewRecordBadge）：「何が新記録か」を網羅的に提示（持続表示）

### 振る舞いの規約

- 表示は新記録時のみ。同点・同タイムは更新しない（演出疲れ防止）。
- 中断時は出さない。
- 同一セッション内で 2 回以上発火しない。

### アクセシビリティ

- ルート：`role="status"`、`aria-live="polite"`。
- aria-label はバリアントごとに自然文（screens.md sprint-9 §6.8）。
- フォーカスは奪わない。
- 演出中もユーザーが「もう一度」を押せる：押下を検知したら演出を即時終了して Training に進む。
- 色だけに頼らない：アイコン形状 + タイトル文 + 旧→新の数値で意味を冗長化。
- 音：Sprint 9 では出さない（Sprint 13 の設定で本格化）。

### StreakMilestoneCelebration / BestScoreCelebration（旧）との関係

| 項目 | NewRecordCelebration | StreakMilestoneCelebration |
|---|---|---|
| 中央アイコン | 指標ごと（star / bolt / flag、80px、`--accent`） | 炎（`icon-flame`、80px、`--accent`） |
| タイトル | 「最高スコア 更新！」「最長コンボ 更新！」「最短全クリア 更新！」「初〇〇」 | 「7 日達成！」「30 日達成！」など |
| サブ | 旧→新（`--font-mono`、tabular-nums） | 「連続トレーニング」（`--text-label`） |
| 演出時間・上限 | 1.5 秒、要素 ≤ 7、移動 ±32px | **同じ**（system.md §5.5 厳守） |
| reduced-motion 対応 | 必須 | **同じ**（必須） |
| 優先順位 | StreakMilestone より低い（screens.md sprint-9 §7） | 最優先 |

両者は構造的に対称（中央アイコン + タイトル + サブ + 周囲の円）。実装上は共通ベースから派生してよい（Generator 判断）。

### 使用箇所
- Sprint 9 Completed 画面（新記録更新時のみ）。
- Sprint 4 旧コードは `BestScoreCelebration = NewRecordCelebration(variant="score")` のエイリアスで継続動作。

---

## StatTile（Sprint 4 既存、Sprint 9 で 6 タイル並びへの対応規約を追記）

> Sprint 4 で確立した md バリアント（高さ 96px）はそのまま。Sprint 9 で 4 タイル → 6 タイルに増やす際の追加規約を本節で記述する。

### Sprint 9 で増えるバリアント（コンテンツ規約）

#### maxCombo バリアント

- アイコン：`icon-bolt` または `icon-zap`（20px、`--fg-secondary`）。
- ラベル：「最長コンボ」（短縮可：「コンボ」、`--text-caption`、`--fg-secondary`）。
- 値：`stats.maxCombo`（整数、24px、`--font-mono`、`--fg-primary`）。
- 単位：「連続」（`--text-caption`、`--fg-secondary`）。
- null / 中断時：「0」を `--fg-secondary` で表示（**`null` は中断時のみ**）。

#### fullCleared バリアント

3 状態（達成 / 未達 / 中断）を持つ：

| 状態 | アイコン | 値 | サブ |
|---|---|---|---|
| 達成（`fullCleared === true`） | `icon-trophy`（`--accent`、`--accent-soft` 円形 24px 内） | 「達成」（`--text-label` 600、`--fg-primary`） | 「全 5 ラウンド / 02:54」（`--text-caption`、`--fg-secondary`） |
| 未達（`fullCleared === false`、completed） | `icon-circle`（中空丸、`--fg-secondary`） | 「──」（24px、`--font-mono`、`--fg-secondary`） | 「N ラウンドまで」（`--text-caption`、`--fg-secondary`、N は `stats.rounds`） |
| 中断（`completed === false`） | `icon-circle`（`--fg-disabled`） | 「──」（`--fg-disabled`） | サブなし |

> 達成時にも `--accent` で大きく塗らない理由：このセルは「6 つの統計の 1 つ」であり、達成感の主役は ScoreHero / NewRecordCelebration に集約する（Sprint 4 §3.5 規約継承）。

### 6 タイル並びのレイアウト

```css
.stats-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-2);
}
```

3 行 × 2 列で 6 タイル。各タイルは Sprint 4 既定の `height: 96px`。3 行 × 96px + gap 2 × 8px = 304px。

順序（行優先・上から）：

1. 所要時間 / 発見数
2. 正答率 / 不正解
3. **最長コンボ** / **全クリア**

> 順序の根拠：Sprint 4 既存の 4 タイルが上 2 行、Sprint 9 新規が下 1 行に固まることで、ユーザーは「これまで通りの指標 + 新指標」と読み取れる。

### 360px 以下

- 各タイル数値 24px → 22px、内部パディング `--space-3 → --space-2`。
- アイコン 20px → 18px。
- 6 タイル並びでも縦に伸びるだけで横は破綻しない。

### アクセシビリティ

- 全タイル：`role="group"`、`aria-label` は自然文：
  - 「最長コンボ 9 連続」 / 「最長コンボ 0 連続」
  - 「全クリア 達成、全 5 ラウンド、所要時間 2 分 54 秒」 / 「全クリア 未達成、3 ラウンドまで」 / 「全クリア 未達成」（中断時）
- アイコンは `aria-hidden="true"`。

---

## HomeMicroStat（Sprint 5 既存、Sprint 9 で `best-score` を active 化）

> 既存定義は本ドキュメント上方の HomeMicroStat セクションを参照。Sprint 5 で UI のみ完成、Sprint 9 で `best-score` バリアントの押下を有効化する。

### Sprint 9 で `best-score` バリアントが押下可能になる

| 項目 | Sprint 5 | Sprint 9 |
|---|---|---|
| ルートタグ | `<div role="group">` | `<button type="button">` または `<a href="/records">`（Generator 判断） |
| 押下時の振る舞い | なし | `/records` へ遷移 |
| `aria-label`（値あり） | 「ベストスコア 248」 | 「ベストスコア 248、ベスト記録一覧へ」 |
| `aria-label`（null） | 「ベストスコア 未記録」 | 「ベスト記録 未記録、ベスト記録一覧へ」 |
| 表示する値 | Sprint 4 `bestScore.value` | **Sprint 9 で `bestScores` 全難易度のうち最大の `score.value` を表示**（getDisplayedBestScore） |
| フォーカスリング | なし | 外側 2px `--accent`、`outline-offset: 2px` |
| 押下時の演出 | なし | `scale(0.98)` 120ms（HomeNavTile active 規約継承） |
| 視覚（背景・色等） | Sprint 5 既定 | **同じ**（disabled-coming → active で見た目は変えず、機能のみ加える） |

### `total-sessions` バリアントは Sprint 9 で変更しない

`total-sessions` は累計セッション数を表示する用途で、押下対象化するかは別検討（Sprint 7 進捗ダッシュボードへの導線として将来再検討、Sprint 9 ではそのまま静的）。

### disabled-coming 規約との関係

HomeMicroStat は Sprint 5 components.md §disabled-coming 共通規約の**対象外**（押下対象でないため）。Sprint 9 では「**ボタン化**」が必要：

1. ルートタグを `<div>` → `<button>` または `<a>` に変える。
2. `aria-label` を更新（押下先を含める）。
3. 押下時の遷移ハンドラを実装。
4. フォーカスリング・押下スケール演出を有効化。
5. **disabled-coming 関連属性は元々付いていないので外す作業は不要**。

### Sprint 9 で値の取り方が変わる

- Sprint 4 / Sprint 5：`state.bestScore.value` を直接読む。
- Sprint 9：`getDisplayedBestScore(state)` を使う：

```
function getDisplayedBestScore(state) {
  const all = Object.values(state.bestScores)
    .map(b => b.score.value)
    .filter(v => v !== null);
  if (all.length === 0) return null;
  return Math.max(...all);
}
```

migrate v1→v2 を経たデータでは、旧 `bestScore.value` が `bestScores[old.level].score.value` に転記済みなので、ユーザー視点で「Home のベスト表示が消えた」現象は起きない（screens.md sprint-9 §9.4）。

---

## BadgeCard（Sprint 10 で追加）

### 目的

BadgesScreen で 1 個のバッジを表示するカード。**取得済み / 未取得**の 2 バリアントを持ち、取得済みではフルカラー + タイトル + 取得日、未取得ではグレー化 + タイトル（控えめ）+ ヒント文を提示する。仕様書 §機能6 の「未取得バッジには取得条件のヒントが表示される」「取得済みバッジ数 / 全バッジ数が一覧画面で確認できる」を満たすコア要素。

### 構造

```
┌─────────────────┐
│  ┌──────────┐    │
│  │  [icon]   │   │  ← アイコン円形（48px）
│  └──────────┘    │
│   タイトル        │  ← --text-label 600 / 14px、中央寄せ、最大 2 行
│   サブ            │  ← --text-caption / 12px、中央寄せ、最大 2 行
└─────────────────┘
```

- 背景：`--bg-surface-2`、`--radius-md`、内部パディング `--space-3`、中央寄せ。
- 内部レイアウト：`display: flex; flex-direction: column; align-items: center; gap: var(--space-2); text-align: center;`。
- 高さ：可変（最小 132px、サブテキスト 2 行込み）。3 列 grid 内で各カードは独立した高さで OK（`align-items: start`）。

### バリアント

| バリアント | アイコン円形 背景 | アイコン色 | タイトル色 | サブ |
|---|---|---|---|---|
| **unlocked**（取得済み） | `--accent-soft` | `--accent` | `--fg-primary` | 取得日 `YYYY-MM-DD`（`--text-caption`、`--fg-secondary`、`--font-mono`、tabular-nums） |
| **locked**（未取得） | `--bg-surface`（`--bg-surface-2` セル上で 1 段沈める） | `--fg-disabled` | `--fg-secondary` | ヒント文 `def.hint`（`--text-caption`、`--fg-secondary`、最大 2 行、`text-overflow: ellipsis`） |

### レアリティ表現（unlocked のみ）

- **common**：標準。リング 2px、コーナーラベルなし。
- **rare**：アイコン円形のリング 3px に強調 + 右上に小さなテキストラベル「rare」（`--text-caption` 10px、`--accent`、`position: absolute; top: 4px; right: 6px;`）。
- **legendary**：リング 3px + 右上「legendary」コーナーラベル + アイコン円形の内側に微細な放射状グラデーション（`background: radial-gradient(circle, var(--accent-soft) 30%, var(--bg-surface-2) 100%);`）。**派手にしない**：基本思想「目に優しい・低彩度」を守る。

> locked バリアントではレアリティを表現しない（仕様書「ネタバレし過ぎない」を視覚にも適用、取得後のサプライズを温存）。

### アイコン円形

- 直径 48px、`--radius-circle`。内部 SVG アイコン 24px、stroke 1.5px。
- 中央配置：`display: flex; align-items: center; justify-content: center;`。
- リング：`box-shadow: inset 0 0 0 2px var(--accent-soft);`（common）または `inset 0 0 0 3px var(--accent-soft);`（rare / legendary）で内枠を表現。

### サイズ

- 最小幅：96px（375px 幅で 3 列 grid + gap が成立）。
- 360px 以下：`gap` を `--space-2` に詰める対応で十分（カード自体のサイズは変えない）。

### 状態

- default のみ。**Sprint 10 では押下対象でない**（タップしても何も起きない）。`tabindex` を付けない（フォーカス順序から外す）。
- 将来 Sprint 13 で詳細モーダルを開く拡張余地。

### アクセシビリティ

- `role="group"`、`aria-label` は自然文：

| バリアント | aria-label の例 |
|---|---|
| unlocked common | 「取得済み：はじめの一歩、2026 年 4 月 10 日に取得」 |
| unlocked rare | 「取得済み：1 週間達成（rare）、2026 年 4 月 25 日に取得」 |
| unlocked legendary | 「取得済み：1 ヶ月の達人（legendary）、2026 年 4 月 25 日に取得」 |
| locked | 「未取得：30 日達成。1 ヶ月続けることができたら…」 |

- アイコンは `aria-hidden="true"`、意味は文字で伝える。
- 色だけに頼らない：「取得済み」「未取得」をテキストで明示、アイコン色 / タイトル色 / サブ内容で区別。
- 取得日：自然文（「YYYY 年 MM 月 DD 日」）に変換して読み上げ（視覚は `YYYY-MM-DD`、SR は自然文）。

### 振る舞いの規約

- カードに**演出を付けない**（system.md §0「動きは最小限・短く」、未取得を点滅させて煽る等は明確に避ける）。
- 取得済みのアイコンが「フルカラー」と表現されるが、本アプリの低彩度方針により `--accent` 1 色のみ。「カラフル」とは異なる。
- 取得日のフォーマットは Sprint 8 の `toLocalDateString` と同じ `YYYY-MM-DD`（ローカル日付）。

### 使用箇所

- BadgesScreen の取得済み / 未取得それぞれの BadgeGrid 内（Sprint 10）。
- 将来：Sprint 13 で「設定 → バッジ詳細」を実装する際に同じ BadgeCard を流用候補。

---

## BadgeGrid（Sprint 10 で追加、薄いラッパー）

### 目的

BadgeCard を 3 列で並べる軽量グリッド。components.md §HeatmapStrip / §BadgeCard / §RecordsTable と同様、**ほぼ CSS のみで成立する薄いラッパー**として定義する。

### レイアウト

```css
.badge-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--space-3);
}
@media (max-width: 360px) {
  .badge-grid {
    gap: var(--space-2);
  }
}
```

- 375px 幅：各セル幅 `(375 - 32 padding - 24 gap*2) / 3 ≒ 106px`。
- 360px 幅：`gap: --space-2` で `(360 - 32 padding - 16 gap*2) / 3 ≒ 104px`。

### バリアント

- **standard**（既定）：上記 3 列固定。
- 将来：4 列 / 5 列（バッジ総数が増えた場合）も検討余地。Sprint 10 では 3 列で 14 個 = 5 行（取得状況により分割）が表示密度として適切。

### 状態
- default のみ。

### アクセシビリティ

- ルート：`role="list"`、各 BadgeCard が `role="listitem"`。
- BadgesScreen 内では取得済み / 未取得 の 2 つの BadgeGrid が並ぶ。それぞれの `aria-label` は親セクションのヘッダー（「取得済みバッジ」「未取得バッジ」）が担う。

### 使用箇所

- BadgesScreen の取得済みグリッド + 未取得グリッド。

---

## BadgeUnlockToast（Sprint 10 で追加、Completed 画面のインライン）

### 目的

セッション完了時に新規取得したバッジを Completed 画面に**インラインで**告知する小さなカード。Sprint 8 StreakRow / StreakRestartCard と同じ「インライン要素」のレイヤーに属する。**画面下端から滑り込む Toast（components.md §Toast）ではなく、縦スタックに 1 行追加する持続表示カード**であることに注意。命名は「祝福通知」の系譜を残すため。

### 構造（単一バッジ）

```
┌─────────────────────────────────────┐
│ [icon]   バッジ取得：はじめの一歩       │  ← --text-label 600 + 任意のレアリティチップ右上
│          最初の 1 回でもらえる…       │  ← --text-caption / --fg-secondary
└─────────────────────────────────────┘
```

- 高さ：可変（最小 64px、テキスト 2 行込み）。
- 背景：`--bg-surface-2`、`--radius-md`、内部パディング `--space-3 --space-4`。
- 構成（横一列、`align-items: center`、`gap: var(--space-3)`）：
  1. **左**：アイコン円形バッジ（48px、背景 `--accent-soft`、アイコン `--accent`、stroke 1.5px、24px）。**rare / legendary はリング 2px → 3px に太く**（BadgeCard と同じ規約）。
  2. **中央**：縦 2 段。上段にタイトル（`--text-label` 600、`--fg-primary`、「バッジ取得：{バッジ名}」）、下段にサブテキスト（`--text-caption`、`--fg-secondary`、最大 1 行、`text-overflow: ellipsis`、内容はバッジの `hint` または短文）。
  3. **右上（オプション）**：レアリティチップ（rare / legendary のときのみ）。28px 高、`--text-caption` 11px、背景 `--accent-soft`、文字 `--accent`、`--radius-pill`、`position: absolute; top: 6px; right: 6px;`。

### 左バンド（rare / legendary のみ）

- 左に 4px の縦バー（`::before`、`--accent` 色、`border-top-left-radius` / `border-bottom-left-radius` で角を `--radius-md` に揃える）。
- common には付けない（過剰になるため）。
- Banner / DisclaimerCard / StreakRestartCard / NextDifficultyHint と同じ視覚言語の延長（一貫性）。

### 集約カード（+N more）

```
┌─────────────────────────────────────┐
│ [+]    他に 2 個のバッジを取得          │  ← --text-label 500
│        実績画面で確認できます          │  ← --text-caption / --fg-secondary
└─────────────────────────────────────┘
```

- 単一バッジ Toast と同じレイアウト。左アイコン円形は `+` 記号（24px、`--accent`、`--accent-soft` 背景）。
- 押下で `/badges` へ遷移（`<button>` または `<a>`）。
- 押下時演出：`scale(0.98)` 120ms（HomeNavTile active 規約継承）、フォーカスリング `--accent` 2px、`outline-offset: 2px`。
- 4 個以上同時取得時、3 行目を集約カードに置き換え。N = 同時取得数 - 表示済み 2 個（=表示が「2 個 + 集約 1 個」になる）。
- 集約された個別バッジ名は visually hidden の `<ul>` で読み上げる：「3 日続けて、積み重ねの始まり」。

### バリアント

| variant | 用途 | 視覚 |
|---|---|---|
| **single-common** | common バッジ 1 個 | 左バンドなし、レアリティチップなし |
| **single-rare** | rare バッジ 1 個 | 左バンド `--accent`、右上に「rare」チップ |
| **single-legendary** | legendary バッジ 1 個 | 左バンド `--accent`、右上に「legendary」チップ、アイコンリング 3px |
| **aggregated** | +N more 集約カード | 左アイコンが `+`、押下可（`<button>` 化）、フォーカスリング有効 |

### 配置（Completed 画面の縦スタック内）

- StreakRow / StreakRestartCard の下、NextDifficultyHint の上（screens.md sprint-10 §5.3）。
- 最大 3 行（個別 3 個 / 個別 2 個 + 集約 / 個別 1 個 + 集約は発生しない＝個別 2〜3 個までは集約せず）。

### 状態

- default のみ。アニメーションなし（親 Completed 画面のフェードインに同期）。
- aggregated バリアントのみ：押下時 `scale(0.98)` 120ms、フォーカスリング表示。

### アクセシビリティ

- `role="status"`、`aria-live="polite"`（Completed 画面表示時に SR が読み上げる）。
- `aria-label`：

| バリアント | aria-label の例 |
|---|---|
| single-common | 「バッジ取得：はじめの一歩」 |
| single-rare | 「バッジ取得：1 週間達成（rare）」 |
| single-legendary | 「バッジ取得：1 ヶ月の達人（legendary）」 |
| aggregated | 「他に 2 個のバッジを取得しました：3 日続けて、積み重ねの始まり。実績画面で確認できます」 |

- アイコンは `aria-hidden="true"`、意味はテキストで伝える。
- 色だけに頼らない：必ずアイコン + 「バッジ取得：」プレフィックス + タイトル + レアリティ（rare / legendary のみ）を併記。
- aggregated カードは `<button type="button">` または `<a href="/badges">`。フォーカス順序に含まれる（Tab で到達可）。

### 振る舞いの規約

- 表示は新規取得時のみ。既取得バッジは Toast に含めない。
- 中断時は出さない（screens.md §4.1 でバッジ判定が走らないため）。
- 演出（スライドイン等）を付けない。Completed 画面に静的に積まれるだけ。
- aggregated カード押下：`/badges` へ遷移。**Completed 画面を完了 / 中断扱いにはしない**（離脱するだけ、戻ってきた場合は通常の Completed 画面が再表示）。

### 使用箇所

- Sprint 10 Completed 画面（バッジ取得時のみ）。

---

## LegendaryBadgeUnlockCelebration（Sprint 10 で追加、オーバーレイ演出）

### 目的

レアリティ `legendary` のバッジを取得した瞬間、Completed 画面の上に**短く控えめに**祝福を提示するオーバーレイ。Sprint 4 BestScoreCelebration / Sprint 8 StreakMilestoneCelebration / Sprint 9 NewRecordCelebration と同じ演出フレームを継承し、**system.md §5.5 演出の上限**を厳守する。**ストリーク系 legendary バッジ（streak-30 / streak-100）は本演出の対象外**（StreakMilestoneCelebration が同時発火するため、screens.md sprint-10 §6.6 規約）。

### 構造

- レイヤー：Completed 画面の上に `position: fixed; inset: 0; z-index: 100;` で重なる軽量レイヤー。
- スクリム：`rgba(0,0,0,0.30)`（ダーク）/ `rgba(255,255,255,0.40)`（ライト）。
- 中央に縦並び：
  1. **アイコン**：80px、`--accent`、円形ソフトリング背景（`--accent-soft`、120px 円）。**バッジ定義の `icon` をそのまま使う**（例：`cumulative-100sessions` なら `icon-check-circle`）。
  2. **タイトル**：「バッジ獲得！」（`--text-title`、`--fg-primary`）。**バッジ名はサブで出す**（中央の主役は「達成の瞬間」、バッジ名は補助情報）。
  3. **バッジ名サブ**：取得したバッジの `title`（例：「100 回の達人」）。`--text-label`、`--fg-primary`。
  4. **最下段サブ**：「legendary」（`--text-caption`、`--accent`、`--font-mono`）。レアリティを明示。
- 周囲に**最大 6 個の小さな円**（直径 6〜10px、`--accent-soft` または `--accent`）が中央から外側に最大 ±32px 移動しつつフェード。`prefers-reduced-motion: reduce` のとき描画しない。

### タイミング

| フェーズ | 時間 | 内容 |
|---|---|---|
| 0.0s | 開始 | スクリム + 中央カードフェードイン開始（アイコン scale 0.96→1.0） |
| 0.4s | ピーク | アイコンと文字が完全可視、周囲の円が外側へフェードしながら移動 |
| 1.2s | 維持 | 0.8 秒間ホールド |
| 1.5s | 終了 | フェードアウト → DOM 除去 |

合計 1.2〜1.5 秒。`--motion-base` / `--motion-slow` を組み合わせて構成。

### system.md §5.5 演出の上限

- 時間 ≤ 1.5s ✓
- 同時要素 ≤ 7 個（中央 1 + 周囲最大 6）✓
- 移動量 ≤ ±32px ✓
- ガボール領域に被せない（Completed 画面にガボール領域なし）✓
- `prefers-reduced-motion: reduce` で必ず無効化 ✓

### `prefers-reduced-motion: reduce` 対応（必須）

- 中央カード：フェード・スケールを無効、即座にスタティック表示 → 1.5 秒滞在 → 即時消滅。
- 周囲の小さな円：そもそも描画しない。
- スクリム：即時表示・即時消滅。

### 表示条件

- セッション完了直後（`onSessionCompleted` のフロー）に新規取得したバッジ群の中に `rarity === "legendary"` が 1 つ以上含まれているとき。
- 複数の legendary 同時取得時：マスターデータの順序で**最初の 1 つ**を代表として再生。
- **`category === "streak"` の legendary バッジ（streak-30 / streak-100）は対象外**：StreakMilestoneCelebration が同時発火するため重複を避ける（screens.md sprint-10 §6.6）。
- **StreakMilestoneCelebration が同時発火するときは出ない**（screens.md sprint-10 §7.1：StreakMilestoneCelebration > LegendaryBadgeUnlockCelebration）。
- 中断時は出ない（バッジ判定が走らないため自然に発火しない）。
- 同一セッション内で 2 回以上発火しない（保証）。

### 振る舞いの規約

- 表示は新規 legendary 取得時のみ。
- 中断時は出さない。
- 演出中もユーザーが「もう一度」「ホームに戻る」を押せる：押下を検知したら演出を即時終了して該当遷移へ。

### アクセシビリティ

- `role="status"`、`aria-live="polite"`。
- aria-label：「バッジ獲得、100 回の達人、レジェンダリー」のような自然文（バッジ名 + レアリティ）。
- フォーカスは奪わない（Completed 画面のタイトルが既にフォーカスを持っている）。
- 色だけに頼らない：アイコン形状 + 「バッジ獲得！」テキスト + バッジ名 + 「legendary」サブで意味を冗長化。
- 音：Sprint 10 では出さない（Sprint 13 の設定で本格化）。

### 先行 Celebration との関係

| 項目 | NewRecordCelebration（Sprint 9） | StreakMilestoneCelebration（Sprint 8） | LegendaryBadgeUnlockCelebration（Sprint 10） |
|---|---|---|---|
| 中央アイコン | 指標ごと（star / bolt / flag、80px、`--accent`） | 炎（`icon-flame`、80px、`--accent`） | バッジ定義の `icon`（80px、`--accent`） |
| タイトル | 「最高スコア 更新！」など | 「7 日達成！」など | 「バッジ獲得！」 |
| 主要サブ | 旧→新（`--font-mono`、tabular-nums） | 「連続トレーニング」（`--text-label`） | バッジ名（`--text-label`、`--fg-primary`） |
| 最下段サブ | なし | なし | 「legendary」（`--text-caption`、`--accent`、`--font-mono`） |
| 演出時間・上限 | 1.5 秒、要素 ≤ 7、移動 ±32px | 同じ | **同じ**（system.md §5.5 厳守） |
| reduced-motion 対応 | 必須 | 必須 | **必須** |
| 優先順位 | 最下位（StreakMilestone / LegendaryBadge より低い） | 最優先 | 中位（StreakMilestone より低く、NewRecord より高い） |

3 つは構造的に対称（中央アイコン + タイトル + サブ + 周囲の円）。実装上は共通ベースから派生してよい（Generator 判断）。

### 使用箇所

- Sprint 10 Completed 画面（legendary バッジ取得時のみ、ストリーク系 legendary を除く）。

---

## AchievementHeader（Sprint 10 で追加、薄いコンポーネント）

### 目的

BadgesScreen の最上部で「N / M 個取得」と進捗バーを大きく見せる達成サマリー。仕様書 §機能6 受け入れ基準「取得済みバッジ数 / 全バッジ数が一覧画面で確認できる」を満たす。

### 構造

```
┌─────────────────────────────────────────┐
│  取得済み                                 │  ← --text-heading / --fg-primary
│  7 / 14                                  │  ← 大型カウンター
│  [████████░░░░░░░░] 50%                  │  ← 進捗バー + パーセント
└─────────────────────────────────────────┘
```

- 全幅 100%（親 stack 内）、内部 `display: flex; flex-direction: column; gap: var(--space-2);`。
- セクション見出し「取得済み」：`--text-heading`（18px）、`--fg-primary`、太字 600、左寄せ。
- カウンター：横一列。「7」を `--text-display`（40px、`--font-mono`、tabular-nums、`--accent`、太字 700）、「/ 14」を `--text-display`（同サイズ、`--font-mono`、`--fg-secondary`）。
  - 「7」が `--accent` で目立つ、「14」は分母として控えめ。
  - 取得 0 個（empty）バリアント：「0」も `--fg-secondary` に落とす（達成感ゼロを派手に見せない）。
- 進捗バー（ProgressBar、Sprint 1 既存を流用）+ パーセント表記（横並び）：
  - ProgressBar：高さ 8px、`--radius-pill`、塗り `--accent`、トラック `--bg-surface-2`。`flex: 1` でカウンター行の右側を埋める。
  - パーセント：`--text-caption`、`--fg-secondary`、進捗バー右に `gap: var(--space-2)`。

### バリアント

| バリアント | 条件 | 視覚 |
|---|---|---|
| **active**（標準） | 1 個以上取得 | 「N」が `--accent` 強調、進捗バー塗り `--accent`、パーセント表示 |
| **empty** | 0 個取得 | 「0」が `--fg-secondary` 控えめ、進捗バー塗り 0%（トラックのみ）、パーセント「0%」を `--fg-secondary` |
| **complete** | 全取得（M / M） | 「N」も「/ M」も `--accent`（達成感を表現）、進捗バー 100% 塗り、パーセント「100%」を `--accent` |

### 状態

- default のみ。アニメーションなし（達成感を煽る派手な演出は基本思想に反する）。
- `prefers-reduced-motion` の影響なし（そもそも動かない）。

### アクセシビリティ

- ルート：`role="region"`、`aria-labelledby` で「取得済み」見出しを参照。
- 全体の `aria-label`：「14 個中 7 個取得、進捗 50 パーセント」（自然文）。empty なら「14 個中 0 個取得、進捗 0 パーセント」、complete なら「14 個中 14 個取得、進捗 100 パーセント、すべて取得済み」。
- 進捗バー：`role="progressbar"`、`aria-valuenow={N}`、`aria-valuemin="0"`、`aria-valuemax={M}`、`aria-label="バッジ取得進捗"`（ProgressBar 既定の継承）。
- カウンターの数値「7」「14」は装飾的に見えるが、`aria-label` で全体を補足する形にする。

### 振る舞いの規約

- カウンターの値は BadgesScreen 表示時に算出（取得時のリアルタイム更新は不要、画面マウント時の値で固定）。
- 進捗バー幅は `width: ${(N / M) * 100}%` で動的に設定（インライン style または CSS カスタムプロパティ）。

### 使用箇所

- BadgesScreen の最上部（BackHeader の直下）。Sprint 10 では本コンポーネントの再利用箇所はないため、定義は薄め（screens.md sprint-10 §8.4 に詳細を集約）。

---

## HomeNavTile（Sprint 5 既存、Sprint 10 で 4 タイル化規約を追加）

> 既存定義は本ドキュメント上方の HomeNavTile セクションを参照。Sprint 5 で 3 タイル横並び、Sprint 7 で「進捗を見る」を active 化、Sprint 10 で **2×2 グリッド対応 + 「実績」タイル追加**。

### Sprint 10 で追加されるレイアウト規約：2×2 グリッド

#### Sprint 5 までの 3 列横並び

```css
.home-nav-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--space-2);
}
```

- 3 タイル（モード / 進捗 / 設定）。
- 375px 幅で各タイル幅 ~107px。

#### Sprint 10 から：2×2 グリッド

```css
.home-nav-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--space-3);
}
```

- 4 タイル（モード / 進捗 / 実績 / 設定）。
- 375px 幅で各タイル幅 ~169px、360px 幅で ~158px。Sprint 5 の 3 列構成より各タイルに余裕ができる。

#### グリッドの行優先順序

| 位置 | タイル | アイコン | 状態 | ラベル | 解放スプリント |
|---|---|---|---|---|---|
| 1 行目 左 | ゲームモード | `icon-grid-3x3` | disabled-coming | ゲームモード（準備中） | Sprint 12 |
| 1 行目 右 | 進捗を見る | `icon-bar-chart-2` | active | 進捗を見る | Sprint 7 |
| 2 行目 左 | **実績**（**Sprint 10 新規**） | `icon-award` | **active** | 実績 | Sprint 10 |
| 2 行目 右 | 設定 | `icon-settings` | disabled-coming | 設定（準備中） | Sprint 13 |

### Sprint 10 で追加される「実績」タイル

| 項目 | 値 |
|---|---|
| アイコン | `icon-award`（Sprint 10 新規）— stroke 1.5px、24px、`--fg-secondary` |
| ラベル | 「実績」 |
| 状態 | active（Sprint 5 規約継承） |
| 押下時の遷移 | `/badges` へ |
| `aria-label` | 「実績、N 個取得 / M 個中」（動的、§Sprint 10 screens.md §2.3） |
| 副ラベル | なし（disabled-coming の「準備中」と区別する意味で空のままにする） |
| 押下時演出 | `scale(0.98)` 120ms（HomeNavTile active 規約継承） |
| フォーカスリング | 外側 2px `--accent`、`outline-offset: 2px`（既定） |

### 360px 以下での挙動

- 2×2 グリッドのまま、`gap: --space-2` に詰めて対応。3 列 → 2 列にしたことで Sprint 5 評価で問題視された「狭幅でラベルが詰まる」現象は解消。

### 使用箇所

- ホーム画面（Sprint 5 〜 Sprint 9 では 3 タイル、Sprint 10 から 2×2 グリッドの 4 タイル）。
- 後続スプリントで「設定」「ゲームモード」が active 化されたら disabled-coming を外す（Sprint 12 / 13）。

---

## MicroContentInline（Sprint 11 で追加、Training 中の差し込み）

### 目的

Training 画面のラウンド遷移時（R2→R3 以降）に、TargetPreview の位置を流用して 80px 高のミニコンテンツを 1.4 秒だけ表示する。トレーニング集中を阻害しない範囲で、雑学・名言を「視認できる場所に」差し込む（仕様書 §機能7「セッション中、ラウンド遷移時に 1〜2 秒程度ミニコンテンツが視認できる位置に表示される」直接対応）。

### 構造

- 全幅 100%（左右 `--space-4` 余白の中で）、高さ **80px**（TargetPreview と同じスロット）。
- 背景：カテゴリ別のソフト色（`--info-soft` / `--accent-soft`）+ 左 **4px** のカテゴリ色バンド（`--info` / `--accent`）。
- 角丸：`--radius-md`、ボーダー `1px` `--border-subtle`。
- 内部パディング：`--space-3 --space-4`、`gap: --space-3`。
- `display: flex; align-items: center;`

```
┌─────────────────────────────┐
│ ▎ 💡 雑学                    │  ← 上段：カテゴリピル（左 4px バンド付き）
│   人間の視覚は脳が          │  ← 下段：本文（最大 2 行で ellipsis）
│   作っている錯覚です。       │
└─────────────────────────────┘
```

#### 内部構成（横並び：左カテゴリピル / 中央本文 / 右余白）

1. **左**：カテゴリピル
   - アイコン（20px、`aria-hidden="true"`）：`icon-lightbulb`（knowledge / history）/ `icon-quote`（quote）
   - ラベル（`--text-caption`、600、カテゴリ色）：「雑学」「ガボール小話」「名言」
2. **中央**：本文（`--text-body`、`--fg-primary`、最大 2 行 + ellipsis、`line-height: 1.5`）
   - 名言の場合は本文末に「— アインシュタイン」を `--text-caption` `--fg-secondary` で添える
3. **右**：余白（dismiss ボタンは置かない、screens.md sprint-11 §3.7）

### バリアント

| バリアント | カテゴリ色 | 背景 | アイコン | ラベル |
|---|---|---|---|---|
| `knowledge` | `--info` | `--info-soft` | `icon-lightbulb` | 雑学 |
| `history` | `--info` | `--info-soft` | `icon-book-open` | ガボール小話 |
| `quote` | `--accent` | `--accent-soft` | `icon-quote` | 名言 |

> **`story` バリアントは Training 中には出さない**（screens.md sprint-11 §3.6）。

### 状態

- **appearing**：フェードイン（`opacity: 0 → 1`、`--motion-base` = 200ms）
- **visible**：1.0 秒ホールド
- **hiding**：フェードアウト（`opacity: 1 → 0`、`--motion-base` = 200ms）
- 合計：1.4 秒の自動消滅
- `prefers-reduced-motion: reduce` のとき：フェードを無効、即時出現 → 1.4 秒滞在 → 即時消滅。**滞在時間は変えない**（読み手の可達性維持）

### 振る舞いの規約

- セッション開始の R1 → R2 では出さない。R2 → R3 以降のラウンド遷移時のみ。
- 1 セッション内で**最大 2 回まで**（screens.md sprint-11 §3.2）。
- 残時間 < 30 秒では出さない（残時間警告 Toast と競合させない）。
- `prefers-reduced-motion: reduce` でも表示自体は出す（情報の可達性維持）。
- ガボール領域には絶対に重ならない（system.md §5.4 厳守）。表示位置は TargetPreview と同じスロット。

### アクセシビリティ

- `role="status"`、`aria-live="polite"`、`aria-atomic="true"`。
- aria-label：「雑学。人間の視覚は脳が作っている錯覚です。」のような自然文（カテゴリ名 + 本文、quote の場合は `+ source`）。
- アイコンは `aria-hidden="true"`、テキストラベルが代替。
- フォーカスは取らない（`tabindex` を付けない）。Training の Tab 順序を変えない。
- 1.4 秒の表示中にスクリーンリーダーが本文を読み上げる（`aria-live` のため割り込みなし）。

### 使用箇所

- Sprint 11 Training 画面のラウンド遷移時（TargetPreview のスロット流用）。
- 後続スプリントでは Sprint 12 のモード B / C のラウンド遷移にも適用される予定（Sprint 12 Designer 判断）。

---

## MiniContentCard（Sprint 11 で追加、Completed のインライン）

### 目的

Completed 画面の縦スタック内で、雑学 / 名言 / ストーリー 1 件を**持続表示**する。仕様書 §機能7 受け入れ基準「**結果画面では 1 件のコンテンツが必ず表示される**」直接対応。Sprint 8 StreakRow / Sprint 10 BadgeUnlockToast と同じ「インライン要素」レイヤーで、オーバーレイ演出（Sprint 4 / 8 / 9 / 10）とも空間的に競合しない。

> 命名理由：Sprint 4 / 8 / 9 / 10 で「Toast」と名付けた経緯（インライン持続カードに「祝福通知の意味的系譜」を残すため）と異なり、本コンポーネントは**祝福通知でなく情報補給**なので **Card** を採用する。

### 構造

- 全幅 100%（親 stack 内）、`min-height: 80px`、`max-height` なし（本文に応じて伸縮、最大 4 行で ellipsis、ダイナミックタイプ拡大時は ellipsis 解除）。
- 背景：カテゴリ別のソフト色（`--info-soft` / `--accent-soft`）+ 左 **4px** のカテゴリ色バンド。
- 角丸：`--radius-md`、ボーダー `1px` `--border-subtle`。
- 内部パディング：`--space-3 --space-4`、`gap: --space-2`。
- `display: flex; flex-direction: column;`

```
┌───────────────────────────────────────────┐
│ ▎ 💡 雑学            ［Ch 2 / 6］          │  ← 上段：カテゴリピル + （story のみ）進行ピル
│   第 2 章：図書館の本                       │  ← 章タイトル（story のみ）
│   人間の網膜には、明るさを感じる桿体と、     │  ← 本文
│   色を感じる錐体の 2 種類の視細胞があります。│
│                              — エジソン   │  ← 出典（quote のみ）
└───────────────────────────────────────────┘
```

#### バリアント別の構成

##### `knowledge` / `history`

- 上段：カテゴリピル「💡 雑学」（knowledge）または「📚 ガボール小話」（history）
- 下段：本文（`--text-body`、`--fg-primary`、最大 4 行）

##### `quote`

- 上段：カテゴリピル「" 名言」
- 中段：本文 italic（`font-style: italic`、`--text-body`、`--fg-primary`、最大 4 行）
- 下段：「— アインシュタイン」（`--text-caption`、`--fg-secondary`、右寄せ）

##### `story`

- 上段：カテゴリピル「📖 ストーリー」+ **進行ピル**「Ch 2 / 6」（高さ 20px、`--radius-pill`、`--bg-surface-2`、`--font-mono`、`--text-caption`、`--fg-secondary`、右寄せ）
- 中段：章タイトル（`--text-label`、600、`--fg-primary`）
- 下段：本文（`--text-body`、`--fg-primary`、最大 4 行）
- 最終章後の Completed のみ最下段：「（完）」（`--text-caption`、`--fg-secondary`、右寄せ）

### バリアント

| バリアント | 左バンド色 | 背景 | カテゴリピル文字色 | アイコン |
|---|---|---|---|---|
| `knowledge` | `--info`（青） | `--info-soft` | `--info` | `icon-lightbulb` |
| `history` | `--info` | `--info-soft` | `--info` | `icon-book-open` |
| `quote` | `--accent`（青緑） | `--accent-soft` | `--accent` | `icon-quote` |
| `story` | `--accent-strong` | `--accent-soft` | `--accent-strong` | `icon-book` |

> story と quote が同じ `--accent` 系列で被るが、`story` は右上に「Ch X / Y」進行ピルが必ず付くので視覚的に判別可能。新色追加より既存トークンを活用（system.md §10「同じ意味を持つ色を複数定義しない」）。

### 状態

- **default**（標準）：通常のフェードイン（縦スタック全体と同期）
- **story-final**：`storyChapter === 6` を表示したセッション。最下段に「（完）」表記
- **story-firstOrLast-fadein**：第 1 章 / 第 6 章のリードイン演出として、他のインライン要素より 240ms 遅らせてフェードイン
- `prefers-reduced-motion: reduce` のとき：フェード・遅延を全て無効化、即座にスタティック表示。滞在時間は変えない

### サイズバリアント

- 単一サイズのみ。本文の行数で高さが伸縮（`min-height: 80px`、最大 4 行 ellipsis）。

### dismiss / インタラクション

- **dismiss なし**：閉じるボタンを持たない（screens.md sprint-11 §5.5 理由参照：持続表示でスクロールによる読み飛ばし可能、規約整合）。
- **タップ不可**：Sprint 11 ではクリックしても何も起きない。Sprint 13 以降で「お気に入り保存」等の検討余地あり、本スプリントスコープ外。
- **本文テキストはユーザー選択可能**（`user-select: text`）。名言の引用に配慮。

### 振る舞いの規約

- Completed 画面マウント時に縦スタック全体と一緒にフェードイン（`prefers-reduced-motion` で無効化）。
- 1 セッションにつき**必ず 1 件**表示する（screens.md sprint-11 §5.4 のフォールバックでハードコード fallback まで保証）。
- 中断時も表示する（仕様書「必ず」要件は完走/中断を区別しない）。ただし中断時は story バリアントを出さない（達成感が伴わないため）。
- 縦スタック内の位置：BadgeUnlockToast の直下、アクション群の直上（screens.md sprint-11 §5.3 順序ルール）。

### アクセシビリティ

#### `aria-label`（バリアント別、自然文）

| バリアント | テンプレート |
|---|---|
| `knowledge` | 「雑学。{body}」 |
| `history` | 「ガボールの小話。{body}」 |
| `quote` | 「名言。{body}。{source}。」 |
| `story` | 「ストーリー、第 {chapter} 章 / 全 {totalChapters} 章。{title}。{body}。」 |

- ルート：`role="region"`、上記 `aria-label` を直接付与（または `aria-labelledby` でカテゴリピルを参照）。
- カテゴリピルのアイコンは `aria-hidden="true"`（テキストラベルが代替）。
- `tabindex` を付けない（Tab で MiniContentCard をスキップして「もう一度」に到達）。
- 色だけに頼らない：カテゴリピルのテキストラベル「雑学」「名言」「ストーリー」+ アイコン形状で意味を冗長化。

### 使用箇所

- Sprint 11 Completed 画面の縦スタック内（BadgeUnlockToast の直下、アクション群の直上）。
- 中断版 Completed でも表示（バリアント制限：story 以外）。

---

## ModeCard（Sprint 12 で追加、ModesScreen 専用）

### 目的

ModesScreen（`/modes`）に並ぶ 3 つのモード（A / B / C）の選択カード。各モードの「中身」「現在の難易度」「ベスト」「セッション時間」をひと目で示し、Primary Button「このモードで始める」を 1 タップで Training 開始へ繋げる。仕様書 §機能9 受け入れ基準「ホーム画面から 3 つのモードを選択できる」直接対応の主役。

### 構造

```
┌───────────────────────────────────────┐
│              [現在のモード（バッジ）]      │  ← 現在モード時のみ独立行（flex-end）にバッジを配置
│                                       │
│ A  ターゲット探し                        │  ← ヘッダー：ModeBadge(lg) + モード名
│ ──────                                 │  ← 区切り線（飾り）
│ ┌─────────────────────────────────┐  │
│ │  [プレビューイラスト 80px 高]      │  │  ← ModePreviewIllustration
│ └─────────────────────────────────┘  │
│ 画面の中から、同じガボール図形を         │  ← 説明（最大 2 行）
│ すべて見つけてタップしよう。             │
│ Lv 2 自動  ・  3 / 5 / 10 分            │  ← ModeStatusRow
│ ベスト 248                             │  ← ModeBestRow
│ ┌───────────────────────────────┐  │
│ │  このモードで始める               │  │  ← Primary Button (lg)
│ └───────────────────────────────┘  │
└───────────────────────────────────────┘
```

- 全幅 `width: min(420px, 100%)`、`min-height: 280px`、内部パディング `--space-4`、`gap: --space-3`（縦並び）。
- 背景：`--bg-surface`、`1px solid --border-subtle`、`--radius-lg`。
- カード全体は **押下対象ではない**。内部の Primary Button のみが押下対象。
- 区切り線：幅 32px、高さ 1px、`--border-subtle`、左寄せ（飾り）。

### バリアント

| バリアント | 用途 | 視覚的差分 |
|---|---|---|
| **default** | 現在モード以外 | 上記の通り |
| **current** | `mode === currentMode` のとき | ボーダーを `--accent` 2px に強調、ヘッダーの **上に独立行**（`.current-badge-row`、`flex` + `justify-content: flex-end`）として「現在のモード」バッジを配置（`--accent-soft` 背景、`--accent` テキスト、12px、`--radius-pill`、padding `4px 10px`）。Sprint 12 Major-2 修正：以前の `position: absolute` 案は 360px / 日本語フォントで mode-name と重なるため、独立行の `flex-end` 配置に変更。バッジ行と直下の card-header の間は `margin-bottom` のネガティブ値で `gap` と整合させる |

### モードラベルとモード名（ヘッダー）

- 左：**ModeBadge（lg バリアント）**（後述）。「A / B / C」を `--text-display` 40px、`--accent`、`--font-mono` で `--accent-soft` 円形 48×48px の中に配置。
- 右：モード名（`--text-title` 24px、`--fg-primary`、左寄せ）。
  - A：「ターゲット探し」
  - B：「神経衰弱」
  - C：「仲間はずれ」

### サイズ

単一サイズのみ。`min-height: 280px` で内容の伸縮はない（ベスト値が 5 桁等に増えても破綻しない）。

### 状態

- default のみ。アニメーションなし（カード自体は静的）。
- 内部 Primary Button の press は Sprint 1 既存規約（`scale(0.98)` 120ms）。

### アクセシビリティ

- ルート：`<article>` または `<section>` + `role="region"`、`aria-labelledby` でモード名を参照。
- 「現在のモード」バッジ：`role="status"`、`aria-label="現在選択中のモード"`、`--motion-base` でフェードイン（モード切替直後に表示変化）。
- ModePreviewIllustration は `aria-hidden="true"`。
- Primary Button：`aria-label="モード A、ターゲット探しで始める"` のように **モード名を含める**（Tab 順で読み上げられるとき、複数の "このモードで始める" を区別）。

### 振る舞いの規約

- Primary Button 押下時の処理：
  1. `state.modes.currentMode = mode` を更新、`storage.save()`。
  2. DistanceCard を経由して Training に遷移（Sprint 2 規約継承）。
  3. Training の内部レンダラはモードに応じて A / B / C を分岐（screens.md sprint-12 §3）。
- カード全体クリック（カード本体への押下）は**何も起きない**。内部 Primary Button のみが押下対象。

### 使用箇所

- ModesScreen（`/modes`）の 3 カード並び（A / B / C 縦に並ぶ）。
- 将来：「お気に入りモード」やモード並び替え機能が来たら、同コンポーネントを再利用予定。

---

## ModePreviewIllustration（Sprint 12 で追加、ModeCard 内）

### 目的

ModeCard 内で、各モードの遊び方を 1〜2 秒で理解させる超軽量な SVG イラスト。**派手にしない**（system.md §0「画面の視覚負荷を意図的に抑える」厳守）。装飾性ではなく**情報伝達**を目的とする。

### 構造

- 全幅 100%（親 ModeCard 内）、高さ 80px 固定。
- 背景：`--bg-surface-2`、`--radius-md`、内部パディング `--space-3`。
- 内部に 1 つの SVG（`viewBox="0 0 240 56"` 程度の横長アスペクト）。

### バリアント

| variant | 内容 | SVG 構成（概要） |
|---|---|---|
| **mode-A** | 4×3 のグリッドに 12 個の円形ガボール風パッチ。1 つだけ周囲に `--success` リング（2px、半径+4px）で「見つけた」を示唆 | `<g>` × 12、各 `<circle>` + `<radialGradient>` で縞風（簡略） |
| **mode-B** | 4×2 のカード（`--bg-surface` の角丸長方形 8 個）。中央 2 枚だけ表に向いて、同じガボール風パッチが見える。両側を `--accent-soft` リングで「ペア成立」を示唆 | `<rect>` × 8、表向き 2 枚に `<circle>` + 縞風グラデ |
| **mode-C** | 横一列に 5 個の円形パッチ。1 個だけ向きが他と違う（45° → 90° の縞）。`--warning` の 1px 細枠で「これだけ違う」を示唆 | `<g>` × 5、4 個は同じ縞、1 個だけ縞の角度を変える |

### 振る舞い・状態

- **完全に静的**。アニメーションなし。`prefers-reduced-motion` 影響なし。
- Sprint 12 では各バリアントの SVG を**インラインで埋め込む**（外部画像を参照しない、オフライン動作のため）。

### アクセシビリティ

- `aria-hidden="true"`。意味は ModeCard 内の説明文・ステータス行・モード名で伝える。
- フォーカス対象でない。

### 使用箇所

- ModeCard 内、ヘッダー直下の 80px 高スロット。
- 将来：オンボーディング（Sprint 6 拡張）でモードを紹介する場合に再利用候補。

---

## ModeBadge（Sprint 12 で追加、各所で再利用）

### 目的

現在のモード（A / B / C）を**一目で識別**させる小さなバッジ。SessionHeader / DifficultyMiniRow / HomeMicroStat / ModeCard ヘッダー / ModeTabBar など、複数の場所で繰り返し使う。

### 構造

```
[A]
```

- 円形（または小さな pill）：`--accent-soft` 背景、`--accent` テキスト、`--font-mono`、tabular-nums。
- テキストは A / B / C のいずれか 1 文字。

### サイズバリアント

| バリアント | サイズ | フォント | 用途 |
|---|---|---|---|
| **xs** | 20×20px 円形 | `--text-caption` 12px、600 | DifficultyMiniRow 左端 |
| **sm** | 24×24px 円形 | `--text-label` 14px、600 | SessionHeader（Training 中）、Records ModeTabBar |
| **md** | 32×32px 円形 | `--text-heading` 18px、700 | HomeMicroStat の補助、ModesScreen サブ要素 |
| **lg** | 48×48px 円形 | `--text-display` 40px、700 | ModeCard ヘッダー（主役表示） |

### バリアント（カラー）

通常はすべて `--accent-soft` / `--accent` で塗る。**モード A / B / C で色を変えない**：色覚に頼らず、テキストラベル「A / B / C」自体が識別子。色を変えると「色 → モード」の暗黙ルールが必要になり、認知負荷が上がる + アクセシビリティ低下。

例外：
- **muted バリアント**（`muted` プロパティ）：非アクティブ表示用。`--bg-surface-2` 背景、`--fg-secondary` テキスト。Records ModeTabBar の非選択タブ等で使用。

### 状態

- default のみ。アニメーションなし。
- focus-visible：このコンポーネントは押下対象でないため、フォーカスリングは出さない（押下対象として使う場合のみ Generator が対応）。

### アクセシビリティ

- 装飾的に見えるが、`aria-hidden="false"` で**読み上げる**：`aria-label="モード A"`（明示的に「モード」を含める）。
- 周辺要素（モード名、説明文）の中に置かれている場合は `aria-hidden="true"` にしてもよい（重複読み上げを避ける、Generator 判断）。

### 使用箇所

- SessionHeader（Sprint 12 で追加、sm）
- DifficultyMiniRow 左端（Sprint 12 で追加、xs）
- HomeMicroStat（best-score）の補助（Sprint 12 で追加、md、表示は Generator 判断、必須ではない）
- ModeCard ヘッダー（Sprint 12 で追加、lg）
- ModeTabBar の各タブ（Sprint 12 で追加、sm）

---

## ModeTabBar（Sprint 12 で追加、RecordsScreen 専用）

### 目的

RecordsScreen（`/records`）の上端で、モード A / B / C のベスト記録を切り替えるタブ。仕様書 §機能9 受け入れ基準「各モードで難易度と記録が独立して保存される」直接対応の閲覧 UI。

### 構造

```
┌──────┬──────┬──────┐
│ [A]  │ [B]  │ [C]  │
│ターゲ│ 神経 │仲間は│
│ット探│ 衰弱 │ ずれ │
│  し  │      │      │
└──────┴──────┴──────┘
```

- 全幅 100%、高さ 60px。
- `display: grid; grid-template-columns: repeat(3, 1fr);`。
- 背景：`--bg-surface`、上部 `1px solid --border-subtle`、下部 `1px solid --border-subtle`。
- 各タブ間に 1px の縦線（`--border-subtle`）。

### 各タブの構造

```
┌──────┐
│ [A]  │  ← ModeBadge(sm) または muted（非選択時）
│ターゲ│  ← サブラベル（モード名、--text-caption 11px、--fg-secondary）
│ット探│
│  し  │
└──────┘
```

- 内部パディング：`--space-2 --space-3`、`gap: 4px`、縦並び中央寄せ。
- 上：ModeBadge（sm、active 時はデフォルト色、非 active 時は `muted` バリアント）。
- 下：サブラベル（モード名）。最大 2 行で ellipsis。

### バリアント（タブの状態）

| バリアント | 視覚 | aria |
|---|---|---|
| **active** | 全体背景 `--accent-soft`、下部ボーダー `--accent` 2px、ModeBadge は通常色（accent-soft / accent）、サブラベルは `--accent`、文字 weight 600 | `aria-selected="true"`、`tabindex="0"` |
| **inactive** | 全体背景 `--bg-surface`、下部ボーダー `--border-subtle` 1px、ModeBadge は `muted`（surface-2 / fg-secondary）、サブラベルは `--fg-secondary`、文字 weight 400 | `aria-selected="false"`、`tabindex="-1"` |

色だけに頼らない：active 状態は色 + ボーダー強調 + ARIA で冗長化。

### 振る舞い

- タブ押下：表示中のモードを切替（ModeTabBar 自身は state を持たず、親が `onModeChange(mode)` で切替を受け取る）。
- URL クエリ更新：`/records?mode=A` ↔ `/records?mode=B` ↔ `/records?mode=C`（リロード可能、ブラウザ戻るで前タブに戻る）。
- 矢印キー（← →）でタブ間移動可能（WAI-ARIA tabs パターン、`aria-orientation="horizontal"` がデフォルト）。
- 切替時、親領域に `--motion-base`（200ms）のフェード（`prefers-reduced-motion: reduce` で無効）。

### 状態

- default（active / inactive）。
- focus-visible：選択タブ内で外側 2px `--accent` リング、`outline-offset: 2px`。
- pressed：`scale(0.98)` 120ms（Sprint 5 HomeNavTile 規約継承）。

### アクセシビリティ

- ルート：`role="tablist"`、`aria-label="ゲームモード"`、`aria-orientation="horizontal"`。
- 各タブ：`role="tab"`、`aria-selected`、`aria-controls` で内容領域を参照。
- 各タブの `aria-label`：「モード A、ターゲット探し」（モード名を含める）。
- Tab 順序：active タブのみ Tab 順に入る（`tabindex="0"`）、他は `tabindex="-1"`。矢印キーでタブ間移動。
- **切替時のフォーカス挙動**：WAI-ARIA Authoring Practices 標準パターンに従い、**active 化したタブ自身にフォーカスを残す**（`tab.focus()`）。タブパネル内容に自動でフォーカスを移さない。理由は screens.md（Sprint 12）§7.2 を参照（矢印キーでの連続切替が自然になり、SR は `role="tabpanel"` + `aria-labelledby` の関連付けで新パネルラベルを読み上げるため、フォーカス移動なしでもアクセシビリティを担保できる）。

### 使用箇所

- RecordsScreen（`/records`）の BackHeader 直下。
- 将来：BadgesScreen（Sprint 10）にもモード別バッジが導入された場合に再利用候補。

---

## ModeStatusRow（Sprint 12 で追加、ModeCard 内 / 補助）

### 目的

ModeCard 内で、そのモードの「現在の難易度」と「セッション時間設定」を 1 行で見せる補助行。

### 構造

```
Lv 2 自動  ・  3 / 5 / 10 分
```

- 全幅 100%、高さ 24px、`--text-label` 14px、`--fg-primary`、左寄せ。
- 構成（横並び、`gap: --space-2`）：
  1. 難易度状態（`Lv N 自動` または `Lv N 固定`、`--fg-primary`）
  2. 中黒「・」区切り（`--fg-secondary`）
  3. セッション時間設定（モード A：「3 / 5 / 10 分」、モード B / C：「3 分」）

### 状態

- default のみ。アニメーションなし。

### アクセシビリティ

- `role="group"`、`aria-label="難易度レベル 2、自動調整中、セッション時間 3 分から 10 分"`。
- 装飾的な「・」は `aria-hidden="true"`。

### 使用箇所

- ModeCard 内、説明文の直下（ModesScreen）。

---

## ModeBestRow（Sprint 12 で追加、ModeCard 内 / 補助）

### 目的

ModeCard 内で、そのモードの「全難易度通算ベストスコア」を 1 行で見せる補助行。

### 構造

```
ベスト 248
```

または値が null のとき：

```
ベスト ──
```

- 全幅 100%、高さ 20px、`--text-caption` 12px、`--fg-secondary`、左寄せ。
- 値部分（`248`）は `--font-mono` tabular-nums、`--fg-primary`。

### 値の規約

- 値：`bestScores[mode]` の各難易度の `score.value` のうち最大（null 除外）。
- null（全難易度すべて未挑戦）：「──」（em ダッシュ、`--fg-secondary`、`--font-mono`）。**Sprint 9 RecordsScreen の規約継承**（罪悪感を煽らないトーン）。

### 状態

- default のみ。**押下不可**（モード別ベスト記録の詳細は RecordsScreen のモードタブで見る）。

### アクセシビリティ

- `role="group"`、`aria-label="このモードのベストスコア 248"` または「このモードのベスト記録 未記録」。
- 装飾的な em ダッシュは aria-label でカバー。

### 使用箇所

- ModeCard 内、ModeStatusRow の下（ModesScreen）。

---

## SessionHeader（Sprint 1 既存、Sprint 12 で ModeBadge 追加規約）

> 既存定義は本ドキュメント上方の SessionHeader セクションを参照。Sprint 12 では Training 画面に **ModeBadge（sm）を追加**する規約を追記。

### Sprint 12 で追加されるモード表示

```
[×] R1  02:48  残り 6  [B]  [Lv2 自動]   ← header（モード B 例）
```

- 中断 IconButton（左）から数えて **DifficultyBadge の左隣** に ModeBadge（sm）を 1 つ加える。
- ModeBadge は 24×24px 円形、内容は `state.modes.currentMode` の値（"A" / "B" / "C"）。
- `--accent-soft` 背景、`--accent` テキスト、`--font-mono`。

### 狭幅優先度ルール（Sprint 12 で更新）

components.md §SessionHeader §「狭幅優先度ルール」（Sprint 2 評価で確立）に**ModeBadge を最高優先**として追加：

| 優先度（高 → 低） | 要素 |
|---|---|
| 1（必須） | 中断 IconButton |
| 2（必須） | タイマー Chip（残時間表示） |
| 3（必須） | 残ターゲット数 Chip（モード A の「残り 6」、モード B の「残り 8 ペア」、モード C の「残り 5 ラウンド」） |
| 4（必須） | **ModeBadge**（Sprint 12 で追加。複数モード時代の最重要識別要素） |
| 5（必須） | DifficultyBadge |
| 6（省略可） | ラウンド Chip（< 380px で省略可、Sprint 2 既定） |

> Generator 申し送り：360px 幅で全要素が破綻しないよう、ラウンド Chip を最初に省略する。ModeBadge と DifficultyBadge は最後まで残す。

### Sprint 1 / 2 との後方整合性

- Sprint 1 のセッション（`mode === undefined`）の場合は ModeBadge を出さない、または "A" 固定で表示する（Generator 判断、推奨は **`mode || "A"` で常に出す**：migrate v2→v3 後は全 sessions に mode が補完されるため、未定義は新規セッション開始前のみ）。

---

## DifficultyMiniRow（Sprint 5 既存、Sprint 12 で ModeBadge 追加規約）

> 既存定義は本ドキュメント上方の DifficultyMiniRow セクションを参照。Sprint 12 では左端に **ModeBadge（xs）** を追加し、`difficulties[currentMode]` を表示する規約に拡張。

### Sprint 12 で追加されるモード表示

```
[Sprint 5]
●●○○○  Lv 2  自動調整中  [変更 ▾]

[Sprint 12]
[A]  ●●○○○  Lv 2  自動調整中  [変更 ▾]
```

- 左端に ModeBadge（xs バリアント、20×20px 円形）。
- 残りは Sprint 5 のまま。
- ModeBadge 押下：何もしない（押下対象でない）。モード切替は HomeNavTile から `/modes` へ集約（screens.md sprint-12 §5.2）。

### Sprint 12 で読むデータ

- 値の参照先：`state.difficulties[state.modes.currentMode]`。Sprint 5 / 9 の `state.difficulty`（単一）から変更。
- v2 以前のデータが残っていても `mergeWithDefaults` + migrate v2→v3 で `difficulties.A` に値が入っているので、後方互換に問題なし。

### aria-label の更新

- Sprint 12 で：「現在の難易度：モード A、レベル 2、自動調整中」（モード情報を含める）。
- Sprint 5 既定の「現在の難易度：レベル 2、自動調整中」を**置き換える**（複数モード時代の文脈で）。

### 「変更」展開時の DifficultySelector

- 変更先：`state.difficulties[state.modes.currentMode]` のみ。他モードは触らない。
- DifficultySelector 自体（Sprint 2）は変更不要。値の取得・書き込み先だけが Sprint 12 で変わる。

---

## HomeMicroStat（Sprint 5 既存、Sprint 9 で active 化、Sprint 12 で Mode-aware 化）

> 既存定義は本ドキュメント上方の HomeMicroStat セクションを参照。Sprint 12 では `best-score` バリアントを **`currentMode` のベストにスコープ** する。

### Sprint 12 で `best-score` バリアントが Mode-aware 化

| 項目 | Sprint 9（全難易度通算） | Sprint 12（モード × 難易度通算） |
|---|---|---|
| 値の算出 | `Object.values(state.bestScores).map(b => b.score.value).filter(v => v).reduce(Math.max)` | `Object.values(state.bestScores[state.modes.currentMode]).map(b => b.score.value).filter(v => v).reduce(Math.max)` |
| `aria-label` | 「ベストスコア 248、ベスト記録一覧へ」 | **「ベストスコア モード A：248、ベスト記録一覧へ」**（モード名を含める） |
| 押下時の遷移 | `/records` | **`/records?mode={currentMode}`**（現在モードのタブを開いた状態で遷移） |

### `total-sessions` バリアントは Sprint 12 で変更しない

- 全モード合計の累計セッション数を表示（screens.md sprint-12 §8.2 規約）。
- Sprint 7 既定のままでよい。

### モードバッジの表示（任意）

- Generator 判断で、`best-score` バリアントの右上に ModeBadge（xs バリアント、20×20px）を重ねて表示してよい：「これは『モード A の』ベスト」と明示する。
- Sprint 12 では**強制ではない**：`aria-label` 内のモード明示で SR 対応は十分。視覚的にバッジを足すかは a11y / 視認性のバランスを Generator が判断。Evaluator が「複数モード時代に視覚的識別が弱い」と指摘した場合に追加。

---

## StatTile（Sprint 4 / 9 既存、Sprint 12 でモード別単位文言切替）

> 既存定義は本ドキュメント上方の StatTile セクションを参照。Sprint 12 では Completed 画面の StatTile グリッド内で、**モード別に単位文言を切替**する。

### Sprint 12 で増えるモード別単位文言

| タイル | モード A | モード B | モード C |
|---|---|---|---|
| 発見数（`stats.found`） | 「N 個」 | **「N ペア」** | **「N ラウンド」** |
| 最長コンボ（`stats.maxCombo`） | 「N 連続」 | 「N 連続」 | 「N 連続」 |
| 全クリア（`stats.fullCleared`） | 「達成」/「──」 | 同左（`maxRoundsForFullClear=3` 基準） | 同左（`maxRoundsForFullClear=5` 基準） |
| 所要時間 / 正答率 / 不正解 | 全モード共通 | 共通 | 共通 |

- アイコンは変えない（Sprint 4 / 9 規約継承）。
- Sprint 9 の 6 タイル / 3 行 × 2 列レイアウトもそのまま。

### Generator 申し送り

- 単位文言は `mode === "A" ? "個" : mode === "B" ? "ペア" : "ラウンド"` のような単純な分岐で実装。
- `aria-label` も同様にモード別に文言を切替（例：「ペア成立 8 ペア」「ラウンドクリア 5 ラウンド」）。

---

## HomeNavTile（Sprint 5 / 7 / 10 既存、Sprint 12 で「ゲームモード」 active 化）

> 既存定義は本ドキュメント上方の HomeNavTile セクションを参照。Sprint 12 では Sprint 5 から disabled-coming だった「ゲームモード」タイルを **active 化** する。

### Sprint 12 で active 化される「ゲームモード」タイル

components.md §「disabled-coming 共通規約」§「解放されたとき」の手順そのまま：

| 項目 | Sprint 5 / 10（disabled-coming） | Sprint 12（active） |
|---|---|---|
| `aria-disabled` | `"true"` | **削除** |
| `aria-describedby` | `nav-modes-desc` | **削除** |
| `aria-label` | 「ゲームモード（準備中）」 | **「ゲームモード、3 種類のモードを選ぶ」** |
| サブラベル「準備中」 | 表示 | **削除** |
| `onClick` | `event.preventDefault()` | **`/modes` へ遷移** |
| 視覚 | `opacity: 0.5`、`cursor: not-allowed` | 通常表示 |

### Sprint 10 の 2×2 グリッドとの整合

- Sprint 10 で 2×2 グリッド化済み。Sprint 12 では構造を変えず、左上「モード」を active 化するだけ。
- 結果：2×2 の 4 タイルのうち active が **モード / 進捗 / 実績**（3 つ）、disabled-coming が **設定**（Sprint 13 で解放予定）。

---



## SettingsListItem（Sprint 13 で追加）

### 目的

設定画面の 1 行を表す汎用コンポーネント。ラベル + 任意のサブテキスト + 右側の Control（Toggle / SegmentedControl / Chevron / Value text）で構成される。リスト全体は `--bg-surface` のカードに角丸でまとめる（複数 SettingsListItem を入れる）。

### 構造

```
┌─────────────────────────────────────────┐
│  ラベル                          [Control] │
│  サブテキスト（任意）                       │
└─────────────────────────────────────────┘
```

- 高さ：最小 56px（タップターゲット）、サブテキストありで可変（最大 88px 程度）。
- 左右パディング：`--space-4`、上下パディング：`--space-3`。
- 内部 `display: flex; align-items: center; gap: var(--space-3);`。
- 左側ブロック：`flex: 1; min-width: 0;`。
  - ラベル：`--text-body`、`--fg-primary`、最大 1 行 ellipsis。
  - サブテキスト：`--text-caption`、`--fg-secondary`、最大 1 行 ellipsis。
- 右側ブロック：Control を配置（min-width 確保）。
- 親の `<ul>` 内で `<li>` 単位、各 li の下端に `1px solid --border-subtle`（最後の li は線なし）。

### バリアント

| バリアント | 右の Control | 左にアイコン | 用途 |
|---|---|---|---|
| **toggle** | Toggle（§Toggle） | なし | 効果音 / 触覚 / 通知（disabled-coming） |
| **segmented** | SegmentedControl（§SegmentedControl） | なし | カラーテーマ / セッション時間 |
| **navigation** | `icon-chevron-right`（20px、`--fg-secondary`） | なし | 使い方を見直す / 医療免責 / プライバシーポリシー |
| **value** | テキスト値（`--text-label`、`--fg-secondary`） | なし | バージョン |
| **danger** | `icon-chevron-right` | `icon-trash`（20px、`--danger`） | データリセット |

> **`segmented` バリアントのレイアウト例外**：Control が幅広いため、ラベルが**上**、SegmentedControl が**下** の縦並び（`flex-direction: column; align-items: stretch`）に切替える。同じバリアント内で DifficultySelector のような横スクロール可能な選択 UI を置くのも可。

### 状態

- **default**：通常表示。
- **pressed**（navigation / danger のみ）：背景 `--bg-surface-2` を 120ms。
- **focus-visible**：外側 2px `--accent` リング、`outline-offset: -2px`（カードの内側に描く、はみ出さない）。
- **disabled-coming**（toggle のみ、§disabled-coming 共通規約厳守）：`opacity: 0.5`、`cursor: not-allowed`、ラベル右に「準備中」サブピル（`--text-caption`、`--fg-disabled`、`--bg-surface-2` 背景の小 pill）+ visually hidden の `aria-describedby`。

### アクセシビリティ

- ルート：
  - **toggle / segmented / value**：`<li>` の中の `<div role="group" aria-labelledby="lbl-X">`（押下対象は中の Control のみ）。
  - **navigation / danger**：`<li>` の中の `<button type="button" aria-label="…">`（li 自体が押下対象）。`aria-label` は項目名 + 動作を含めた自然文（例：「使い方を見直す」「すべての記録をリセットして、初期状態に戻す」）。
- ラベルとサブテキストは Control に `aria-labelledby` で関連付け。
- 色だけに頼らない：danger バリアントはラベル文字 `--danger` + 左に `icon-trash` + フッター警告文「この操作は取り消せません。」の 3 重で意味を伝える。

### 使用箇所

- SettingsScreen の各 Section 内（複数）。
- 後続スプリント（Sprint 14：通知の時刻設定 UI 等）でも再利用可能。Sprint 14 で「time-picker」バリアントを追加余地。

---

## Toggle（Sprint 13 で追加）

### 目的

ON / OFF を 1 タップで切替えるスイッチ UI。設定画面の boolean 値専用。

### 構造

```
[off]            [on]
┌──────┐        ┌──────┐
│ ●    │        │    ● │   ← 内部円が左右に動く
└──────┘        └──────┘
```

- 横長 pill：幅 52px、高さ 32px、`--radius-pill`。
- 内部円：直径 28px、左右に `(52 - 28 - 2*2) = 20px` のスライド距離（左右パディング 2px ずつ）。
- 内部円のスライド：`--motion-fast`（120ms cubic-bezier(0.2, 0, 0, 1)）。
- 背景色：on = `--accent`、off = `--bg-surface-2`。
- 内部円色：on = `--bg-app`（コントラスト確保）、off = `--fg-secondary`。
- ボーダー：off 時のみ `1px solid --border-subtle`（背景と同色化を防ぐ）。on 時は `--accent` ボーダー（兼背景の縁取り）。

### サイズ

- **md**（標準）：上記、52×32px。Sprint 13 で全 Toggle で使用。
- 将来：sm（44×26px）の拡張余地あり（Sprint 13 では使わない）。

### 状態

- **default (off / on)**：上記。
- **pressed**：内部円 `scale(1.05)` を 120ms（on 時は `translateX(20px) scale(1.05)`）。
- **focus-visible**：外側 2px `--accent` リング、`outline-offset: 2px`。
- **disabled-coming**（components.md §共通規約厳守）：
  - `aria-disabled="true"`、`tabindex="0"`、押下時 `event.preventDefault()`。
  - `opacity: 0.5`、`cursor: not-allowed`。
  - off で固定（背景 `--bg-surface-2`、内部円左、`scale` 演出も発動しない）。
- **`prefers-reduced-motion: reduce`** 時：内部円のスライド・スケール演出を 0ms（即時切替）。

### アクセシビリティ

- ルート：`<button type="button" role="switch" aria-checked="true|false">`。
- ラベルは外側の SettingsListItem が持つ ID を `aria-labelledby` で参照。
- Space / Enter で切替。
- 状態変化は `aria-checked` の変化で SR が読み上げる（`aria-live` は不要）。
- disabled-coming 時は `aria-describedby` で「Sprint N で実装予定」相当の説明を visually hidden で持たせる。

### 使用箇所

- SettingsListItem (toggle バリアント)：効果音 / 触覚 / 通知（disabled-coming、Sprint 14 で active 化）。

---

## SegmentedControl（Sprint 13 で追加）

### 目的

3〜5 個の排他的選択肢を横並び pill グループで提示する。ラジオボタンの代替で、設定画面に向く密度。

### 構造

```
┌──────┬──────┬──────┐
│ 3分  │▼5分▲ │ 10分 │   ← 中央が選択中
└──────┴──────┴──────┘
```

- 全体：`--bg-surface-2` 背景、`--radius-md`、内部パディング `2px`、`gap: 2px`。
- 各セグメント：高さ 36px、左右パディング `--space-3`、`--radius-md - 2px`、`--text-label`、500 weight。
- 選択中：背景 `--accent-soft`、文字 `--accent`、内側に `inset 0 0 0 1px --accent` の縁取り（コントラスト確保）。
- 非選択：背景透明、文字 `--fg-secondary`。
- 横幅：親の `100%`、`flex: 1` で各セグメント等幅、`min-width: 0`（360px 幅でも 3 セグメントが収まる）。

### サイズ

- **md**（標準）：上記。Sprint 13 で全 SegmentedControl で使用。

### 状態

- **default（選択 / 非選択）**：上記。
- **pressed**：押下中のセグメントを `scale(0.97)` で 120ms。
- **focus-visible**：選択中 / 押下中のセグメントに外側 2px `--accent` リング、`outline-offset: 2px`。
- **`prefers-reduced-motion: reduce`** 時：選択切替時の背景色トランジション・スケール演出を 0ms（瞬時切替）。

### アクセシビリティ

- ルート：`<div role="radiogroup" aria-labelledby="…">`（外側 SettingsListItem のラベル ID を参照）。
- 各セグメント：`<button type="button" role="radio" aria-checked="true|false">`。
- 矢印キー（← / →）で隣接セグメントに移動（移動時に自動選択 + フォーカス）。WAI-ARIA radiogroup パターン準拠。
- Tab で radiogroup 全体を 1 ストップ扱い（選択中のラジオボタンにフォーカス）。
- 色だけに頼らない：選択中のみ `inset` 縁取り + `--accent-soft` 背景 + 文字色変化の 3 つで識別（色覚多様性対応）。

### 360px 対応

- 3 セグメントの場合：`(360 - 32 - 4 - 8) / 3 = ~105px / セグメント`。各セグメント左右 `--space-3`（12px）パディングで「3 分 / 5 分 / 10 分」「システム / ライト / ダーク」が横並びで収まる。
- 4 セグメント以上の場合：将来必要なら `flex-wrap` または横スクロール対応（Sprint 13 では出番なし）。

### 使用箇所

- SettingsListItem (segmented バリアント)：セッション時間（3 / 5 / 10 分）/ カラーテーマ（システム / ライト / ダーク）。
- 後続スプリント（Sprint 14 など）でも再利用可能。

---

## ConfirmModal（Sprint 1 既存、Sprint 13 で `danger` バリアント明確化）

> 既存定義は本ドキュメント上方の ConfirmModal セクションを参照。Sprint 13 ではデータリセット確認のために、既存規約を**明確化**する。

### Sprint 13 で明確化される `danger` 用法

| 用途 | タイトル色 | アイコン | 左ボタン | 右ボタン |
|---|---|---|---|---|
| セッション中断（既存 Sprint 1） | `--fg-primary` | なし | `secondary`「続ける」 | `danger`「中断する」 |
| **データリセット（Sprint 13 新規）** | `--danger` | `icon-alert-triangle`（`--danger`、22px） | `secondary`「キャンセル」 | `danger`「リセットする」 |

- タイトル色の差別化（`--fg-primary` vs `--danger`）はデータリセットの**より重い破壊性**を視覚的に強調する。
- 既存規約「中断確認では右が danger、左が secondary」「開いた瞬間に最初のフォーカスをキャンセル（左）に置く」を完全に踏襲。

### Sprint 13 で「リセット内容のリスト」を追加表示

DataResetConfirmModal は ConfirmModal の構造に**箇条書き** (`<ul>`) を本文として加える。本文構造：

```
タイトル（--danger、--text-heading、左に icon-alert-triangle）
    ↓
本文「以下のデータがすべて削除されます：」（--text-body、--fg-primary）
    ↓
<ul>
  <li>セッション履歴（24 セッション）</li>
  <li>連続記録（現在 12 日）</li>
  ...（動的、§Sprint 13 §5.4 リセット範囲の列挙）
</ul>
    ↓
強調文「この操作は取り消せません。」（--text-label 600、--danger）
    ↓
アクション（キャンセル / リセットする）
```

- リストの各項目は state から実数を読んで動的に生成。
- `aria-describedby` でリスト全体（または直前の本文）を関連付け。

### `aria-label` の追加規約

- 「リセットする」ボタン：`aria-label="すべての記録をリセットして、初期状態に戻す"`（短いラベルだけだと SR で意図が伝わりづらいため、自然文を補完）。
- 「キャンセル」ボタンは `aria-label` 不要（ラベル文だけで意図が伝わる）。

### 使用箇所

- セッション中断確認（Sprint 1 既存）。
- **データリセット確認（Sprint 13 新規）**：SettingsScreen の Section F「すべての記録をリセット」押下から開く。

---

## Toast（Sprint 1 既存、Sprint 13 で DataResetCompleteToast を追加）

> 既存定義は本ドキュメント上方の Toast セクションを参照。Sprint 13 では `info` バリアントを**そのまま**流用してデータリセット完了を通知する。

### Sprint 13 で追加される使用箇所：DataResetCompleteToast

- バリアント：**info**（`--accent` の左 3px バンド + アイコン + テキスト）。
- アイコン：`icon-check`（Sprint 1 既出、`--info`、18px）。
- 文言：「すべての記録をリセットしました。」
- 表示場所：リセット完了直後の Home 画面（リセット → Home 遷移後の上端）。
- 表示時間：5 秒（既存 Toast 規約を超えたい場合は本スプリントで明示。Sprint 1 の Toast §タイミング規定を踏襲して 3〜5 秒の範囲内）。
- aria：`role="status"`、`aria-live="polite"`（`role="alert"` ではない、ユーザーが意図して操作した結果なのでフォーカス奪取は不要）。
- `prefers-reduced-motion: reduce` 時：フェードイン演出を 0ms（即時表示）。

---

## HomeNavTile（Sprint 5 / 7 / 10 / 12 既存、Sprint 13 で「設定」 active 化）

> 既存定義は本ドキュメント上方の HomeNavTile セクションを参照。Sprint 13 では Sprint 5 から disabled-coming だった「設定」タイルを **active 化** する。

### Sprint 13 で active 化される「設定」タイル

components.md §「disabled-coming 共通規約」§「解放されたとき」の手順そのまま：

| 項目 | Sprint 5 / 10 / 12（disabled-coming） | Sprint 13（active） |
|---|---|---|
| `aria-disabled` | `"true"` | **削除** |
| `aria-describedby` | `nav-settings-desc`（「Sprint 13 で実装予定です」） | **削除** |
| `aria-label` | 「設定（準備中）」 | **「設定」** |
| サブラベル「準備中」 | 表示 | **削除** |
| `onClick` | `event.preventDefault()` | **`/settings` へ遷移** |
| 視覚 | `opacity: 0.5`、`cursor: not-allowed` | 通常表示 |
| アイコン | `icon-settings`（24px、`--fg-secondary`） | **同じ**（変更なし） |

### Sprint 12 までの 2×2 グリッドとの整合

- Sprint 10 で 2×2 グリッド化、Sprint 12 で「ゲームモード」を active 化。Sprint 13 では「設定」を active 化するだけ。
- 結果：2×2 の **全 4 タイル**（モード / 進捗 / 実績 / 設定）が **すべて active** になり、disabled-coming は本コンポーネントから消滅する。

### 「設定」タイルの押下時演出

- Sprint 5 規約継承：押下時 `scale(0.98)` 120ms、focus-visible 外側 2px `--accent`。
- 遷移先：`/settings`（SettingsScreen）。

---

## BackHeader（Sprint 7 既存、Sprint 13 で SettingsScreen / Sheets で再利用）

> 既存定義は本ドキュメント上方の BackHeader セクションを参照。Sprint 13 では新規規約はなく、Sprint 7 §使用箇所「Sprint 13 設定画面」を**正式に踏襲**する。

### Sprint 13 で追加される使用箇所

- SettingsScreen（タイトル「設定」）
- DisclaimerSheet（タイトル「医療免責」）
- PolicySheet（タイトル「プライバシーポリシー」）

戻る IconButton の `aria-label` は遷移先に応じて動的に切替：

| 画面 | `aria-label` |
|---|---|
| SettingsScreen | 「ホームに戻る」（既存規約） |
| DisclaimerSheet | 「設定に戻る」 |
| PolicySheet | 「設定に戻る」 |

> ラベルが「ホームに戻る」固定だと、Sheets から戻るときの遷移先（Settings に戻る）が SR で正しく伝わらない。Sprint 13 で BackHeader の `aria-label` を**遷移先別に切替えるパラメータ**として明示的にコンポーネントが受け取る設計にする（Generator 判断、Sprint 7 既存 API に文字列 prop を追加）。

---

## DisclaimerCard（Sprint 6 既存、Sprint 13 で再利用）

> 既存定義は本ドキュメント上方の DisclaimerCard セクションを参照。Sprint 13 では新規規約はなく、Sprint 6 §使用箇所「Sprint 13 設定画面の『医療免責の再表示』モーダル / 画面で再利用」を**正式に踏襲**する。

### Sprint 13 で追加される使用箇所

- DisclaimerSheet（医療免責の再表示画面）：DisclaimerCard を**そのまま**シート内に配置 + 補足本文 + 「閉じる」ボタンを下部に追加。

`warning` バリアントは Sprint 13 でも使わない（DataResetConfirmModal は ConfirmModal の `danger` バリアントで実装するため、DisclaimerCard `warning` バリアントは引き続き予約のまま、後続スプリントで必要時に Designer 判断）。

---

## SettingsListItem（Sprint 13 既存、Sprint 14 で `time-picker` バリアント新設）

> 既存定義は本ドキュメント上方の SettingsListItem セクションを参照。Sprint 14 では `time-picker` バリアントを新設し、Toggle 行 + 時刻表示行の 2 段構造を 1 つの `<li>` 内で扱う。

### Sprint 14 で追加される `time-picker` バリアント

| バリアント | 右の Control | 左にアイコン | 用途 |
|---|---|---|---|
| **time-picker**（Sprint 14 新規） | Toggle（`role="switch"`）+ 時刻表示行（`<button>`、押下で `<input type="time">` のネイティブピッカーを開く）の 2 段構造 | なし | 朝のリマインダー / 夜のリマインダーの時刻設定 |

#### 構造

1 つの `<li>` の中に **Toggle 行**（既存 `toggle` バリアントと同じ DOM）+ **time-picker 行**（新規 `<button>`）を縦に積む：

```
┌─────────────────────────────────────────┐
│  朝のリマインダー                  [●]    │  ← Toggle 行（既存構造）
│  8:00                              ▸     │  ← time-picker 行（Sprint 14 新規）
└─────────────────────────────────────────┘
```

- Toggle 行と time-picker 行の間には**区切り線を引かない**（同じアイテムの subitem であることを示すため）。
- time-picker 行：
  - 高さ 44px、左右パディング `--space-4`、上下パディング `--space-2`。
  - 左：時刻表示（`--text-body`、`--font-mono`、tabular-nums、24 時間表記、Toggle ON 時 `--fg-primary` / OFF 時 `--fg-disabled`）。
  - 右：`icon-chevron-right`（20px、`--fg-secondary`）。
  - 行全体が `<button type="button">` で押下対象。
- 時刻表示は `H:mm` フォーマット（先頭 0 を補わない、例 `8:00` / `21:00`）。localStorage には `HH:mm`（例 `"08:00"`）で保存し、表示時に変換。

#### 時刻入力 UI

- ネイティブ `<input type="time">` をラップして利用する（独自にダイヤル / ホイール式の時刻ピッカーを作らない）。理由：
  1. ブラウザ・OS ネイティブの体験が最も使い慣れている（特にモバイルでは OS が画一の time picker を提供）。
  2. アクセシビリティ（SR / キーボード操作 / 24 時間制 / am-pm 切替）が OS / ブラウザに任せられる。
  3. ロケール対応を OS 任せにできる。
- 実装：`<input type="time" value="08:00">` を `visually hidden` で隠し、time-picker 行ボタン押下で `.click()` または `.showPicker()` を呼ぶ（Generator 判断、モバイルでは `<input>` を普通に表示してもよい）。
- `change` イベントで state 更新 → `storage.save()` → スケジュール再登録。

#### 状態

- **default**：Toggle 行と time-picker 行の両方が active。
- **toggle-off**：Toggle 行 OFF のとき、time-picker 行は `aria-disabled="true"` + 時刻表示が `--fg-disabled` 色。**時刻自体は変更可能**だが視覚的に「主従関係」を示す（OFF だから通知されないが、時刻だけは残しておきたいユーザーへの配慮）。
- **pressed**（time-picker 行）：背景 `--bg-surface-2` を 120ms。
- **focus-visible**：Toggle と time-picker は**それぞれ独立してフォーカス可能**（Tab で順に移動）。それぞれに外側 2px `--accent` リング、`outline-offset: 2px`。

#### アクセシビリティ

- ルート `<li>` 内に：
  - **Toggle ボタン**：`<button type="button" role="switch" aria-checked="…" aria-labelledby="lbl-{name}">`
  - **time-picker ボタン**：`<button type="button" aria-label="{ラベル}の時刻：{値}、変更するには押してください">` （`aria-label` は自然文を Generator が組み立てる）
- 時刻変更時：visually hidden の `aria-live="polite"` 領域で「{ラベル}を {時刻} に設定しました」を読み上げ。
- 色だけに頼らない：Toggle OFF 時の time-picker 行は `aria-disabled="true"` + 色 `--fg-disabled` + Toggle 自体の `aria-checked="false"` の 3 重で意味を伝える。

#### 使用箇所

- SettingsScreen Section A（Sprint 14 active 化）：朝のリマインダー / 夜のリマインダー。
- ストリーク途切れ警告は時刻固定（22:00）のため、time-picker バリアントではなく既存 `toggle` バリアントを使う。

---

## NotificationPermissionPromptModal（Sprint 14 で追加）

### 目的

ユーザーが初めて通知 Toggle を ON にしようとしたとき、ブラウザのネイティブ許可ダイアログを出す前に「通知を使う理由」を伝える事前説明モーダル。Web Push 業界標準の "double opt-in" パターンを採用し、CVR と permission 取得率を高める。

### 構造

```
┌───────────────────────────────────────┐
│ 🔔  通知を許可しますか？               │  ← タイトル（--text-heading、左に icon-bell）
│                                       │
│  毎日の同じ時間に「トレーニングしよう」│  ← 本文（--text-body、--fg-primary）
│  という通知をお届けします。           │
│                                       │
│  ・お知らせは設定した時刻のみ          │  ← 安心箇条書き（--text-body）
│  ・いつでも設定からオフにできます      │
│  ・GaborQuest 以外のことには使いません │
│                                       │
│  ┌─────────────┐  ┌─────────────┐     │
│  │   キャンセル  │  │  通知を許可   │     │  ← Button 横並び
│  └─────────────┘  └─────────────┘     │
└───────────────────────────────────────┘
```

- ConfirmModal（components.md §ConfirmModal）の構造を継承。
- カード幅：`min(360px, 90vw)`。
- スクリム：`--bg-overlay`。
- 角丸：`--radius-lg`。
- パディング：`--space-5`。
- タイトル左に `icon-bell`（Sprint 14 新規予約、`--accent`、20px）。**強い赤色は使わない**（system.md §0 厳守）。
- 中央の箇条書きで**ユーザー利益と安心感**を 3 点に絞る。

### アクションボタン

- **左：「キャンセル」**（Button `secondary`、focus 初期位置）。
- **右：「通知を許可」**（Button `primary`、`--accent`）。
- **「通知を許可」を押下した瞬間に `Notification.requestPermission()` を呼ぶ**：
  - `granted` → モーダル閉じる、Toggle ON 確定、time-picker active 化、スケジュール開始。
  - `denied` → モーダル閉じる、Toggle OFF にロールバック、`NotificationDeniedBanner` を Section A 上端に表示。
  - `default`（OS ダイアログを閉じた）→ モーダル閉じる、Toggle OFF のまま、何も追加 UI を出さない。
- Esc / 戻る / モーダル外タップ → キャンセル相当（閉じるだけ）。

### 表示条件

- `Notification.permission === "default"` かつ、ユーザーが**初めて Section A の Toggle を ON 操作**したとき。
- 1 度 `granted` を取得したら、その後は Toggle ON でモーダルを出さない（即座に ON）。
- `denied` 状態で Toggle ON 試行したときは**モーダルを出さず**、`NotificationDeniedBanner` を再表示して案内（`requestPermission` を再呼出ししても denied のまま、ユーザーは OS 設定を変えるしかない）。

### 状態

- **default**：「キャンセル」「通知を許可」両方押下可能。
- **awaiting-os-dialog**：「通知を許可」を押下した直後、OS の許可ダイアログを呼び出している間。モーダル内部はそのまま、ボタンを再押下できないよう disabled に。
- **`prefers-reduced-motion: reduce`** 時：opening / closing アニメーション 0ms（即時表示・消失）。

### アクセシビリティ

- ルート：`role="dialog"`、`aria-modal="true"`、`aria-labelledby="perm-prompt-title"`、`aria-describedby="perm-prompt-body"`。
- フォーカストラップ。
- 開いた瞬間にキャンセル（左）にフォーカスを置く（破壊的選択ではないが、ConfirmModal §「フォーカス初期位置」規約踏襲：ユーザーが意図せず確定しないため）。
- アイコンは `aria-hidden="true"`。
- 色だけに頼らない：タイトル + アイコン + 箇条書き本文の 3 重で意図を伝える。

### 使用箇所

- SettingsScreen Section A（Sprint 14）：`Notification.permission === "default"` かつユーザーが Toggle を初めて ON しようとしたとき。

---

## HomeHeroCTA（Sprint 5 既存、Sprint 14 で `from-reminder` 装飾レイヤー追加）

> 既存定義は本ドキュメント上方の HomeHeroCTA セクションを参照。Sprint 14 では URL クエリ `?from=reminder` で起動した場合に**装飾レイヤーを上乗せ**する規約を追加。バリアントを置き換えるのではなく、既存 `fresh` / `untrained-today` / `completed-today` の上に重ねる。

### Sprint 14 で追加される `from-reminder` 装飾レイヤー

| バリアント | 想定状況 | 視覚差分 |
|---|---|---|
| **from-reminder（Sprint 14 新規、装飾レイヤー）** | URL クエリ `?from=reminder` で起動 | 既存 fresh / untrained-today / completed-today のいずれかの**上に**：(a) TodayStatusChip の下に「リマインダーから来ました」チップ、(b) HomeHeroCTA の周囲にパルス演出（1 回 800ms 以内）、(c) CTA Button の上に MicroNote「設定したリマインダーで開きました。今日のトレーニングを始めましょう。」をオーバーレイ |

> `from-reminder` は**バリアント置換ではなく装飾レイヤー**：fresh / untrained-today / completed-today のいずれかと**併用**する形（リマインダーから開いて完了済みの日でも「もう一度やる」CTA Secondary が見える）。

### 「リマインダーから来ました」チップ

- 構造：`--accent-soft` 背景、`--accent` 文字、`--text-caption`、左に `icon-bell`（16px、`--accent`）。
- 高さ 28px、左右パディング `--space-3`、`--radius-pill`。
- 配置：HomeHeroCTA の TodayStatusChip の直下、`--space-2` 上下マージン。
- aria：`role="status"`、`aria-live="polite"`、`aria-atomic="true"`。起動時に「リマインダーから来ました。今日のトレーニングを始めましょう。」を 1 度読み上げる。

### MicroNote

- `--text-caption`、`--fg-secondary`、文言「設定したリマインダーで開きました。今日のトレーニングを始めましょう。」
- 配置：HomeHeroCTA タイトル / サブタイトルの下、CTA Button の上。
- aria：装飾的（`role` なし、SR は通常のテキストとして読む）。

### パルス演出

- HomeHeroCTA の周囲に `--accent` のリング、`--radius-lg + 4px`、2px ボーダー。
- アニメーション：`opacity: 0 → 0.6 → 0`、`scale: 1.0 → 1.04 → 1.0` を 1 回（合計 800ms）。
- system.md §5.5 演出の上限を**完全準拠**：
  - 演出時間：800ms（上限 1.5 秒以内）。
  - 同時に動く要素：パルスリング 1 個 + チップフェードイン 1 個 = 2 個（上限 7 個以内）。
  - 移動量：translate 0px、scale 1.04 倍のみ（上限 ±32px 以内）。
  - ガボール領域に被せない（Home にガボール領域なし）。
- `prefers-reduced-motion: reduce` のとき：演出を 0ms（リングを出さない、静的にチップと MicroNote のみ表示）。

### 表示条件

- URL クエリ `?from=reminder` が含まれる → Home が `from-reminder` 装飾を有効化。
- 一度表示したら、**同一起動セッション内で再表示しない**（ユーザーが他画面に遷移して戻ってきても再表示しない）。
- ユーザーが CTA を押す or BackHeader / 別タイルへ遷移すると、`?from=reminder` パラメータをルーティングで除去（または無視）して通常の Home に戻る。

### アクセシビリティ

- 「リマインダーから来ました」チップは `role="status"` + `aria-live="polite"` + `aria-atomic="true"` で、起動時に SR が自動的に読み上げる。
- パルス演出はフォーカス対象でなく、装飾的（SR から不可視、`aria-hidden="true"`）。
- MicroNote は通常のテキストとして SR に読まれる。

### 使用箇所

- Home（`/?from=reminder` で開かれた状態）。Sprint 14 で実装。

---

## Banner（Sprint 3 既存、Sprint 14 で 2 つの新使用箇所）

> 既存定義は本ドキュメント上方の Banner セクションを参照。Sprint 14 では既存 `warning` / `info` バリアントを**そのまま**流用して 2 つの新しい使用箇所を加える。

### Sprint 14 で追加される使用箇所

#### NotificationDeniedBanner（warning）

- バリアント：**warning**（`--warning-soft` 背景、左バー `--warning`、`icon-alert-triangle`）。
- 表示位置：SettingsScreen Section A の SectionHeader の上。
- 表示条件：`Notification.permission === "denied"` のとき。
- 文言：「通知が許可されていません」+ 「通知をオンにするには、お使いのブラウザのサイト設定で「通知」を許可してください。」
- 副リンク：「OS 別の手順を見る」 → PermissionHelpSheet（DisclaimerSheet と同パターンの軽量シート）を開く。
- 閉じるボタン：右上の `icon-close`。同一起動セッション内では再表示しないが、**ユーザーが Toggle ON 試行したときは例外として再表示**（Sprint 14 §10.4 申し送り）。
- aria：`role="status"`、`aria-live="polite"`（既存規約踏襲）。

#### NotificationUnsupportedBanner（info）

- バリアント：**info**（`--info-soft` 背景、左バー `--info`、`icon-info`）。
- 表示位置：SettingsScreen Section A の SectionHeader の上。
- 表示条件：`window.Notification` が undefined のとき。
- 文言：「お使いのブラウザは通知に対応していません」+ 「ホーム画面に追加すると使えることがあります（PWA）。」
- 閉じるボタン：**出さない**（永続的な制約のため、閉じても再表示される）。
- aria：`role="status"`、`aria-live="polite"`。

### Sprint 14 §10.4 例外規約：denied 状態で Toggle ON 試行時の Banner 再表示

既存規約「ユーザーが閉じた後は再表示しない（同一起動セッション内）」に**例外を追加**：

- `Notification.permission === "denied"` のとき、ユーザーが Section A の Toggle ON を試行した瞬間、NotificationDeniedBanner を**再表示**（既に閉じられていても再度出す）。
- 根拠：ユーザーが能動的に Toggle を押した = 再案内が必要、という意図。
- 他の Banner 利用箇所（StorageErrorBanner 等）には影響しない、本例外は Sprint 14 NotificationDeniedBanner 限定。

---

## AdTimerStatusCard（Sprint 15 で追加）

### 目的

SettingsScreen Section G「開発者向け表示」（`?dev=1` でオプトイン表示）で使う、広告タイマーの累積状態を可視化する読み取り専用カード。Sprint 15 では「累積秒・残り時間・次回広告フラグ状態・最終リセット時刻」を一目で見せ、Sprint 16 で実広告 SDK 組み込み後も同 Section で継続使用される。**一般ユーザー向けではなく、開発者・テスト・Evaluator 用の検証 UI**。

### 構造

```
┌─────────────────────────────────────────┐
│ 累積使用     7:32 / 15:00                │  ← --text-label + --font-mono（タビュラー）
│ ▓▓▓▓▓▓▓░░░░░░░  50%                     │  ← ProgressBar（既存、md サイズ、--accent）
│                                         │
│ 次回広告フラグ      ○ オフ                │  ← Pill（フラグ状態）
│ 最終リセット        まだなし              │  ← Value text
└─────────────────────────────────────────┘
```

- カード：`--bg-surface`、`--radius-md`、`--space-4` パディング。
- 上段：ラベル「累積使用」（`--text-label`、`--fg-secondary`） + 値（`M:SS / 15:00` 形式、`--font-mono`、`--text-label`、`--fg-primary`）。
- ProgressBar：既存 components.md §ProgressBar の `md` サイズを流用、`--accent` バー、`accumulatedSec / 900 * 100` を `aria-valuenow` で渡す。
- 中段：ラベル「次回広告フラグ」 + フラグ状態 Pill（後述バリアント）。
- 下段：ラベル「最終リセット」 + 値（`M月D日 H:mm` 形式、`null` のときは「まだなし」）。
- ラベル：`--text-label`、`--fg-secondary`、左揃え。
- 値：`--text-label`、`--fg-primary`、右揃え。
- 中段・下段の各行：`display: flex; justify-content: space-between; padding-top: var(--space-2);`。

### バリアント

| バリアント | 状態 | フラグ Pill 表示 |
|---|---|---|
| **default**（フラグオフ） | `state.adTimer.showAdOnNextLaunch === false` | `○ オフ`、`--fg-secondary` 文字 + `--bg-surface-2` 背景 + `--radius-pill` + `--space-2` パディング |
| **flag-on**（フラグオン） | `state.adTimer.showAdOnNextLaunch === true` | `● オン`、`--accent` 文字 + `--accent-soft` 背景 + `--radius-pill` + `--space-2` パディング |

> **`--danger` を使わない**：強調しすぎを避け、system.md §0「目に優しい・低彩度」基本思想に準拠。フラグオンは「次回起動時に処理が走る」という中立的な状態であり、エラーや警告ではない。

### サイズ

- 全幅（親の 100%）：SettingsListItem 内に置かれる、または Section G の card として直接置かれる。
- 高さ：可変（最小 120px、ProgressBar あり時の典型値 140px 程度）。

### 状態

- default のみ。押下対象でない（読み取り専用）。
- `prefers-reduced-motion: reduce` のとき、ProgressBar の値変化アニメーションは 0ms（即時反映）。

### アクセシビリティ

- ルート `<div>`（`role` なし、SR は通常のテキスト群として読む）。
- ProgressBar：`role="progressbar"` + `aria-valuenow` + `aria-valuemin="0"` + `aria-valuemax="900"` + `aria-label="広告タイマーの累積秒数"`（既存 ProgressBar 規約踏襲）。
- フラグ Pill：`<span>`（`role` なし）。SR に「次回広告フラグ オフ」または「次回広告フラグ オン」と読まれる（Pill 内のテキストとして）。
- **色だけに頼らない**：`○` / `●` の図形 + 文字「オフ」/「オン」 + 色 の 3 重で意味を伝える（system.md §6 / §0 厳守）。
- 値の `--font-mono`（tabular-nums）：桁ズレを防ぐ視覚調整、SR には等幅フォントの位置情報は伝わらない（純粋な視覚調整）。

### 使用箇所

- SettingsScreen Section G「開発者向け表示」（Sprint 15 新規、`?dev=1` でオプトイン表示）。
- Sprint 16 で本実装後：同 Section G で「実広告 SDK のロード状態 / 直近の表示時刻」等が追加される可能性あり。AdTimerStatusCard 自体は変更なしで継続使用される。

---

## SettingsListItem（Sprint 13 / 14 既存、Sprint 15 で `navigation` バリアントの「アクション実行」用途を明確化）

> 既存定義は本ドキュメント上方の SettingsListItem セクションを参照。Sprint 15 では新バリアントを増やさず、既存 `navigation` バリアントの**用途を拡張**する：「画面遷移」だけでなく「ConfirmModal 経由のアクション実行」も含む。

### Sprint 15 で追加される使用箇所

| 用途 | バリアント | 押下時の挙動 |
|---|---|---|
| **テスト用：今すぐフラグを立てる**（Sprint 15 Section G） | `navigation` | ConfirmModal（`info` バリアント）を表示 → 「実行する」で `state.adTimer.showAdOnNextLaunch = true` + Toast |
| **テスト用：累積をリセット**（Sprint 15 Section G） | `navigation` | ConfirmModal（`info` バリアント）を表示 → 「実行する」で `state.adTimer = { 0, false, null }` + Toast |
| **開発者モード OFF**（Sprint 15 Section G） | `navigation` | ConfirmModal なし、即座に `localStorage.gaborquest:devMode` 削除 + Section G を非表示 + Toast |

> 視覚的には Sprint 13 §3.6（使い方を見直す / 医療免責 / プライバシーポリシー）と同じ：右端に `icon-chevron-right`、ラベル左揃え、押下で何かが起きる。「画面遷移」と「アクション実行」を視覚的に区別しないことで、ユーザー（この場合は開発者）の認知負荷を上げない。

### Sprint 13 既存 SettingsListItem との差分

- バリアント追加なし。
- DOM 構造変化なし。
- aria-label の組み立て規則：「テスト用：次回広告フラグを今すぐ立てる」「テスト用：広告タイマーの累積をリセット」「開発者モードをオフにし、Section G を非表示にする」のような自然文を Generator が組み立てる（Sprint 13 §9.1 アクセシビリティ規約踏襲）。

### 使用箇所（Sprint 13 / 14 / 15 統合）

- SettingsScreen の各 Section 内（Sprint 13 / 14 / 15）。
- Sprint 15 で **Section G「開発者向け表示」** 内のアクション項目で navigation バリアントを流用（押下で ConfirmModal を開く / 直接アクション実行）。
- Sprint 14 の `time-picker` バリアント（朝・夜のリマインダー）は Sprint 15 で変更なし。

---

## ConfirmModal（Sprint 1 / 13 既存、Sprint 15 で `info` バリアント明確化）

> 既存定義は本ドキュメント上方の ConfirmModal セクションを参照。Sprint 13 §9.4 で `danger` バリアント（データリセット）が確立。Sprint 15 で **`info` バリアント**を明確化する（Sprint 13 までは `danger` / 既定の対比のみだったが、Sprint 15 で「破壊的でないテスト操作の確認」という第 3 の用途が登場）。

### Sprint 15 で明確化されるバリアント表

| 用途 | タイトル色 | アイコン | 左ボタン | 右ボタン | 既出 |
|---|---|---|---|---|---|
| セッション中断 | `--fg-primary` | なし | `secondary`「続ける」 | `danger`「中断する」 | Sprint 1 |
| データリセット | `--danger` | `icon-alert-triangle`（`--danger`、20px） | `secondary`「キャンセル」 | `danger`「リセットする」 | Sprint 13 |
| **開発者向けテスト操作（Sprint 15 新規）** | `--fg-primary` | `icon-info`（`--info`、20px） | `secondary`「キャンセル」 | `primary`「実行する」 | Sprint 15 |

### Sprint 15 のアクションボタン

- **左：「キャンセル」**（Button `secondary`、focus 初期位置、ConfirmModal 規約「破壊的でないテスト操作でも、誤押下を避けるため左フォーカス」）。
- **右：「実行する」**（Button `primary`、`--accent`）。
- Esc / 戻る / モーダル外タップ → キャンセル相当（閉じるだけ）。

### Sprint 15 の `aria-label` 規則

- 「実行する」ボタン：`aria-label="次回広告フラグを今すぐ立てる"` / `aria-label="広告タイマーの累積をリセット"`（自然文を Generator が組み立てる）。

### 使用箇所（Sprint 1 / 13 / 15 統合）

- セッション中断確認（Sprint 1）。
- データリセット確認（Sprint 13）。
- **開発者向けテスト操作の確認**（Sprint 15、`info` バリアント）：「テスト用：今すぐフラグを立てる」「テスト用：累積をリセット」。

---

## Toast（Sprint 1 / 13 既存、Sprint 15 で 3 つの新使用箇所）

> 既存定義は本ドキュメント上方の Toast セクションを参照。Sprint 13 §9.8 で DataResetCompleteToast（`info` バリアント、5 秒）が確立。Sprint 15 で 3 つの新インスタンスを追加：

### Sprint 15 で追加される使用箇所

| インスタンス名 | バリアント | 滞在時間 | 文言 | アイコン |
|---|---|---|---|---|
| **AdTimerSetTestToast** | info | 5 秒 | 「次回起動時に広告 placeholder が表示されます。」 | `icon-info`（`--info`） |
| **AdTimerResetTestToast** | info | 5 秒 | 「広告タイマーをリセットしました。」 | `icon-info`（`--info`） |
| **DevModeOffToast** | info | 3 秒 | 「開発者モードをオフにしました。」 | `icon-info`（`--info`） |

### Sprint 15 規約

- いずれも既存 Toast `info` バリアントを**そのまま流用**（新バリアント追加なし）。
- aria：`role="status"`、`aria-live="polite"`（既存規約）。
- `prefers-reduced-motion: reduce` のとき、フェードを 0ms にフォールバック（既存規約）。

### 使用箇所（Sprint 1 / 2 / 13 / 15 統合）

- ラウンドクリア通知（Sprint 1）。
- 残時間警告（Sprint 1）。
- DifficultyChangeToast（Sprint 2）。
- DataResetCompleteToast（Sprint 13）。
- **AdTimerSetTestToast / AdTimerResetTestToast / DevModeOffToast**（Sprint 15、開発者向け）。

---

## MicroAdNoticeRow（Sprint 16 で追加）

### 目的

AdPlaceholderScreen の topNotice region で、状態の事前案内 / 進行案内 / 失敗案内を 1〜2 行で表示する小さなテキストブロック。仕様書 §機能14「広告表示前に『次は広告です』が1〜2秒表示される」「ユーザーがいつまでも待たされることはない」直接対応の文言コンテナ。

### 構造

```
タイトル行（--text-heading、--fg-primary）
サブ行（--text-caption、--fg-secondary、任意）
```

- 中央寄せ。横幅 `min(540px, calc(100% - 32px))`。
- タイトルとサブの間隔：`--space-1`（4px）。
- パディング：上下 `--space-3`、左右 `--space-4`。
- タイトル行は AdPlaceholderScreen の `<h1 id="ad-placeholder-title">` を兼ねるか、または `<h2>` として別出しか、Generator 判断（pre-roll / load-failed / load-timeout 状態では `<h1>` を兼ねる方が SR で状態遷移が伝わりやすい）。

### バリアント

| バリアント | タイトル色 | アイコン | 用途 |
|---|---|---|---|
| **default** | `--fg-primary` | なし | pre-roll / loading / loading-slow / completed |
| **alert** | `--fg-primary` | `icon-alert-triangle`（左、20px、`--warning`） | load-failed / load-timeout |

> `alert` バリアントでも本文色は `--fg-primary`（読みやすさを優先）。`--warning` はアイコンのみに使う（system.md §6 「色だけに頼らない」準拠：アイコン形状 + 文字 + 色 の 3 重）。

### 状態

- default のみ。アニメーションなし（マウント / アンマウントは AdPlaceholderScreen の状態切替に伴うクロスフェード `--motion-base`）。
- prefers-reduced-motion: reduce 時：クロスフェードを 0ms（即時切替）。

### アクセシビリティ

- ルート `<div>`（`role` なし）。タイトル行は `<h1 id="ad-placeholder-title">` または `<h2>`（Generator 判断）。
- `aria-live="polite"` 領域（visually hidden）でステータス変更を 1 度読み上げ。
- 色だけに頼らない：`alert` バリアントはアイコン + 文字（「広告を表示できませんでした」「読み込みがタイムアウトしました」）+ 色 の 3 重で意味を伝える（system.md §6 / §0 厳守）。

### 使用箇所

- AdPlaceholderScreen の topNotice region（pre-roll / loading / loading-slow / load-failed / load-timeout）。

---

## AdProgressTrack（Sprint 16 で追加）

### 目的

広告再生中の 30 秒経過バー + カウントダウン文字。ユーザーに「あと N 秒で広告が終わる」を可視化する。仕様書 §機能13「広告再生中は閉じるボタンが規定秒数後に表示される」の前提として、ユーザーが広告の残り時間を把握できるよう情報を冗長化する。

### 構造

```
┌─────────────────────────────────────────┐
│ ▓▓▓▓▓░░░░░░░░░░░░░░░░░░░  0:08 / 0:30  │
└─────────────────────────────────────────┘
```

- バー：`min(540px, calc(100% - 32px))` 横幅、高さ 6px、`--bg-surface-2` 背景、`--accent` 塗り、`--radius-pill`。
- 経過秒の右側に文字「`MM:SS / 0:30`」（`--font-mono`、`--text-label`、`--fg-secondary`）。
- バーと文字の間隔：`--space-3`（12px）。
- 全体：`display: flex; align-items: center; gap: var(--space-3);`。

### サイズ

- 高さ全体：32px（バー 6px + 文字行高 16px + 余白）。
- バー：6px（既存 ProgressBar 規約と整合）。

### 状態

- default のみ。
- バーの伸縮：`transition: width 1s linear`（毎秒の onProgress イベントで `width` を更新、CSS トランジションで連続的な見た目を作る）。
- prefers-reduced-motion: reduce 時：`transition: none`、毎秒値を直接代入（段階的にジャンプ）。視覚的にはチラつくが、目への負荷を最小化する選択（system.md §6 規約）。

### アクセシビリティ

- ルート `<div role="progressbar">` + `aria-valuemin="0"` + `aria-valuemax={totalDurationSec}` + `aria-valuenow={elapsedSec}` + `aria-label="広告の経過時間"`。
- カウントダウン文字は装飾的 (`<span aria-hidden="true">`)：value は `aria-valuenow` で SR に伝わるため重複しない。
- 数値の `--font-mono`（tabular-nums）：桁ズレ防止の視覚調整、SR には影響しない。

### 使用箇所

- AdPlaceholderScreen の playing 状態。

---

## AdSkipButton（Sprint 16 で追加）

### 目的

広告再生中に「スキップ」を許可するボタン。`skipUnlockSec`（5 秒）まで disabled、それ以降 enabled。仕様書 §機能13「広告再生中は閉じるボタンが規定秒数後（広告ネットワーク仕様に従う）に表示される」直接対応。

### 構造

- 既存 Button (lg, secondary) を拡張：
  - 0〜5 秒：「スキップ（あと N 秒）」、`disabled` 属性、視覚は `--fg-disabled` + 不透明度 0.6（既存 Button §状態 規約）。
  - 5 秒以降：「スキップ」、enabled、視覚は通常の secondary。
- 横幅：`min(360px, calc(100% - 32px))`。
- フォーカスリング：enabled 時は `outline 2px var(--accent)` + offset 2px（既存 Button 規約）。

### 状態

- **disabled**：0〜5 秒、押下不可。`aria-disabled="true"`。文言：「スキップ（あと N 秒）」（毎秒更新）。
- **enabled**：5 秒以降、押下可能。文言：「スキップ」。
- enabled への遷移時：`opacity: 0 → 1` を 200ms（system.md §5.5 厳守、演出時間 200ms ≪ 1500ms 上限、要素数 1 個 ≪ 7 個上限、移動量 0px ≪ ±32px 上限）。
- prefers-reduced-motion: reduce 時：opacity 遷移を 0ms（瞬時表示）。

### アクセシビリティ

- disabled 中：`aria-label="スキップ（あと N 秒）"`、`aria-disabled="true"`。`aria-live="off"` でカウントダウンを毎秒読み上げない。
- enabled 後：`aria-label="広告をスキップして閉じる"`。
- enabled 化時：visually hidden の `aria-live="polite"` 領域で 1 度「スキップできます」を読み上げ。
- enabled 化時にプログラム的フォーカス（タブ操作で AdProgressTrack の次の要素として到達できるように）。
- Esc キー：enabled 中のみ受け付け（disabled 中は無効）。

### 押下時の挙動

- AdProvider.cancel() を呼ばず、即時 AdPlaceholderScreen の `phase = 'completed'` に遷移（広告は「視聴済み」として扱う、業界標準）。
- 短いバイブ（既存 `selection` バイブ、Sprint 13 規約継承）。
- 仕様書 §機能13「広告再生完了またはスキップ後にフラグがオフになり」と整合：スキップでも consumeAdFlag を呼ぶ。

### 使用箇所

- AdPlaceholderScreen の playing 状態。

---

## AdLoadingSpinner（Sprint 16 で追加）

### 目的

adSlot 中央に表示される控えめなスピナー。loading-slow 状態（5 秒経過後）でのみ表示。仕様書 §機能14「広告ロードに5秒以上かかる場合はスピナー等のローディング表示が出る」直接対応。

### 構造

- 形状：円形のリング（24px 直径、stroke 2px `--accent`、片側だけ描画）。SVG または CSS `border-radius: 50%; border: 2px solid; border-top-color: var(--accent); border-right-color: transparent;` で実装。
- アニメーション：1 周 1.2 秒の rotate（`@keyframes spin`）。
- スピナー直下に文字「読み込み中…」（`--text-caption`、`--fg-secondary`）を配置：`--space-3` 上下マージン。

### サイズ

- 24px 直径（既存規約より大きいスピナーは目障りなため最小サイズ）。
- 全体：32px〜48px の領域。

### 状態

- default のみ。
- prefers-reduced-motion: reduce 時：**rotate アニメを停止**、文字「読み込み中…」のみ表示。スピナーは静的な円弧として残る。

### system.md §5.4 規約との関係

> system.md §5.4「数秒以上のローディングスピナーを領域中央に出す（ガボール描画自体は数ms で完了するので原則不要）」は **ガボール領域内**の話。
> AdPlaceholderScreen の adSlot は広告表示専用領域（ガボール領域ではない）のため、本規約の対象外。
> 仕様書 §機能14 で 5 秒スレッショルドのスピナー表示が許容されているため、本コンポーネントは 5 秒以降のみ表示する。

### アクセシビリティ

- ルート `<div role="status">` + `aria-live="polite"` + `aria-label="広告を読み込み中"`。
- スピナー本体は `aria-hidden="true"`（文字で意味を伝える）。
- 色だけに頼らない：スピナー形状 + 文字「読み込み中…」 + 色 の 3 重で意味を伝える。

### 使用箇所

- AdPlaceholderScreen の loading-slow 状態。

---

## AdResultStatusRow（Sprint 16 で追加）

### 目的

SettingsScreen Section G で「直近の広告結果」を 1 行で表示する読み取り専用行。AdTimerStatusCard と同じく開発者・テスト用 UI（`?dev=1` でオプトイン表示）。仕様書 §機能14 受け入れ基準「広告ロード失敗時にユーザーがいつまでも待たされることはない」の動作確認用。

### 構造

```
┌─────────────────────────────────────────┐
│  ✓ 視聴完了      4月26日 13:47           │
└─────────────────────────────────────────┘
```

- カード：`--bg-surface`、`--radius-md`、`--space-4` パディング（SettingsListItem 内に full-bleed で配置）。
- 左：状態アイコン（20px）+ ラベル（`--text-label`、`--fg-primary`）。
- 右：時刻（`M月D日 H:mm` 形式、`--text-label`、`--fg-secondary`、`--font-mono` tabular-nums）。
- 全体：`display: flex; justify-content: space-between; align-items: center;`。

### バリアント

| バリアント | 状態 | アイコン | ラベル | 色 |
|---|---|---|---|---|
| **completed** | `result === 'completed'` | `icon-check`（`--success`） | 「視聴完了」 | ラベル `--fg-primary` / アイコン `--success` |
| **failed** | `result === 'failed'` | `icon-alert-triangle`（`--warning`） | 「ロード失敗」 | ラベル `--fg-primary` / アイコン `--warning` |
| **timeout** | `result === 'timeout'` | `icon-clock`（`--warning`） | 「タイムアウト」 | ラベル `--fg-primary` / アイコン `--warning` |
| **none** | `result === null`（まだ広告が表示されていない） | `icon-circle`（中空丸、`--fg-secondary`） | 「まだなし」 | ラベル `--fg-secondary` / 時刻「—」 |

> **`--danger` を使わない**：失敗・タイムアウトともに「ユーザー操作で改善可能（次回起動時に再試行される）」のため警告レベル `--warning` で十分。Sprint 14 NotificationDeniedBanner / Sprint 15 AdTimerStatusCard の規約継承。

### 状態

- default のみ。
- prefers-reduced-motion: reduce 時：マウント / アンマウントのフェードを 0ms。

### アクセシビリティ

- ルート `<div>`（`role` なし）。SR に「直近の広告結果 視聴完了 4 月 26 日 13:47」のように読まれる。
- アイコン：`aria-hidden="true"`。
- 色だけに頼らない：アイコン形状（チェック / 警告三角 / 時計 / 中空丸）+ ラベル文字 + 色 の 3 重で意味を伝える（system.md §6 / §0 厳守）。

### 使用箇所

- SettingsScreen Section G「開発者向け表示」（Sprint 16 新規）。

---

## ConfirmModal（Sprint 1 / 13 / 15 既存、Sprint 16 で 3 つの新使用箇所）

> 既存定義は本ドキュメント上方の ConfirmModal セクションを参照。Sprint 15 で確立した `info` バリアントをそのまま流用、新規バリアント追加なし。

### Sprint 16 で追加される使用箇所

| 用途 | バリアント | 左ボタン | 右ボタン | アイコン |
|---|---|---|---|---|
| **テスト用：次回ロードを失敗にする**（Section G） | `info` | `secondary`「キャンセル」 | `primary`「実行する」 | `icon-info`（`--info`、20px） |
| **テスト用：次回ロードをタイムアウトにする**（Section G） | `info` | 同上 | 同上 | 同上 |
| **テスト用：次回ロードを低速にする**（Section G） | `info` | 同上 | 同上 | 同上 |

> 「テスト用：シミュレーション設定をクリア」は ConfirmModal を**出さない**（即時実行 + Toast）。Sprint 15 §6.4.4「開発者モード OFF」と同じパターン：3 件の「設定する」と対称関係にある「リセット」操作なので、毎回 ConfirmModal を出すのは煩雑。

### 文言（Sprint 16 確定）

- **テスト用：次回ロードを失敗にする**：タイトル「次回ロードを失敗に設定しますか？」、本文「次回 AdPlaceholderScreen が表示されたとき、ロードに失敗してホームに戻ります。フラグは維持されるので、再起動するとさらに再試行されます。」、右「実行する」。
- **テスト用：次回ロードをタイムアウトにする**：タイトル「次回ロードをタイムアウトに設定しますか？」、本文「次回 AdPlaceholderScreen が表示されたとき、10 秒のタイムアウトでホームに戻ります。」、右「実行する」。
- **テスト用：次回ロードを低速にする**：タイトル「次回ロードを低速に設定しますか？」、本文「次回 AdPlaceholderScreen が表示されたとき、ロードに 6 秒かかり、5 秒経過した時点でスピナーが表示されます。」、右「実行する」。

### 使用箇所（Sprint 1 / 13 / 15 / 16 統合）

- セッション中断確認（Sprint 1）。
- データリセット確認（Sprint 13、`danger`）。
- 開発者向けテスト操作の確認（Sprint 15 / 16、`info`）：「テスト用：今すぐフラグを立てる」「テスト用：累積をリセット」（Sprint 15）/「テスト用：次回ロードを失敗 / タイムアウト / 低速にする」（Sprint 16）。

---

## Toast（Sprint 1 / 13 / 15 既存、Sprint 16 で 4 つの新使用箇所）

> 既存定義は本ドキュメント上方の Toast セクションを参照。Sprint 15 で確立した `info` バリアントをそのまま流用、新規バリアント追加なし。

### Sprint 16 で追加される使用箇所

| インスタンス名 | バリアント | 滞在時間 | 文言 | アイコン |
|---|---|---|---|---|
| **AdSimFailSetToast** | info | 5 秒 | 「次回ロードを失敗に設定しました。」 | `icon-info`（`--info`） |
| **AdSimTimeoutSetToast** | info | 5 秒 | 「次回ロードをタイムアウトに設定しました。」 | `icon-info`（`--info`） |
| **AdSimSlowSetToast** | info | 5 秒 | 「次回ロードを低速に設定しました。」 | `icon-info`（`--info`） |
| **AdSimClearToast** | info | 3 秒 | 「シミュレーション設定をクリアしました。」 | `icon-info`（`--info`） |

### Sprint 16 規約

- いずれも既存 Toast `info` バリアントをそのまま流用（新バリアント追加なし）。
- aria：`role="status"`、`aria-live="polite"`（既存規約）。
- `prefers-reduced-motion: reduce` のとき、フェードを 0ms にフォールバック（既存規約）。

### 使用箇所（Sprint 1 / 2 / 13 / 15 / 16 統合）

- ラウンドクリア通知（Sprint 1）。
- 残時間警告（Sprint 1）。
- DifficultyChangeToast（Sprint 2）。
- DataResetCompleteToast（Sprint 13）。
- AdTimerSetTestToast / AdTimerResetTestToast / DevModeOffToast（Sprint 15）。
- **AdSimFailSetToast / AdSimTimeoutSetToast / AdSimSlowSetToast / AdSimClearToast**（Sprint 16、開発者向け）。

---

## SettingsListItem（Sprint 13 / 14 / 15 既存、Sprint 16 で 4 つの新使用箇所）

> 既存定義は本ドキュメント上方の SettingsListItem セクションを参照。Sprint 15 §8.2 で確立した「navigation バリアントの『アクション実行』用途」をそのまま継承、新規バリアント追加なし。

### Sprint 16 で追加される使用箇所

| 用途 | バリアント | 押下時の挙動 |
|---|---|---|
| **テスト用：次回ロードを失敗にする**（Section G） | `navigation` | ConfirmModal（`info`）→ `localStorage.gaborquest:adsim = 'fail'` + Toast |
| **テスト用：次回ロードをタイムアウトにする**（Section G） | `navigation` | 同上、`'timeout'` |
| **テスト用：次回ロードを低速にする**（Section G） | `navigation` | 同上、`'slow'` |
| **テスト用：シミュレーション設定をクリア**（Section G） | `navigation` | ConfirmModal なし、即時 `localStorage.removeItem('gaborquest:adsim')` + Toast |

### aria-label の組み立て規則（Sprint 16 確定）

- 「テスト用：次回の広告ロードを失敗にする」
- 「テスト用：次回の広告ロードをタイムアウトにする」
- 「テスト用：次回の広告ロードを低速にする」
- 「テスト用：広告ロードのシミュレーション設定をクリア」

Sprint 13 §9.1 アクセシビリティ規約踏襲：自然文を Generator が組み立てる。

### 使用箇所（Sprint 13 / 14 / 15 / 16 統合）

- SettingsScreen の各 Section 内（Sprint 13 / 14 / 15 / 16）。
- Sprint 15 で **Section G「開発者向け表示」**内のアクション項目で navigation バリアントを流用（押下で ConfirmModal を開く / 直接アクション実行）。
- Sprint 16 で **Section G に 4 つの新規アクション項目を追加**（次回ロード失敗 / タイムアウト / 低速 / クリア）。

---
