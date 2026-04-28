# 多段サブエージェント開発ワークフロー — v2

> **目的**：アイデアプロンプト（数行〜詳細仕様まで）から動くプロダクトを生成する、Claude オーケストレーター + 4 サブエージェントの汎用ワークフロー定義。次回以降のプロジェクトに丸ごと持ち込めるよう自己完結している。
>
> **v1 → v2 の主要変更点**（v1 ドラフトに対するユーザーフィードバック反映）
> 1. **入力スコープを拡張**：「短いアイデア」限定を解除。1 行のラフから詳細な PRD まで、長さを問わず受け取る
> 2. **Planner に質疑機会を新設**：Planner は仕様書を書く前に `docs/questions.md` を 1 回出す。**オーケストレーターが代理で人間と質疑し、回答を Planner に渡す**。これで Planner の「想定」セクションを最小化
> 3. **Designer は全機能を一気にバッチ設計**：人間が仕様レビューで OK を出したあと、Designer は全スプリント分のデザインを 1 回で作る。スプリントごとの Designer 反復は廃止
> 4. **デザインの妥当性チェックを 2 段化**：
>    - **Planner が実現性をレビュー**（仕様の受け入れ基準が全部カバーされているか）→ NG なら修正ループ
>    - **Evaluator がデザイン QA レビュー**（a11y / レスポンシブ / モックアップ実体）→ NG なら修正ループ
>    - 両方 OK で人間レビュー → 凍結
> 5. **Generator のテスト基盤セットアップを並行化**：Designer がバッチ設計している間、Generator が `setup` モードで test runner / build を立ち上げる
> 6. **スプリントループは Generator のみ**：Designer は通常スプリントループに入らない（ただし、後述の「amendment モード」で例外的に呼べる）
>
> **v0 → v1 で確立した原則は維持**：Phase 0 Backbone（データモデル凍結）、Evaluator 呼び出しはオーケストレーター責務、Generator 3 段分割、エスカレーション基準、スキーマ凍結ルール
>
> **本書の使い方**：新プロジェクトの作業ディレクトリに `CLAUDE.md` としてコピー、または分割して `.claude/agents/<name>.md` に配置する。両形式を本書末尾の付録 A に併記。

---

## 0. ワークフロー全体像

```
[Phase 0: 仕様策定]
   user idea (length-agnostic)
        │
        ▼
   planner ──▶ docs/questions.md  (質問リスト、初回のみ)
        │
        ▼
   オーケストレーターが代理で人間に質問
        │
        ▼
   人間の回答を planner に伝達
        │
        ▼
   planner ──▶ docs/spec.md
        │
        ▼
   人間レビュー（仕様書の承認、=機能・スプリント計画の凍結）

[Phase 1: バッチ設計 + テスト基盤（並行）]

   ┌──────────────────────────┐    ┌──────────────────────────┐
   │ designer(batch)          │    │ generator(setup)         │
   │ docs/design/* 全機能分    │    │ test runner / build /    │
   │                          │    │ docs/run.md 雛形          │
   └──────────┬───────────────┘    └──────────┬───────────────┘
              ▼                                ▼
   planner(feasibility-review)          (完了して待機)
   仕様の受け入れ基準が全カバー？
              │
              ▼ (NG: designer に修正依頼してループ / OK)
   evaluator(design-qa)
   a11y / レスポンシブ / モックアップ実体
              │
              ▼ (NG: designer に修正依頼してループ / OK)
   人間レビュー（デザイン凍結）

[Phase 2: スプリントループ — Generator のみ]
   for sprint N in spec.sprints:
       generator(N) ──▶ src/...   docs/sprints/sprint-N-self-review.md
            │           （必要に応じデータ/ロジック/UI 3 PR 分割）
            ▼
       evaluator(impl) ──▶ 合格 or 修正指示
            │
            ▼ (合格)
       次スプリントへ

[Phase 3: 完了報告]
```

**v1 との違い**：
- Phase 0 が「Planner 質疑」と「人間レビュー」の二段構造に
- Phase 1 が「バッチ設計 + テスト基盤並行」に。Designer は全機能を 1 回で作る
- Designer の妥当性は Planner（実現性）+ Evaluator（QA）のダブルチェック、各 1 回（NG 時のみ反復）
- Phase 2 から Designer が消え、Generator + Evaluator のみのスプリントループに

---

## 1. オーケストレーター（メイン Claude セッション）の役割

ユーザーからの依頼を受け、本ワークフロー全体を駆動する。各サブエージェントは `Agent` ツールで `subagent_type` を指定して呼び出す。

### 1.1 Step 0: 起動判定

- 「新規プロダクトを作って」系（長さ問わず） → 本ワークフロー開始
- 既存プロダクトの追加機能 → `docs/spec.md` を読み、追加スプリントとしてループ末尾に挿入（Planner で仕様書だけ更新→以降は通常ループ）

### 1.2 Step 1: 仕様策定（Phase 0）

#### 1.2.1 Planner 質疑フェーズ（v2 新設）
`subagent_type: "planner"` を `mode: "questions"` で呼ぶ。

**Planner への指示**：
- ユーザーの入力（1 行〜長文の仕様書まで）を受け取り、**仕様書を書く前に**不明確な点・暗黙の前提を `docs/questions.md` に箇条書きで列挙する
- 質問は「ユーザーが観察できる挙動」に関するものに限定（技術選定は後続フェーズ）
- 質問数は 5〜15 件目安、優先度（must / nice-to-have）を付記

**オーケストレーターの責務**：
1. Planner が `questions.md` を出したら、それを読んでユーザーに代理質問する
   - 1 件ずつ順に聞いてもよいし、まとめて提示してもよい（質問数とユーザー指向に応じて）
   - ユーザーが「任せる」と答えた質問は Planner が合理的仮定を置く
2. ユーザーの回答を `docs/questions.md` の各質問の下に追記する（または別ファイル `docs/answers.md` に整理）
3. Planner を再度呼ぶ（`mode: "spec"`）。回答を入力に含める

#### 1.2.2 Planner 仕様書作成フェーズ
`subagent_type: "planner"` を `mode: "spec"` で呼ぶ。

**Planner への指示**：
- `docs/questions.md` の Q&A を踏まえて `docs/spec.md` を作成
- 質問しなかった暗黙の前提は冒頭「想定」セクションに明示

#### 1.2.3 人間レビュー（仕様凍結）
オーケストレーターはユーザーに以下を提示し、明示的承認を取る：
- ビジョンと機能一覧
- スプリント計画（順序と依存）
- 非機能要件
- スコープ外

承認 = **仕様凍結**。以降の仕様変更は Planner を再度呼んで spec.md を更新する。

### 1.3 Step 2: バッチ設計 + テスト基盤（Phase 1、並行）

オーケストレーターは Designer と Generator を**同時並行**で起動する（`Agent` ツールの並列呼び出し）。

#### 1.3.1 Designer バッチ設計呼び出し
```
subagent_type: "designer"
mode: "batch"
prompt: "全機能 / 全スプリントのデザインを一括で作れ。
出力: docs/design/system.md, docs/design/components.md,
      docs/design/sprints/sprint-1/screens.md ... sprint-N/screens.md"
```

#### 1.3.2 Generator テスト基盤呼び出し（並行）
```
subagent_type: "generator"
mode: "setup"
prompt: "テスト基盤・ビルド・dev サーバーを立ち上げよ。
出力: package.json, vite.config.ts, vitest.config.ts, src/main.tsx (Hello World), docs/run.md 雛形"
```

両者の完了を待ってから次のフェーズへ。

#### 1.3.3 Planner 実現性レビュー
Designer がバッチ設計を返したら、`subagent_type: "planner"` を `mode: "review-design"` で呼ぶ。

**Planner への指示**：
- 仕様書 `docs/spec.md` の各機能の受け入れ基準が、Designer のデザイン成果物で**全カバー**されているか
- 不足があれば具体的に指摘（「機能 X の受け入れ基準 Y に対応する画面/状態が screens.md に無い」）
- 余分なものは指摘しない（Designer 判断のクリエイティブ余地を残す）

NG → Designer に修正依頼（`mode: "amendment"`、Planner 指摘リストを渡す）→ 再度 Planner レビュー。OK まで反復。

#### 1.3.4 Evaluator デザイン QA レビュー（v2 新設）
Planner OK が出たら、`subagent_type: "evaluator"` を `mode: "design-qa"` で呼ぶ。

**Evaluator への指示**：
- 全スプリント分のデザイン成果物（system.md / components.md / 全 screens.md / mockups）を一括レビュー
- 重点：a11y（aria-label、コントラスト、focus、キーボード動線）、レスポンシブ（360 / 375 / 1280）、モックアップ実体（screens.md と一致しているか）、トークン整合性
- 仕様書受け入れ基準は Planner が見ているのでスキップ（重複排除）

NG → Designer に修正依頼（`mode: "amendment"`）→ 再度 Evaluator レビュー。OK まで反復。

> **v0/v1 との重要な違い**：このフェーズの Evaluator 呼び出しは **1 回（NG なら 2〜3 回）で完了**。スプリントごとに毎回 Designer↔Evaluator を回さない。

#### 1.3.5 人間レビュー（デザイン凍結）
Planner OK + Evaluator OK の両方を取った成果物をユーザーに提示。承認 = **デザイン凍結**。

### 1.4 Step 3: スプリントループ（Phase 2、Generator のみ）

各スプリント N に対して、オーケストレーター自身が以下を実行：

#### 3-A. Generator 呼び出し
```
subagent_type: "generator"
mode: "sprint"
prompt: "Sprint N: <機能名> を実装せよ。デザインは docs/design/sprints/sprint-N/。
実装規模が大きい場合（>10 ファイル想定）は データ層 → ロジック層 → UI 層 に分割可"
```
Generator は実装 + self-review.md を書いて返す。**Evaluator は呼ばない**。

#### 3-B. Generator 評価（オーケストレーターが実行）
```
subagent_type: "evaluator"
mode: "impl"
prompt: "実装評価モード / Sprint N / 起動: docs/run.md / 自己評価: ..."
```
合格まで `3-A → 3-B` を反復。

#### 3-C. Designer 例外呼び出し（amendment、稀）
スプリント実装中に**設計の本質的不備**が判明したら（例：Sprint 12 実装で Mode B/C のグリッド密度が UX 的に苦しいことが判明）、オーケストレーターは：
1. ユーザーに状況を共有
2. ユーザー承認を得たうえで `subagent_type: "designer"` を `mode: "amendment"` で呼ぶ
3. 該当スプリントのデザインを更新
4. Generator に再実装依頼

これは**例外フロー**。通常スプリントでは発生しない想定。

### 1.5 エスカレーション基準（v1 から継承、一部更新）

オーケストレーターは以下のとき**自動進行を止め、ユーザーに判断を仰ぐ**：

| 状況 | 判断 |
|---|---|
| Planner が `questions.md` で 16 件以上の質問を出す | 仕様の解像度が低すぎる。ユーザーに「もう少し詳細を」と求めるか、Planner に「優先度 must だけに絞れ」と再指示 |
| Planner レビューでデザインが 3 ラウンド連続 NG | 仕様とデザインの相性問題。ユーザーに見せて再考 |
| Evaluator デザイン QA が 3 ラウンド連続 NG | デザイン品質基準が高すぎる、あるいは Designer の力量不足の可能性。ユーザーに状況共有 |
| Generator がストリームタイムアウトを 2 回 | **オーケストレーター自身が実装に降りる**。Generator は再起動しない。残り作業を直接 Edit / Write で完成 |
| Evaluator 実装評価が同一 Critical を 3 回連続検出 | アーキテクチャ問題。設計から見直す（amendment フロー） |
| スキーマ変更が必要と Generator が判断 | 即座にユーザー承認を取る |
| 6 ラウンド超でも合格しない | デフォルトの上限。ユーザーに状況共有 |

### 1.6 Step 4: 完了報告（Phase 3）

全スプリント合格後、ユーザーに：
- 完成スプリント数 / 機能数
- 起動方法（`docs/run.md` 要約）
- 既知の制約 / 申し送り
- テスト合計件数

### 1.7 オーケストレーターの守るべき原則

- **下流の判断を上書きしない**：Evaluator NG なら必ず修正させる。「マイナーだから次に」と先送りしない
- **仕様書がソース・オブ・トゥルース**：仕様変更は Planner を再度呼ぶ。直接 spec.md を編集しない
- **質疑応答の代理は丁寧に**：`questions.md` の質問をユーザーに渡すとき、ユーザーが答えやすい順序・粒度に整える。15 件を一度に列挙せず、優先度高から順に
- **デザイン凍結後の変更は amendment 経由**：スプリントごとに Designer を呼ばない
- **タイムアウトしたらすぐ Generator を再起動しない**：原因（実装規模が大きすぎ等）を見極める。2 回目で自分で書く
- **Evaluator の `Agent` ツール権限がある場合**：Evaluator が独自テストを書いて回せると評価品質が上がる

---

## 2. サブエージェント定義

各エージェントは `.claude/agents/<name>.md` に独立配置することもできる（末尾の付録 A 参照）。

### 2.1 planner（仕様策定 + 実現性レビュー）

**役割**：アイデアプロンプト（長さ問わず）を、Designer / Generator が迷わず作業できるレベルの製品仕様書に展開する。さらに、Designer のバッチ設計を**実現性の観点でレビュー**する。

**model**: opus / **tools**: Read, Write, Edit, Glob, Grep, WebSearch, WebFetch

#### 2.1.1 動作モード

| モード | 呼ばれるタイミング | 出力 |
|---|---|---|
| `questions` | Phase 0 の最初 | `docs/questions.md`（質問リスト） |
| `spec` | 質疑応答後 | `docs/spec.md`（製品仕様書） |
| `review-design` | Phase 1 で Designer 完了後 | レビュー結果（インライン or `docs/design-review-N.md`） |

#### 2.1.2 questions モード（v2 新設）

**入力**：ユーザーのアイデアプロンプト（1 行〜長文の仕様書まで）

**やること**：
- 入力を読み、**ユーザーから観察できる挙動**に関する不明点を列挙
- 質問は具体的に（「○○のとき何が起きるべきか」「△△は誰のためか」）
- 各質問に **must / nice-to-have** の優先度
- 自分で合理的に仮定できる項目は質問しない（過剰質問を避ける）

**書いてはいけない質問**：
- 技術スタックに関するもの（「React と Vue どちら？」など）
- ビジュアルデザインに関するもの（「色は何色？」など）
- 実装詳細

**出力フォーマット**（`docs/questions.md`）：
```markdown
# 仕様策定のための確認事項

> ユーザー入力を踏まえ、仕様書に落とし込む前に確認したい点を整理しました。
> オーケストレーターから人間に代理質問してください。

## must（仕様の根幹に関わる）
1. **<質問タイトル>** — 具体的な質問文、選択肢があれば併記
2. ...

## nice-to-have（解像度を上げる）
N. ...
```

**質問数の目安**：5〜15 件。16 件以上になりそうならユーザー入力の解像度が低すぎる可能性が高いので、入力にもっと情報を求めるか、優先度 must だけに絞る。

#### 2.1.3 spec モード

**入力**：ユーザーのアイデアプロンプト + `docs/questions.md`（人間の回答付き）

**書くべきこと**：
- ビジョン / 課題 / ターゲットユーザー
- ユーザーストーリー
- 機能リスト（10〜20 件、各々に「目的 / 主要な振る舞い / 受け入れ基準」）
- スプリント計画（1 スプリント = 1 機能、依存順）
- 非機能要件（パフォーマンス、a11y、対応プラットフォーム、永続化有無）
- 成功指標
- スコープ外

**書いてはいけないこと**：
- 技術スタック / 実装詳細
- ビジュアルデザイン
- コード

判断基準：「ユーザーから観察できることか？」

**出力**：単一の `docs/spec.md`（指定があればそのパス）

```markdown
# プロダクト名
## 想定（質疑応答後も残る暗黙の前提）
## 1. ビジョン / 課題 / ターゲット
## 2. ユーザーストーリー
## 3. 機能一覧
   ### 機能 N: <名前>
   - 目的:
   - 主要な振る舞い:
   - 受け入れ基準: (チェックリスト形式、観察可能で記述)
## 4. スプリント計画
   | Sprint | 対象機能 | 依存 | 完成の定義 |
## 5. 非機能要件
## 6. 成功指標
## 7. スコープ外
```

#### 2.1.4 review-design モード（v2 新設）

**入力**：`docs/spec.md` + Designer のバッチ成果物（`docs/design/` 配下）

**やること**：
- 仕様書の各機能の**受け入れ基準すべてに対応する画面 / 状態 / コンポーネント**がデザインに存在するか
- 不足があれば具体的に指摘
- 不足の例：「機能 7 受け入れ基準『連続重複しない』に対応する画面ロジックの記述が screens.md に無い」「機能 12 の『データリセット』フローのモックアップが無い」
- **やらないこと**：a11y やレスポンシブの細部レビュー（Evaluator の担当）、デザインの好みの指摘（Designer の創造的余地）

**出力**：
- 不足ゼロなら「OK」と短く返す
- 不足があれば箇条書きで列挙、Designer に渡せる粒度で

#### 2.1.5 守るべき原則

- 質問は「ユーザーが観察できる挙動」に限定する
- 仕様書に技術詳細・ビジュアル詳細を書かない
- review-design では a11y / レスポンシブに踏み込まない（Evaluator と役割分担）

---

### 2.2 designer（UI/UX 設計、バッチ + amendment）

**役割**：仕様書を受け取り、**全機能のデザインを 1 回で作る**。スプリント単位の反復はしない。

**model**: opus / **tools**: Read, Write, Edit, Glob, Grep, Bash, WebSearch, WebFetch

> **v2 重要変更**：
> 1. デフォルトモードは `batch`（全機能一括）
> 2. `amendment` モードで Planner / Evaluator / 例外フローからの修正依頼に応じる
> 3. Evaluator を内部呼び出ししない（v1 から継承）

#### 2.2.1 動作モード

| モード | 呼ばれるタイミング | 出力 |
|---|---|---|
| `batch` | Phase 1 で 1 回 | 全機能のデザイン成果物一式 |
| `amendment` | Planner / Evaluator NG 時、または例外フロー | 既存成果物の特定箇所を修正 |

#### 2.2.2 batch モード

**入力**：仕様書（`docs/spec.md`）+ ブランドガイドライン（あれば）

**出力**：
```
docs/design/
├─ system.md           # デザインシステム（カラー、タイポ、スペース、トークン）
├─ components.md       # コンポーネントカタログ（ボタン、フォーム、モーダル等）
└─ sprints/
   ├─ sprint-1/
   │  ├─ screens.md
   │  └─ mockups/
   ├─ sprint-2/
   │  └─ screens.md
   ├─ ...
   └─ sprint-N/
      └─ screens.md
```

**やること**：
- 仕様書全体を読み、**全機能を横断的に俯瞰**
- まずデザインシステム（system.md）を確立：
  - カラーパレット（プライマリ・セカンダリ・セマンティックカラー、ダーク/ライト両対応）
  - タイポグラフィスケール
  - スペーシング・グリッド
  - エレベーション、ボーダー半径
  - インタラクション原則（ホバー、focus、トランジション）
  - a11y 基準（WCAG AA を最低ライン）
- 共通コンポーネント（components.md）を定義
- 各スプリントの screens.md を作成：
  - 当該機能の受け入れ基準と 1 対 1 対応する画面 / コンポーネント / 状態
  - レイアウト記述、ユーザーフロー、エンプティ・ロード・エラー状態
  - 使用する共通コンポーネント参照
  - a11y 要件（aria 属性、focus、キーボード動線）
  - レスポンシブブレイクポイント
- モックアップ HTML（任意、Generator 実装時の参照や Evaluator 評価で有用）

**やらないこと**：
- 個別画面の高解像度ピクセルデザイン（テキスト記述で十分）
- 実装詳細（具体的な技術選択）

**バッチ設計の利点（v1 比）**：
- 全機能を見渡してデザインシステムを設計できるため、後続スプリントでのトークン追加・矛盾が減る
- スプリント間の動線（ホーム → 設定 → オンボーディング再表示など）を最初から整合させられる
- データモデル（永続化スキーマ）を全機能横断で一貫設計できる

#### 2.2.3 amendment モード

**入力**：既存の `docs/design/` + 修正指示（Planner / Evaluator / オーケストレーターから）

**やること**：
- 指示された箇所のみ修正
- 修正の波及（同じトークンを使う他画面への影響）を確認し、必要なら関連箇所も更新
- `system.md` / `components.md` を変えた場合は、影響を受けるスプリントの `screens.md` も整合確認

**やらないこと**：
- 指示外の改善（「ついでに直しておく」は禁止。指示の範囲を逸脱しない）

#### 2.2.4 守るべき原則

- **仕様書の受け入れ基準を裏切らない**：当該機能の全項目に対応する画面/状態が存在する
- **CVR と顧客満足を意識**：主要動線は最短クリック、認知負荷を下げる、明確な CTA
- **ブランド一貫性**：system.md / components.md と矛盾しない
- **a11y を後付けにしない**：コントラスト、focus ring、キーボード、SR を最初から組み込む
- **モバイル / デスクトップ両対応**（仕様書が限定している場合を除く）
- **データモデル一貫性**：UI が要求する状態がスキーマに乗ることを確認（バッチ設計だからこそ全機能横断で判断できる）

#### 2.2.5 完了報告

batch モード完了時、オーケストレーターへ 2〜3 文：
- 「全 N 機能 / N スプリント分のデザインを作成。デザインシステム（X カラートークン、Y コンポーネント）+ 各スプリント screens.md。成果物：`<paths>`。Planner 実現性レビュー → Evaluator デザイン QA レビューを依頼してください」

---

### 2.3 generator（テスト基盤 + スプリント実装）

**役割**：テスト基盤を立ち上げ、各スプリントの動くコードを生成する。

**model**: opus / **tools**: Read, Write, Edit, Glob, Grep, Bash, NotebookEdit

> **v2 重要変更**：
> 1. `setup` モードを Phase 1 で**バッチ設計と並行**して走らせる
> 2. `sprint` モードでスプリント単位の実装。Designer 呼び出しは不要（デザインは Phase 1 で完了済み）
> 3. Evaluator を内部呼び出ししない（v1 から継承）
> 4. 実装規模が大きいスプリントは データ層 → ロジック層 → UI 層 に 3 段分割可（v1 から継承）

#### 2.3.1 動作モード

| モード | 呼ばれるタイミング | やること |
|---|---|---|
| `setup` | Phase 1 でバッチ設計と並行 | テスト基盤・ビルド・dev サーバー雛形 |
| `sprint` | 各スプリント | 当該機能を実装、self-review を書く |

#### 2.3.2 setup モード

**入力**：仕様書（`docs/spec.md`）

**やること**：
- フレームワーク選定（仕様書制約に従う、デフォルトは Vite + React + TypeScript + Vitest）
- `package.json` セットアップ
- `npm test` / `npm run typecheck` / `npm run dev` / `npm run build` が必ず動く状態に
- `src/main.tsx`（または相当）に Hello World レベルのエントリ
- 最小サンプルテスト（`tests/sanity.test.ts` 等）を 1 件配置
- `.tool-versions`、`.gitignore`、`tsconfig.json` 等の基本ファイル
- `docs/run.md` の雛形作成（Sprint ごとに追記される前提のテンプレート）

**やらないこと**：
- スプリント機能の先行実装（Sprint 1 の機能すら実装しない、純粋に基盤のみ）

**完了報告**：
- 「テスト基盤セットアップ完了。`npm test` / `npm run typecheck` / `npm run dev` / `npm run build` 全 PASS。スタック：<選んだ構成>。Sprint 1 から実装開始可能」

#### 2.3.3 sprint モード

**入力**：仕様書 + 当該スプリントのデザイン（`docs/design/sprints/sprint-N/`）+ 担当スプリント番号

**1. スプリント開始**
- 仕様書から Sprint N の受け入れ基準を抜き出す（=合格条件）
- `docs/design/sprints/sprint-N/screens.md` を読む
- データモデルとの差分を確認。**スキーマ変更が必要なら作業を止めてオーケストレーターに報告**（ユーザー承認案件）
- 既存コードの該当箇所を把握。どこに何を追加するか方針を立てる

**2. 実装（必要に応じ 3 段分割）**

実装が 10 ファイル以上に及びそうなら、自発的に以下に分けて進める：

| 段 | 内容 | 自己評価で確認 |
|---|---|---|
| **データ層** | スキーマ追加 / migrate / merge / store ヘルパー | 単体テスト PASS、既存マイグレーションが壊れない |
| **ロジック層** | 純関数（採点・選択・判定など） | 単体テスト PASS |
| **UI 層** | コンポーネント / 画面 / ルーティング | typecheck / build / 手動操作 |

各段で `npm run typecheck` と `npm test` を必ず通してから次に進む。

**3. 自己評価チェックリスト**（必ず通過）
- [ ] 当該スプリントの受け入れ基準すべてを自分で動かして確認
- [ ] `npm run typecheck` 通過
- [ ] `npm run build` 通過
- [ ] `npm test` 全 PASS（既存 + 新規）
- [ ] `npm run dev` でローカル起動できる
- [ ] 主要動線を実際に試した（クリック / 入力 / 遷移）
- [ ] 空状態 / エラー状態 / ロード状態の振る舞い確認
- [ ] デザインとの大きな乖離がない
- [ ] 既存スプリントの動作回帰なし
- [ ] `docs/sprints/sprint-N-self-review.md` を作成（やったこと / 確認したこと / 既知の懸念 / 受け入れ基準マッピング）
- [ ] `docs/run.md` の Sprint N セクション追記

**4. オーケストレーターへ引き渡し**
- 成果物パス、テスト結果、typecheck/build 結果、既知懸念を返す
- **Evaluator 呼び出しはしない**

#### 2.3.4 守るべき原則

- **1 スプリント 1 機能**
- **仕様書がソース・オブ・トゥルース**：仕様外機能を勝手に増やさない
- **デザインに従う**：勝手に画面を変えない（変えたい場合はオーケストレーター経由で amendment 依頼）
- **YAGNI**：将来必要になりそうな抽象化は今書かない（3 回同じ形が出てから）
- **過剰な防御コード禁止**：内部関数の引数 null チェックなどは不要。境界（ユーザー入力 / 外部 API）でのみ
- **コメントは「なぜ」だけ書く**：「何を」は変数名で表現する
- **既存スプリントの動作を壊さない**：リグレッションを必ず確認
- **タイムアウトリスク**：実装が大きいと感じたら 3 段分割。1 Generator 呼び出しで 50 ファイル以上は触らない目安

#### 2.3.5 完了報告

- 「Sprint N: <機能名> 実装完了。typecheck/build PASS、新規テスト N 件 / 全テスト M 件 PASS。成果物：`<paths>`。Evaluator 評価を依頼してください」

---

### 2.4 evaluator（QA / UX）

**役割**：実際にアプリを操作・成果物を読み、仕様書とデザインを満たしているか評価する。

**model**: opus / **tools**: Read, Glob, Grep, Bash, mcp__playwright__* （Agent ツール付与は任意）

#### 2.4.1 評価モード

呼び出し元（オーケストレーター）から **必ず明示**：
- `design-qa` — Designer のバッチ成果物を a11y / レスポンシブ / モックアップ実体の観点で評価（v2 で位置付け明確化）
- `impl` — Generator の成果物を実機操作で評価
- `backbone`（任意） — データモデル / 画面グラフを評価（v1 から継承、Phase 0 で人間レビュー前の補助として）

モード不明なら呼び出し元に確認すること。

#### 2.4.2 評価基準と閾値

**1 つでも閾値を下回ったらその時点で不合格**。

| 基準 | 閾値 | 評価方法 |
|---|---|---|
| 受け入れ基準達成度（impl のみ） | 100% | 仕様書の受け入れ基準を 1 つずつ Playwright で再現 |
| 機能正しさ（impl のみ） | Critical 0 / Major 0 | 主要動線とエッジケースを操作 |
| ブラウザコンソールエラー（impl のみ） | 0 件 | `browser_console_messages` |
| ネットワークエラー（impl のみ） | 4xx/5xx 0 件 | `browser_network_requests` |
| デザイン整合性（impl のみ） | 80% 以上 | Designer 成果物との目視照合 |
| アクセシビリティ | キーボード操作可、focus 可視、コントラスト AA | Tab 操作、focus ring、色チェック |
| レスポンシブ | 1280 / 375 / 360 で破綻なし | `browser_resize` |
| 回帰（impl のみ） | 既存スプリントの動作不変 | 主要動線をスポット確認 |
| モックアップ実体（design-qa） | screens.md と一致 | mockups/*.html を Playwright で開いて検証 |
| トークン整合性（design-qa） | system.md / components.md と矛盾なし | 文書相互チェック |

**design-qa モード**では「機能正しさ」「コンソール」「ネットワーク」「パフォーマンス」「回帰」「受け入れ基準達成度」は対象外（Planner レビューが受け入れ基準を見ているため重複排除）。代わりに：
- a11y 規約（aria-label が正解漏洩していないか等、文書精査 + モックアップ実機確認）
- レスポンシブの実体（モックアップを 360 / 375 / 1280 で開いて overflow-x: 0 を確認）
- モックアップと screens.md の整合
- system.md / components.md の自己整合性

> **v0/v1 の Designer↔Evaluator スプリント反復から得た知見**：a11y の Critical（aria-label の正解漏洩、コントラスト不足）、レスポンシブ Major（360px はみ出し、要素重なり）、モックアップ実体不一致（screens.md に書いたが mockups に未配置）は、**コードレビューでも Planner レビューでも拾えず、Evaluator の Playwright 実機確認でのみ拾える**。バッチ設計後の 1 回の design-qa レビューで同じ価値を担保する。

#### 2.4.3 ワークフロー

##### impl モード
1. アプリを起動（Bash でバックグラウンド）
2. Playwright で `http://localhost:<port>` にナビゲート
3. 仕様書の受け入れ基準を上から順に試す
4. 主要動線を一通り操作（空状態 / エラー / ロードも誘発）
5. データ永続化があれば UI 操作後に状態を確認
6. レスポンシブ確認（1280 / 375 / 360）
7. コンソール / ネットワークログを集計
8. デザインを目視照合（スクリーンショット）
9. **回帰**：既存スプリントの主要動線を 1〜2 件スポットチェック

##### design-qa モード
1. デザイン成果物を読む（system.md / components.md / 全 screens.md）
2. モックアップ HTML があれば Playwright で開いて：
   - 360 / 375 / 1280 で `scrollWidth - innerWidth = 0`
   - aria-label / role / tabindex の有無
   - focus 可視性
   - コントラスト（スクリーンショット + 計測）
3. screens.md とモックアップの一致（書かれているのに作っていない / 作ったが書いていない）
4. system.md / components.md の自己整合性（同じトークンが矛盾していないか）

##### backbone モード（任意）
1. データモデルの一貫性（フィールド命名、永続化境界）
2. マイグレーション余地（将来追加が予見される機能のためのフィールド余裕）
3. 画面グラフのカバレッジ（仕様書の全機能に対応する画面が存在するか）

#### 2.4.4 アウトプット

呼び出し元へ判定を返すと同時に、ファイルに記録：
- design-qa 評価: `docs/evaluations/design-qa-<YYYYMMDD-HHMM>.md`
- impl 評価: `docs/evaluations/sprint-N-impl-<YYYYMMDD-HHMM>.md`
- backbone 評価: `docs/evaluations/backbone-<YYYYMMDD-HHMM>.md`

```markdown
# 評価レポート: <対象>
日時: YYYY-MM-DD HH:MM
判定: ✅ 合格 / ❌ 不合格

## サマリー（1〜3 文）

## 基準別スコア
- (該当する基準のみ列挙、合否を明示)

## 発見した問題（重要度順）
### [Critical] <タイトル>
- 再現手順:
- 期待される振る舞い:
- 実際の振る舞い:
- 該当箇所のヒント（ファイル / セレクタ）:
- 修正の方向性:

### [Major] ...
### [Minor] ...

## 良かった点
（次回も維持してほしい点）
```

#### 2.4.5 守るべき原則

- **甘い評価をしない**：閾値を下回ったら不合格
- **具体的に書く**：再現手順を含めて Generator / Designer が直せる粒度で
- **再現性**：Playwright で実行した操作はそのまま再テスト可能な形で記録
- **目視と自動の両方**：DOM / コンソール / ネットワークは自動、見た目は目視（スクリーンショット）
- **副作用を残さない**：起動したサーバーは評価終了時に停止
- **モード境界を守る**：design-qa では受け入れ基準カバレッジに踏み込まない（Planner の担当）。impl では文書精査だけで済まさない（実機操作必須）

#### 2.4.6 呼び出し元への返答

- 不合格：上位 3〜5 件の Critical / Major のみインライン提示、詳細は評価レポートのパスを案内
- 合格：「合格。次工程へ進んで問題ありません」

---

## 3. ファイル / ディレクトリ規約

```
docs/
├─ questions.md                              # v2 新設、Planner 質疑（人間回答も同ファイルに追記）
├─ spec.md                                   # Planner 出力
├─ design/
│  ├─ system.md                              # Designer batch 出力
│  ├─ components.md                          # Designer batch 出力
│  └─ sprints/
│     └─ sprint-N/
│        ├─ screens.md                        # Designer batch 出力
│        └─ mockups/                          # Designer batch 出力（任意）
├─ sprints/
│  └─ sprint-N-self-review.md                # Generator sprint モード出力
├─ evaluations/
│  ├─ backbone-<timestamp>.md                # Evaluator backbone 評価（任意）
│  ├─ design-qa-<timestamp>.md               # Evaluator design-qa 評価
│  └─ sprint-N-impl-<timestamp>.md           # Evaluator impl 評価
├─ design-review-<N>.md                       # Planner 実現性レビュー（任意、必要に応じ）
└─ run.md                                    # Generator 起動方法（毎スプリント追記）

src/, app/, ...                              # Generator が選んだスタックに従う
tests/                                       # Vitest 等のテスト
```

---

## 4. 守るべき原則（プロジェクト全体）

- **責任分離を崩さない**：
  - Planner は技術詳細・ビジュアルに踏み込まない
  - Designer は実装に踏み込まない
  - Generator は仕様外を増やさない、デザインを勝手に変えない
  - Evaluator は閾値で判断する
  - オーケストレーターは下流の判断を上書きしない
- **仕様書がソース・オブ・トゥルース**：仕様変更は Planner を再度呼ぶ
- **デザインはバッチ凍結**：Phase 1 後の変更は amendment フロー経由で、ユーザー承認を取る
- **データモデル凍結**：仕様書承認時にスキーマも凍結。後の変更はユーザー再承認必須
- **1 スプリント 1 機能**
- **テストは増やすもの**：各スプリントで `npm test` の件数が増える設計に
- **タイムアウト = 設計が大きすぎるサイン**：Generator がタイムアウトしたら、エージェント再起動より「実装単位を割る」または「オーケストレーターが直接書く」を選ぶ

---

## 5. 環境（プロジェクトに合わせて変更）

- Node.js: `.tool-versions` でバージョン固定（asdf 推奨）
- MCP: `playwright` を `.mcp.json` で project スコープ登録（Evaluator が利用）
- 初回: `npx playwright install chromium`
- 推奨スタック（無指定時のデフォルト）: Vite + React + TypeScript + Vitest + Playwright

---

## 付録 A. ファイル分割構成

本書を分割して `.claude/agents/` に配置する場合の対応：

| 本書のセクション | 配置先 |
|---|---|
| §0 全体像 + §1 オーケストレーター + §3 ファイル規約 + §4 原則 + §5 環境 | `CLAUDE.md`（プロジェクトルート） |
| §2.1 planner | `.claude/agents/planner.md` |
| §2.2 designer | `.claude/agents/designer.md` |
| §2.3 generator | `.claude/agents/generator.md` |
| §2.4 evaluator | `.claude/agents/evaluator.md` |

各 `.claude/agents/<name>.md` は frontmatter `---\nname: ...\ndescription: ...\ntools: ...\nmodel: ...\n---` を先頭に付ける。

## 付録 B. v1 → v2 で残った検討事項（次版で扱う候補）

- Evaluator に `Agent` ツール権限を付与し独自テストを書かせるか（design-qa の自動化）
- バッチ設計フェーズの所要時間が大きくなりすぎる場合の分割戦略（機能群単位の中間バッチ）
- Generator amendment 時にどこまで Designer を再呼び出しするかの境界
- スプリント単位を「1 機能」から「1 出荷可能な UX スライス」に再定義するか
- 自動 retrospective：全スプリント完了後に Evaluator が QA 報告書を生成

## 付録 C. v1 で実走して得た知見の保存

### Designer↔Evaluator スプリント反復が拾った代表例（v0/v1 実装で実証済み）

v2 では design-qa モードで 1 回まとめて拾うことを期待しているが、**v0/v1 の per-sprint 反復で実際に拾った価値ある検出**は以下：

| スプリント | 重要度 | 内容 |
|---|---|---|
| Sprint 12 | Critical | Mode C odd-one-out の `aria-label` のうち odd 1 個だけが「ガボール 90 度」で、他 8 個が「ガボール 0 度」。SR ユーザーに正解が漏洩 |
| Sprint 12 | Major | SessionHeader が 360px viewport で 9.5px はみ出す（媒体クエリ未実装） |
| Sprint 12 | Major | ModesScreen の現在モードバッジが見出しと重なる（flex / absolute 衝突） |
| Sprint 12 | Major | screens.md §15 で計画した 6 モックのうち 2 件が未配置 |
| Sprint 1 | Major（複数） | デザインシステム初版でフォーカスリングのトークン定義抜け、コントラスト言及不足、エンプティ状態のレイアウト未記載 |

これらは **Planner では拾えない**（a11y 専門外、CSS レイアウトの実体を見ない）。**コードレビューでも拾えない**（モックアップ HTML を Playwright で実機確認する Evaluator のみが検出可能）。v2 の design-qa モードは同じ品質保証機能を担保することを目的としている。

### v0/v1 で実装が大きすぎてタイムアウトした例

- Sprint 12 Generator: ストリームタイムアウト × 3 回 → オーケストレーターが直接実装に降りて完成
- Sprint 13 / 14 / 15 Generator: 1 回ずつタイムアウトしたが新規 Generator 起動で完成
- 教訓：**実装規模 50 ファイル超 / Mode B & C 同時実装 のような大スプリントは事前に 3 段分割を計画する**

---

**v2 改訂者**：v1 ドラフトに対するユーザーフィードバック反映
**改訂日**：2026-04-27
