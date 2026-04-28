# GaborQuest デザインシステム

> 本ドキュメントは `docs/spec.md` の全機能を支える視覚言語と原則を定義する。
> Sprint 1 で初版を確立し、以降のスプリントで必要に応じて拡張する（破壊的変更は避け、トークンの追加・サブセット化で対応）。

---

## 0. 基本思想（このアプリ特有の制約）

GaborQuest は「ガボール図形を集中的に観察させるアプリ」である。一般的な UI デザインと違い、**画面の視覚負荷を意図的に抑える**必要がある。

- **目に優しい・低彩度・低コントラスト**：トレーニング中は強い色やまぶしい白背景でガボール図形の知覚を阻害しない。シェル UI（チップ・ボタン等）も柔らかいトーン。
- **ガボール描画領域は完全な中性グレー（ライト/ダーク双方で `#808080` 相当）**：ガボール図形は平均輝度が中性グレーになるよう設計される。背景がそれと一致しないと、パッチの境界が見えてしまい知覚学習効果が下がる。**この点は絶対のルール。**
- **動きは最小限・短く**：トレーニング集中を妨げる派手なアニメーションは禁止。フィードバックは「短い・控えめ・即座」。
- **モバイル縦画面ファースト**：タップターゲットは大きく、片手親指で届く位置。ガボール図形の最小描画サイズは 48px 角を下回らない。
- **ダークモードを正規仕様**：眼精疲労を訴えるユーザーが多いことが想定されるため、夜間利用を快適に。Sprint 1 ではダーク優先で詰め、ライトはペアトークンで用意する。

---

## 1. カラーパレット

色はすべて意味付き（セマンティック）トークンとして定義する。実装側はリテラル値ではなくトークン名で参照する想定。

### 1.1 ニュートラル（シェル UI 用）

ダークモードを基調に、ライトモードは「やや暖かみのあるオフホワイト」で目に優しく。純白 `#FFFFFF` は使わない。

| トークン | ダーク | ライト | 用途 |
|---|---|---|---|
| `--bg-app` | `#0E1117` | `#F4F2EC` | アプリ最外殻の背景 |
| `--bg-surface` | `#161B22` | `#FFFFFF` | カード・モーダル等の面 |
| `--bg-surface-2` | `#1F252E` | `#EAE7DF` | サーフェスの中の入れ子（タイマーチップ等） |
| `--bg-overlay` | `rgba(0,0,0,0.55)` | `rgba(20,20,20,0.45)` | モーダル背後のスクリム |
| `--border-subtle` | `#2A313C` | `#D8D3C7` | 境界線・区切り |
| `--border-strong` | `#3B4250` | `#B8B1A1` | フォーカスや強調された境界 |
| `--fg-primary` | `#E6E1D6` | `#1B1F26` | 主要テキスト |
| `--fg-secondary` | `#A8A192` | `#5A5C63` | 副次テキスト・キャプション |
| `--fg-disabled` | `#5C5A52` | `#A8A192` | 非活性 |

> ライトモードでも純白 `#FFFFFF` はサーフェスのみに使い、アプリ背景は `#F4F2EC`（オフホワイト）。視覚負荷を下げる狙い。

### 1.2 ガボール描画領域（**最重要の制約**）

| トークン | ダーク | ライト | 用途 |
|---|---|---|---|
| `--bg-gabor-field` | `#808080` | `#808080` | ガボール図形が描画されるエリア（**ライト/ダーク共に中性グレー固定**） |
| `--gabor-field-border` | `#0E1117` | `#5A5C63` | ガボール領域とシェルの分離線（最小限・薄く） |

**理由**：ガボール図形は輝度の平均が中性グレーになるよう設計される。背景もそれと同じでなければパッチの矩形が見えてしまい、知覚学習効果が損なわれる。ライトモードでも例外なくこの色を使う。

### 1.3 アクセント（ブランド・行動）

派手すぎず、ガボール図形のグレーとぶつからない柔らかい青緑を主アクセントに。

| トークン | ダーク | ライト | 用途 |
|---|---|---|---|
| `--accent` | `#7BC8C0` | `#3D9B92` | プライマリ CTA、アクティブ状態、フォーカスリング |
| `--accent-soft` | `rgba(123,200,192,0.16)` | `rgba(61,155,146,0.12)` | アクセントの薄い背景（チップ等） |
| `--accent-strong` | `#A8DDD7` | `#2C7A72` | ホバー/プレス時の強調 |
| `--fg-on-accent` | `#0E1117` | `#0E1117` | アクセント色を背景にした上のテキスト・アイコン（ダーク文字を両モードで使用しコントラストを 5:1 以上確保） |

### 1.4 セマンティック（状態）

色だけに意味を持たせず、**必ずアイコン・テキスト・触覚と組み合わせる**（仕様書非機能要件「色のみで情報を伝えない」に対応）。

| トークン | ダーク | ライト | 用途 |
|---|---|---|---|
| `--success` | `#7DC79B` | `#3F8F60` | 正解フィードバック・達成 / 難易度上昇の通知 |
| `--success-soft` | `rgba(125,199,155,0.16)` | `rgba(63,143,96,0.12)` | 正解時のリングや薄い背景 / 難易度上昇トーストの帯 |
| `--warning` | `#E0B66B` | `#A8772C` | 注意・残時間少 / 難易度低下の通知 |
| `--warning-soft` | `rgba(224,182,107,0.16)` | `rgba(168,119,44,0.12)` | 残時間少のチップ背景 / 難易度低下トーストの帯（Sprint 2 で追加） |
| `--info` | `#9DB7E8` | `#3E66B5` | 中立的な案内（推奨視距離カード等。Sprint 2 で追加） |
| `--info-soft` | `rgba(157,183,232,0.16)` | `rgba(62,102,181,0.10)` | 案内カードの帯・チップ背景（Sprint 2 で追加） |
| `--danger` | `#D98B85` | `#A6443E` | 中断・破棄・エラー |
| `--danger-soft` | `rgba(217,139,133,0.16)` | `rgba(166,68,62,0.10)` | 中断ボタン背景など |

> `--warning-soft` は Sprint 1 で `Chip(warning)` の背景に既に同等の値（インラインで `rgba(224,182,107,0.16)`）を使っていた。Sprint 2 で正式トークン化し、components.md の Chip も同トークンを参照するよう改める。
> `--info` / `--info-soft` は Sprint 2 で新規導入。難易度・推奨視距離など「指示でも警告でもない、補助的な案内」に限って使う（過剰な彩度追加を避けるため）。

### 1.5 コントラスト基準（WCAG）

- 本文テキスト × 背景：4.5:1 以上（AA）
- UI コンポーネント（ボーダー・アイコン）× 背景：3.0:1 以上
- ガボール描画領域 内に出すテキスト（ターゲット数表示等）はオーバーレイ層に置く（=`--bg-surface-2` に重ねる）ことでコントラスト確保。**ガボール領域に直接テキストを書かない。**

---

## 2. タイポグラフィ

OS フォントを優先する。日本語 UI なので、和文の可読性を最優先。

### 2.1 フォントファミリー

```
--font-sans:
  -apple-system, BlinkMacSystemFont, "Hiragino Sans", "Yu Gothic UI",
  "Noto Sans JP", "Segoe UI", Roboto, sans-serif;

--font-mono:
  ui-monospace, "SF Mono", Menlo, Consolas, "Hiragino Mono Sans", monospace;
```

タイマー表示・スコアなどの数値には `--font-mono`（タビュラー）を使い、桁ズレを防ぐ。

### 2.2 タイプスケール（モバイル基準）

| トークン | サイズ | line-height | weight | 用途 |
|---|---|---|---|---|
| `--text-display` | 40px | 1.1 | 700 | タイマー残秒・大きな数値 |
| `--text-title` | 24px | 1.25 | 700 | 画面タイトル |
| `--text-heading` | 18px | 1.35 | 600 | セクション見出し |
| `--text-body` | 16px | 1.5 | 400 | 本文 |
| `--text-label` | 14px | 1.4 | 500 | ラベル・チップ |
| `--text-caption` | 12px | 1.4 | 400 | キャプション・補足 |

OS のダイナミックタイプ（ユーザのフォントサイズ設定）に追従できるよう、実装は相対単位（rem）を推奨（Generator 判断）。

---

## 3. スペーシング・グリッド

8 の倍数を基本に、コンパクト用途のみ 4 を許容。

```
--space-1: 4px
--space-2: 8px
--space-3: 12px
--space-4: 16px
--space-5: 24px
--space-6: 32px
--space-7: 48px
--space-8: 64px
```

### 3.1 レイアウトの安全領域

- **モバイル縦画面のページ余白**：左右 `--space-4`（16px）。タイマー・中断ボタンなどヘッダー UI は **safe-area-inset-top** を尊重する。
- **トレーニング画面のグリッド外余白**：左右 `--space-3`（12px）まで詰めてよい（ガボール表示面積を最大化）。
- **下部 CTA**：safe-area-inset-bottom に `--space-4` を加える。

### 3.2 グリッド（ガボールパッチ配置）

- Sprint 1 のデフォルト難易度では **4 列 × 5 行 = 20 パッチ** を基準とする（縦画面の標準的な比率に収まる）。
- パッチ間の隙間：`--space-2`（8px）。
- 各パッチのサイズはビューポート幅から計算：`(viewport_width - 左右余白*2 - 隙間*3) / 4`（最低 64px、最大 96px）。
- ガボールパッチが詰めて並んだとき、隣接パッチ同士の縞が連続して見えないよう、パッチ間の隙間は最低 6px は必ず残す。

---

## 4. ラディアス・エレベーション・ボーダー

### 4.1 角丸

```
--radius-sm: 6px      ← チップ・小さいボタン
--radius-md: 12px     ← ボタン・カード
--radius-lg: 20px     ← モーダル・大きなパネル
--radius-pill: 9999px ← ピル形状（タイマーチップ等）
--radius-circle: 50%  ← 円形（中断ボタン等）
```

### 4.2 エレベーション

トレーニング中は影を最小化（視覚負荷低減）。モーダル等のみ影を使う。

```
--elev-0: none                                    ← 通常 UI
--elev-1: 0 1px 2px rgba(0,0,0,0.08)              ← 軽いカード
--elev-2: 0 4px 12px rgba(0,0,0,0.18)             ← モーダル・浮きボタン
--elev-3: 0 12px 32px rgba(0,0,0,0.28)            ← フルスクリーンモーダル背後
```

### 4.3 ボーダー

- 標準幅：`1px`。
- フォーカスリング：`2px solid var(--accent)`、外側に `2px` のオフセット（`outline-offset: 2px`）。**フォーカス可視は必須**（アクセシビリティ）。

---

## 5. インタラクション原則

### 5.1 トランジション

```
--motion-fast: 120ms cubic-bezier(0.2, 0, 0, 1)   ← タップ反応・状態変化
--motion-base: 200ms cubic-bezier(0.2, 0, 0, 1)   ← ホバー・色遷移
--motion-slow: 320ms cubic-bezier(0.2, 0, 0, 1)   ← モーダル開閉
```

すべて `prefers-reduced-motion: reduce` の場合は無効化（時間 0 にフォールバック）。

### 5.2 タップターゲット

- 最小 44×44px（iOS HIG 準拠）。
- ガボールパッチがそれより小さい場合でも、**当たり判定はパッチ周囲 +8px 拡張**する（誤タップ低減）。
- 隣接タップターゲットは最低 8px 離す。

### 5.3 フィードバックの設計則

| 種別 | 視覚 | 触覚 | 音 |
|---|---|---|---|
| 正解タップ | パッチに `--success` の薄いリング（120ms フェード）→ 軽くスケール 1.0→1.06→1.0（120ms）→ パッチを「発見済」状態（半透過＋チェックアイコン）に固定 | 軽い "selection" バイブ | （Sprint 1 では音なし。Sprint 13 で設定追加） |
| 不正解タップ | パッチ周囲に `--danger` の細いリング（180ms で薄れて消える）。**シェイクは禁止**（視点が動くと知覚学習が阻害される） | 短い "warning" バイブ | なし |
| ターゲット全発見 | 画面下部に短いトースト（「ラウンドクリア」）。**全画面エフェクトはしない**（次のラウンド準備に集中させる） | 中強度バイブ 1 回 | なし |
| タイマー終了 | タイマーチップが脈動 1 回 → 結果遷移 | 中強度バイブ 1 回 | なし |
| 残時間 < 30秒 | タイマーチップの色が `--warning` に変化、文字を `--font-mono` で強調 | なし | なし |

すべての触覚フィードバックは設定で OFF にできる前提（Sprint 13 で追加）。Sprint 1 ではデフォルト ON、ただし `navigator.vibrate` 非対応環境でフォールバック（無視）。

### 5.4 やってはいけないこと（このアプリ固有）

- ガボール領域内での画面シェイク・大きなフラッシュ・派手な色変化。
- ガボール描画領域に半透明オーバーレイで色を被せる（パッチの輝度バランスが崩れる）。
- 全画面パーティクル等、視点が動かされる演出。
- 数秒以上のローディングスピナーを領域中央に出す（ガボール描画自体は数ms で完了するので原則不要）。

### 5.5 演出の上限（Sprint 4 で追加）

ベストスコア更新等の「祝福演出」は本アプリでも提供するが、以下の上限を厳守する：

- **演出時間の合計上限：1.5 秒**。これ以上の引き延ばしは「次のセッションを始めたい」UX を阻害する。
- **同時に動く要素：最大 7 個まで**（中央 1 + 周囲 6）。これを超えると「全画面パーティクル」の領域に入るため禁止。
- **要素の移動量：最大 ±32px**。視点を大きく動かさない範囲。
- **ガボール領域には絶対に演出を被せない**（本アプリでは Completed 画面にガボール領域はないが、後続スプリント Sprint 5 ホーム画面等で同様の演出を流用する場合の規約として明示）。
- **`prefers-reduced-motion: reduce` のとき必ず無効化**。スタティック表示で意味を伝える。
- **音は Sprint 13 の設定で本格対応**。Sprint 4〜12 では祝福演出に音を付けない（突然の音はオフィス利用等で問題になりやすい）。

---

## 6. アクセシビリティ基準

仕様書「非機能要件 / アクセシビリティ」に対応。

- **色だけに頼らない**：正解は緑リング＋チェックアイコン＋触覚。不正解は赤リング＋バツアイコン（任意）＋触覚。
- **フォーカス可視**：キーボード操作時は `--accent` のフォーカスリングを必ず表示。
- **スクリーンリーダー想定**：
  - ガボールパッチには `role="button"` と `aria-label="ガボール図形（向き〇〇度）"` 相当のラベル（ただしターゲットの正解情報は含めない）。
  - 残ターゲット数は `aria-live="polite"` で通知。
  - タイマーは `aria-live="off"` にして毎秒読み上げを防ぎ、代わりに残 30 秒・10 秒で `aria-live="polite"` のトーストで知らせる。
- **ダイナミックタイプ**：rem 基準。最大 1.4 倍まではレイアウト崩れなし。
- **`prefers-reduced-motion`**：全アニメーションを無効化、即座な状態変化のみで表現。
- **`prefers-color-scheme`**：システム連動をデフォルト（Sprint 13 で手動切替を追加）。

---

## 7. アイコン

シンプルな線画（stroke 1.5px）アイコンセットを使う想定。Sprint 1 で必要なのは以下：

- `icon-check`：正解パッチ用のチェックマーク
- `icon-close`：中断ボタン
- `icon-clock`：タイマーチップ用
- `icon-target`：ターゲット表示エリアのラベル

Sprint 5 で追加：
- `icon-flame`：StreakDisplay 用（炎モチーフだが**色は `--accent` 青緑**で塗る規約。形状で意味を伝える）
- `icon-circle`：TodayStatusChip(`pending`) 用（中空丸、未済を表す）
- `icon-grid-3x3`：HomeNavTile「ゲームモード」用
- `icon-bar-chart-2`：HomeNavTile「進捗を見る」用
- `icon-settings`：HomeNavTile「設定」用
- `icon-sparkle` または `icon-trophy`：HomeMicroStat「ベストスコア」用
- `icon-check-circle`：HomeMicroStat「累計セッション」用
- `icon-chevron-down`：DifficultyMiniRow「変更」ボタン用

Sprint 6 で追加：
- `icon-arrow-left` / `icon-arrow-right`：OnboardingFooter の「戻る」「次へ」ボタン用（stroke 1.5px の細線、ラベル併記前提でアイコンは補助）
- `icon-info` または `icon-alert-circle`：DisclaimerCard のタイトル先頭アイコン用（`--info` 色）
- `icon-eye-distance`（独自命名）：オンボーディング Step 3 の「30〜40cm」ヒーロー用。顔と画面の側面図 + 矢印を 1 枚にまとめた SVG イラスト。汎用アイコンライブラリにない場合は Generator が自前で作成してよい
- `icon-shield`（任意）：DisclaimerCard で `info` ではなく「中立的な保護」のニュアンスを出したい場合の代替（Sprint 6 では使わないが将来用に予約）

Sprint 7 で追加（進捗ダッシュボード用）：
- `icon-arrow-left`：BackHeader の「ホームに戻る」用（Sprint 6 で既出のものを再利用）
- `icon-chevron-left` / `icon-chevron-right`：CalendarView の前月 / 次月切替用
- `icon-check`：CalendarView の完了日マーカー、StatBigTile（total-sessions）バリアント用（Sprint 1 既出を再利用）
- `icon-circle`：CalendarView の today-pending マーカー用（Sprint 5 既出を再利用）
- `icon-clock`：StatBigTile（total-minutes）用（Sprint 1 既出を再利用）
- `icon-target`：StatBigTile（avg-accuracy）用（Sprint 1 既出を再利用）
- `icon-bar-chart-2`：EmptyState（no-sessions）用（Sprint 5 既出を再利用）

> Sprint 7 では新規アイコンは `icon-chevron-left` / `icon-chevron-right` のみ（CalendarView 月切替用）。他は既存のものを再利用する。

Sprint 8 で追加（連続記録 / ストリーク用）：
- `icon-flame`：StreakMilestoneCelebration の中央アイコン（80px、`--accent`、円形ソフトリング 120px 内）。Sprint 5 で StreakDisplay 用に既出のものを **80px サイズ** で再利用する（同一アイコン）
- `icon-sparkle`：StreakDisplay の milestone バリアント右側のバッジ pill 内の小アイコン（14px、`--accent`）。Sprint 5 で HomeMicroStat 用に既出のものを再利用
- `icon-sprout` または `icon-rotate-ccw`：StreakRestartCard のタイトル先頭アイコン（20px、`--info`）。汎用アイコンライブラリにない場合は Generator が以下のいずれかを採用する：
  - `icon-sprout`（双葉 / 芽吹き）：再スタートを「育て直す」ニュアンス。lucide には `Sprout` が存在
  - `icon-rotate-ccw`（左回転矢印）：「やり直し」を素直に表現。lucide には `RotateCcw` が存在
  - Sprint 8 では `icon-sprout` を**第一推奨**（罪悪感を煽らないトーンに合致するため）

> Sprint 8 では新規アイコンは `icon-sprout`（または `icon-rotate-ccw`）のみ。他はすべて既存のものを再利用する。

Sprint 9 で追加（ハイスコア / ベスト記録用）：
- `icon-bolt` または `icon-zap`：最長コンボ用（NewRecordBadge / NewRecordCelebration / RecordsScreen の RecordCell（maxCombo バリアント）/ Completed StatTile グリッドの「最長コンボ」セル）。lucide には `Zap` が存在。stroke 1.5px、20px（StatTile）/ 14px（NewRecordBadge）/ 16px（RecordCell）/ 80px（NewRecordCelebration 中央アイコン）。色は `--accent`（バッジ・Celebration）または `--fg-secondary`（StatTile・RecordCell の補助アイコン）。**Sprint 9 では `icon-bolt` を第一推奨**（stroke 線画でアプリ全体のトーンと整合）
- `icon-flag`：最短全クリア用（NewRecordBadge / NewRecordCelebration / RecordsScreen の RecordCell（fastestClear バリアント））。lucide には `Flag` が存在。「到達」のニュアンスを含意し、Sprint 5 既存 `icon-trophy` と意味が被らない（trophy は score 用の `icon-sparkle` と被らないよう「StatTile fullCleared 達成セル」専用に温存）。stroke 1.5px、サイズと色は `icon-bolt` と同じ規則
- `icon-trophy`：Completed 画面の StatTile「全クリア」セル達成時アイコン（Sprint 5 で「icon-sparkle または icon-trophy」と予約していたものを、Sprint 9 で正式に **`icon-trophy` を fullCleared 達成セル専用**として確定）。HomeMicroStat best-score バリアントは引き続き `icon-sparkle` を採用。lucide には `Trophy` が存在。20px（StatTile）、`--accent`（達成時）

> Sprint 9 で新規アイコンは `icon-bolt`（または `icon-zap`）と `icon-flag` の 2 種類。`icon-trophy` は Sprint 5 で予約済みのものを正式採用。`icon-sparkle`（star、score 用）は Sprint 4 既出を継続。`icon-clock` は Sprint 1 既出を再利用（fastestClear の代替候補だが、第一推奨は `icon-flag`）。
>
> **アイコンの意味の整理（Sprint 9 確定）**：
> - score（最高スコア）= `icon-sparkle`（星）：Sprint 4 既出を継続
> - maxCombo（最長コンボ）= `icon-bolt`（稲妻）：Sprint 9 新規
> - fastestClear（最短全クリア）= `icon-flag`（旗）：Sprint 9 新規（NewRecordBadge / Celebration 用）
> - fullCleared（StatTile セル達成時）= `icon-trophy`（トロフィー）：Sprint 5 予約 → Sprint 9 正式採用

Sprint 10 で追加（実績・バッジシステム用）：
- `icon-award`（メダル / リボン付き）：HomeNavTile「実績」用（24px、`--fg-secondary`）。lucide には `Award` が存在。stroke 1.5px。第一推奨（「達成」のニュアンスが強い）
- `icon-footprint`（足跡）：`first-step` バッジ用（24px、`--accent`）。lucide には `Footprints` が存在
- `icon-mountain`（山）：`level5-reached` バッジ用（24px、`--accent`）。lucide には `Mountain` が存在。「最高峰」のニュアンス
- `icon-sunrise`（朝日）：`early-bird` バッジ用（24px、`--accent`）。lucide には `Sunrise` が存在
- `icon-moon`（月）：`night-owl` バッジ用（24px、`--accent`）。lucide には `Moon` が存在
- `icon-flame`：連続記録系バッジ（streak-3 / 7 / 14 / 30 / 100）— Sprint 5 既出を 5 個のバッジで再利用
- `icon-check-circle`：累計セッション系バッジ（cumulative-10 / 50 / 100sessions）— Sprint 5 既出を再利用
- `icon-clock`：累計時間バッジ（cumulative-500min）— Sprint 1 既出を再利用
- `icon-sparkle`：ベストスコア系バッジ（score-200）— Sprint 4 既出を再利用

> Sprint 10 で新規アイコンは `icon-award` / `icon-footprint` / `icon-mountain` / `icon-sunrise` / `icon-moon` の 5 種類。他はすべて既存のものを再利用する。
>
> **アイコンの意味の整理（Sprint 10 確定）**：
> - 連続記録 = `icon-flame`（炎）
> - 累計セッション = `icon-check-circle`（チェック付き丸）
> - 累計時間 = `icon-clock`（時計）
> - ベストスコア = `icon-sparkle`（星）
> - 難易度（Lv 5 到達）= `icon-mountain`（山）— Sprint 10 新規
> - 朝型 = `icon-sunrise`（朝日）— Sprint 10 新規
> - 夜型 = `icon-moon`（月）— Sprint 10 新規
> - はじめの一歩 = `icon-footprint`（足跡）— Sprint 10 新規
> - HomeNavTile「実績」 = `icon-award`（メダル / リボン付き）— Sprint 10 新規
>
> すべて `--accent` 青緑で塗る（system.md §1.2 / §0 準拠：強い赤・金は使わない、ガボール領域中性グレーに干渉しない柔らかいトーン）。レアリティ（common / rare / legendary）の差は色ではなく、リング太さ / コーナーラベル / グラデーションで表現する（components.md §BadgeCard / §BadgeUnlockToast）。

Sprint 11 で追加（雑学・名言・ストーリーの差し込み用）：
- `icon-lightbulb`（電球）：MicroContentInline / MiniContentCard の `knowledge` カテゴリピル用。20px、`--info`。lucide には `Lightbulb` が存在
- `icon-book-open`（開いた本）：`history`（ガボール小話）カテゴリピル用。20px、`--info`。lucide には `BookOpen` が存在
- `icon-quote`（引用符）：`quote`（名言）カテゴリピル用。20px、`--accent`。lucide には `Quote` が存在
- `icon-book`（閉じた本）：`story`（ストーリー）カテゴリピル用。20px、`--accent-strong`。lucide には `Book` が存在

Sprint 12 で追加（ゲームモードのバリエーション用）：
- `icon-grid-3x3`：HomeNavTile「ゲームモード」用（Sprint 5 で予約済み、Sprint 12 で **active 化**して正式採用）。lucide には `Grid3x3` が存在。stroke 1.5px、24px、`--fg-secondary`（disabled-coming 規約撤廃後）
- `icon-eye`（任意）：Training モード C（仲間はずれ）の TargetPreview スロットで「見つけよう」のヒントアイコンとして使用候補。20px、`--fg-secondary`。lucide には `Eye` が存在。**第一推奨**だが、既存 `icon-target`（Sprint 1）の流用も Generator 判断で許容（モード A の TargetPreview と同じ視覚言語を保てる）

> Sprint 12 で**真の新規アイコンは `icon-eye`（任意）のみ**。`icon-grid-3x3` は Sprint 5 で予約・disabled-coming 表示用に既に登場していたものを、Sprint 12 で active 状態の表示に切替えるだけ。
>
> **アイコンの意味の整理（Sprint 12 確定）**：
> - ゲームモード（HomeNavTile） = `icon-grid-3x3`（3×3 グリッド）— Sprint 5 予約 → Sprint 12 active 化
> - モード C のヒント（任意） = `icon-eye`（目）または `icon-target`（既存流用）
> - モード A / B / C の識別子としての視覚要素 = **アイコンではなくテキスト「A / B / C」**（components.md §ModeBadge）。アイコン形状で識別しない理由：3 モードに各々独自アイコンを与えると「色 → モード」「形 → モード」の暗黙ルールが必要になり、認知負荷が上がる + アクセシビリティ低下。テキスト 1 文字 + 「ターゲット探し / 神経衰弱 / 仲間はずれ」のラベルで意味を伝える

> Sprint 11 で新規アイコンは `icon-lightbulb` / `icon-book-open` / `icon-quote` / `icon-book` の 4 種類。すべて stroke 1.5px、`--info` / `--accent` / `--accent-strong` の柔らかいトーン（§0 / §1.2 厳守：強い赤・金は使わない、ガボール領域中性グレーに干渉しない）。
>
> **アイコンの意味の整理（Sprint 11 確定）**：
> - 雑学（knowledge）= `icon-lightbulb`（電球）— Sprint 11 新規
> - ガボール小話（history）= `icon-book-open`（開いた本）— Sprint 11 新規
> - 名言（quote）= `icon-quote`（引用符）— Sprint 11 新規
> - ストーリー（story）= `icon-book`（閉じた本）— Sprint 11 新規

Sprint 13 で追加（設定画面用）：
- `icon-trash`：データリセットの SettingsListItem 左 + DataResetCompleteToast 用。lucide には `Trash2` が存在。stroke 1.5px、20px、`--danger`（ラベルと同色で意味を冗長化）
- `icon-alert-triangle`：DataResetConfirmModal タイトル左用 + 将来 Banner（warning）系の代替候補。lucide には `AlertTriangle` が存在。stroke 1.5px、20〜22px、`--danger`
- `icon-chevron-right`：SettingsListItem (navigation / danger) 右端用 — Sprint 7 既出（CalendarView 月送り）を再利用。20px、`--fg-secondary`
- `icon-settings`：HomeNavTile「設定」用 — Sprint 5 既出を再利用、Sprint 13 で disabled-coming → active へ切替（同一アイコン、サブラベル「準備中」を非表示にするだけ）
- `icon-arrow-left`：BackHeader 用 — Sprint 6 / 7 既出を再利用
- `icon-info` / `icon-alert-circle`：DisclaimerCard 用 — Sprint 6 既出を再利用（DisclaimerSheet で再表示する）
- `icon-check`：DataResetCompleteToast 左用 — Sprint 1 既出を再利用

> Sprint 13 で**真の新規アイコンは `icon-trash` と `icon-alert-triangle` の 2 種類**。すべて `--danger` 色（system.md §1.4 セマンティック準拠）。データリセットは「破壊的アクション」として赤系の警告色を例外的に使うが、§0「目に優しい・低彩度」基本思想に従い、`--danger`（ダーク `#D98B85`、ライト `#A6443E`）の柔らかい赤系トーンに留める（純赤 `#FF0000` 等の強い赤は禁止）。
>
> **アイコンの意味の整理（Sprint 13 確定）**：
> - データリセット = `icon-trash`（ゴミ箱）— Sprint 13 新規
> - 破壊的確認 = `icon-alert-triangle`（警告三角）— Sprint 13 新規
> - SettingsListItem 右端 = `icon-chevron-right`（右シェブロン）— Sprint 7 既出を再利用
> - 設定への導線（HomeNavTile） = `icon-settings`（歯車）— Sprint 5 予約 → Sprint 13 active 化

Sprint 14 で追加（推奨セッションリマインダー用）：
- `icon-bell`：NotificationPermissionPromptModal タイトル左 + Home `from-reminder` バリアントの「リマインダーから来ました」チップ左用。lucide には `Bell` が存在。stroke 1.5px、20〜24px、`--accent`
- `icon-alert-triangle`：NotificationDeniedBanner（permission 拒否）— Sprint 13 既出を再利用、`--warning`
- `icon-info` または `icon-alert-circle`：NotificationUnsupportedBanner（ブラウザ非対応）— Sprint 6 既出を再利用、`--info`
- `icon-chevron-right`：SettingsListItem (time-picker) 行の時刻表示右端 — Sprint 7 / 13 既出を再利用、`--fg-secondary`
- `icon-close`：Banner 閉じるボタン — Sprint 1 既出を再利用

> Sprint 14 で**真の新規アイコンは `icon-bell` のみ**（1 種類）。他はすべて既存のものを再利用。`icon-bell` の色は `--accent`（青緑）で、いわゆる「通知の赤いベル」は使わない。理由：system.md §0「目に優しい・低彩度」基本思想（強い赤・金は使わない、ガボール領域中性グレーに干渉しない柔らかいトーン）に準拠するため。
>
> **アイコンの意味の整理（Sprint 14 確定）**：
> - 通知（リマインダー） = `icon-bell`（鈴）— Sprint 14 新規、`--accent`
> - permission 拒否警告 = `icon-alert-triangle`（警告三角）— Sprint 13 既出を再利用、`--warning`（リセットの `--danger` ではなく `--warning`、ユーザー操作で改善可能な注意のため）
> - permission 未対応情報 = `icon-info`（情報）— Sprint 6 既出を再利用、`--info`

Sprint 15 で追加（広告タイマー用）：
- （**真の新規アイコンなし**、既存のみ再利用）
- `icon-info`：開発者向け ConfirmModal タイトル左 + Section G の各 Toast 左用 — Sprint 6 既出を再利用、`--info`、20px
- `icon-chevron-right`：Section G の SettingsListItem (action) 右端用 — Sprint 7 / 13 既出を再利用、`--fg-secondary`、20px
- `icon-arrow-left`：BackHeader 用（SettingsScreen 経由） — Sprint 6 / 7 既出を再利用

> Sprint 15 で**真の新規アイコンはゼロ**。Sprint 15 のスコープは「累積15分でフラグ立ち、次回起動時にフラグが消費される動作確認」（仕様書 Done）であり、UI スコープが意図的に最小化されているため新規アイコンは不要。AdPlaceholderScreen にもアイコンを置かない（最小デザイン、Sprint 16 で再設計予定）。
>
> **AdTimerStatusCard のフラグ状態表示（Sprint 15 確定）**：
> - フラグオフ：図形 `○`（中空丸）+ 文字「オフ」+ `--fg-secondary` 色
> - フラグオン：図形 `●`（中実丸）+ 文字「オン」+ `--accent` 色
> - **`--danger` を使わない**（強調しすぎを避ける、§0 「目に優しい・低彩度」基本思想に準拠）
> - 図形 + 文字 + 色の 3 重で意味を伝える（色だけに頼らない、§6 アクセシビリティ準拠）

Sprint 16 で追加（広告画面 / 体験用）：
- `icon-megaphone`（拡声器）：AdPlaceholderScreen の pre-roll / loading 状態 adSlot プレースホルダ用 — Sprint 16 新規、24px、`--accent`、lucide `Megaphone` 採用、stroke 1.5px
- `icon-check`：AdPlaceholderScreen completed 状態 adSlot 中央（48px、`--success`） + AdResultStatusRow（completed バリアント、20px、`--success`）— Sprint 1 既出を再利用
- `icon-alert-triangle`：AdPlaceholderScreen load-failed / load-timeout 状態 adSlot 中央（48px、`--warning`） + MicroAdNoticeRow（alert バリアント、20px、`--warning`）+ AdResultStatusRow（failed バリアント、20px、`--warning`）— Sprint 13 既出を再利用、ただし色は `--danger` ではなく `--warning`（仕様書「ユーザー操作で改善可能（次回起動時に再試行）」のため警告レベル）
- `icon-clock`：AdResultStatusRow（timeout バリアント、20px、`--warning`）— Sprint 1 既出を再利用
- `icon-circle`：AdResultStatusRow（none バリアント、20px、`--fg-secondary`）— Sprint 5 既出を再利用
- `icon-info`：開発者向け ConfirmModal + Toast 用 — Sprint 6 既出を再利用、Sprint 15 と同じ用法
- `icon-chevron-right`：Section G の各 SettingsListItem (action) 右端用 — Sprint 7 / 13 既出を再利用
- `icon-arrow-left`：BackHeader 用 — Sprint 6 / 7 既出を再利用

> Sprint 16 で**真の新規アイコンは `icon-megaphone` のみ**（1 種類）。他はすべて既存のものを再利用する。
>
> **「広告」を意味するアイコンの選定根拠（Sprint 16 確定）**：lucide / Phosphor / Heroicons すべてに存在する `Megaphone`（拡声器）を採用。`tv`（テレビ）は動画広告を強く想起させすぎ Web/PWA との整合が弱い、`play-circle`（再生ボタン）は AdSkipButton と機能が被って押せそうに見える、`info`（情報）は Sprint 6 で意味が確定済み（推奨視距離・通知非対応）で意味が被ると認知負荷増、`zap`（雷）は Sprint 9 「最長コンボ」用に確定済み。`megaphone` は「告知・広告」の業界標準。
>
> **アイコンの色は §0 「目に優しい・低彩度」基本思想に準拠**：
> - 「広告」 = `icon-megaphone`、`--accent`（青緑、強い赤・金を使わない）
> - 「視聴完了」 = `icon-check`、`--success`（既存緑系）
> - 「ロード失敗 / タイムアウト」 = `icon-alert-triangle` / `icon-clock`、`--warning`（柔らかい黄、`--danger` の強い赤を使わない）
> - 「未表示」 = `icon-circle`、`--fg-secondary`
>
> **AdPlaceholderScreen のスピナー扱い**：system.md §5.4 「数秒以上のローディングスピナーを領域中央に出す」禁止規約は**ガボール領域内**の話。AdPlaceholderScreen の adSlot は広告表示専用領域（ガボール領域ではない）のため、AdLoadingSpinner（loading-slow 状態）は本規約の対象外。仕様書 §機能14 受け入れ基準「広告ロードに5秒以上かかる場合はスピナー等のローディング表示が出る」に対応するため、5 秒スレッショルドで表示する。

実装時は Lucide / Phosphor 等の汎用ライブラリ、または同等のインラインSVGを使えばよい（Generator 選定）。

---

## 8. ロゴ・名称表記

- アプリ名：**GaborQuest**（ガボールクエスト）
- 表記揺れを避ける：英文では1単語、和文ではカタカナ。
- Sprint 1 ではロゴデザイン未確定。テキストロゴ（`--font-sans` 700）でプレースホルダ。

---

## 9. ガボール図形パラメータ（科学的に妥当な範囲、Sprint 2 で追加）

仕様書 §機能2 に従い、ガボール図形の物理パラメータを難易度レベルとして 5 段階で定義する。
これは「ガボール領域内の画像」の話であり、シェル UI のカラートークンとは別レイヤー。
**この値はデザイン上の概数 / 表示参考値である。実機での正確な cpd は端末画面サイズと視距離に依存するため、Generator は本表の周波数比率を保ったまま端末密度に応じて補正してよい。**

### 9.1 難易度レベル定義

| Level | ラベル（UI） | 空間周波数（概数） | コントラスト | ガウス包絡 σ（パッチ短辺比） | 想定対象 |
|---|---|---|---|---|---|
| 1 | やさしい | 約 3 cpd | 0.85（高） | 0.24 | 初回・苦手層 |
| 2 | ふつう | 約 4 cpd | 0.70 | 0.22 | デフォルト初期 |
| 3 | しっかり | 約 6 cpd | 0.55 | 0.20 | 中級 |
| 4 | むずかしい | 約 8 cpd | 0.40 | 0.18 | 上級 |
| 5 | エキスパート | 約 10〜12 cpd | 0.28（低） | 0.16 | 最高難度 |

- **方向セット**：全レベル共通で `{0°, 45°, 90°, 135°}` のうちから 1 ラウンドにつき 1 つをターゲットに、残りをディストラクターに割り当てる（仕様書 §機能2 準拠）。
- **背景輝度**：全レベル共通で中性グレー（`--bg-gabor-field` = `#808080`）。
- **空間周波数の定義**：パッチ全体に何縞乗るかをパッチ寸法と視距離から逆算する。Sprint 2 のモックでは「パッチ短辺あたりの cycles 数 ≒ パッチが視野角 1° を占めると仮定したときの cpd」として近似する（パッチ実寸 ≒ 約 1 cm 強、視距離 30〜40 cm）。
- **段階の進み方**：1 段階上下するのは「直近セッションの正答率」が閾値（80% 以上で +1、低下で -1 または維持）を満たした「次セッションの開始時」のみ。1 セッション中はパラメータを変えない（混乱を避ける）。

### 9.2 推奨視距離

- 推奨視距離：**約 30〜40 cm**（書籍『ガボール・アイ』および Polat et al. 2012 の知覚学習プロトコル準拠）。
- セッション開始時に必ず 1 度は提示。「いつもメガネ・コンタクトはふだん通り」も併記。
- 過剰な医療的トーンは避け、「目に優しい距離の目安」として案内する。

### 9.3 モード別の難易度解釈（Sprint 12 で追加）

ガボール図形のパラメータ規約（§9.1）はモード非依存で、**モード A / B / C すべてに同じ難易度レベル定義**（Lv 1〜5）を適用する。**ガボール図形そのものの物理的なパラメータ**（空間周波数・コントラスト・σ）はモードによって変えない。**「難易度を上げると体験がどう変わるか」**だけがモードによって異なる：

| モード | 難易度上昇でガボールがどう変わるか | 難易度上昇でゲームがどう変わるか |
|---|---|---|
| **A（ターゲット探し）** | §9.1 に従い、空間周波数 ↑・コントラスト ↓ | グリッド内のディストラクター（仲間でない図形）の向きの差が小さくなる方向で Generator が調整可（Sprint 1 規約継承） |
| **B（神経衰弱）** | §9.1 に従い、同上 | Lv が上がってもカード枚数（16 枚 = 8 ペア）は固定。識別の難しさはガボール図形そのもののパラメータで担保 |
| **C（仲間はずれ）** | §9.1 に従い、同上 | Lv 1〜2：仲間はずれと他の差を「向き 45°」、Lv 3〜4：「向き 22.5°」、Lv 5：「空間周波数 1 段階差」（§Sprint 12 screens.md §3.4）。**ガボール 1 個 1 個のパラメータ**は §9.1 の Lv 値に従う |

**ガボール領域の中性グレー**（`--bg-gabor-field` = `#808080`）は **モード A / B / C すべてで死守**（§0 厳守）。モード B のカード裏面色は `--bg-surface-2` だが、グリッド全体の背景（カード隙間）は中性グレーで、表向きカードの中のガボール画像が中性グレー上に乗る配置とする（screens.md sprint-12 §3.7）。

---

## 10. トークン拡張ルール（後続スプリントへの注意）

- 新しいスプリントで色やコンポーネントを追加するときは、必ず **このドキュメントを更新**してから実装する。
- 既存トークンの値を破壊的に変更しない（新トークンを追加し、旧トークンを段階的に廃止）。
- 同じ意味を持つ色を複数定義しない（DRY）。例：「成功」を表す緑が `--success` と別に増えてはならない。
- 新たに必要になった汎用コンポーネントは `components.md` に追記する。
