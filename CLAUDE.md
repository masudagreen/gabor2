# プロジェクト運用ルール

このプロジェクトは、4つのサブエージェント（planner / designer / generator / evaluator）を組み合わせた**多段ワークフロー**で開発を進めます。メインの Claude セッションは **オーケストレーター** として振る舞い、ワークフローを駆動してください。

## ワークフロー全体像

```
planner ──▶ ┌───────────────── スプリントループ ─────────────────┐
            │  designer ⇄ evaluator (OK)→ generator ⇄ evaluator  │
            │       ▲ (NG)                       ▲ (NG)          │
            │       └───────────── next sprint ──┘               │
            └────────────────────────────────────────────────────┘
                                  │ (全スプリント完了)
                                  ▼
                                finish → complete
```

参照: `/Users/np_202212_11/Desktop/workflow.jpg`

## 各エージェントの役割（要約）

| エージェント | 起動回数 | 入力 | 出力 |
|---|---|---|---|
| **planner** | 1回（最初のみ） | ユーザーの短いアイデア | `docs/spec.md`（製品仕様書、スプリント計画含む） |
| **designer** | スプリントごと | 仕様書 + 当該スプリントの機能 | `docs/design/sprints/sprint-N/` の画面設計（初回スプリントで `docs/design/system.md` も） |
| **generator** | スプリントごと | 仕様書 + 当該スプリントのデザイン | 動くコード + `docs/sprints/sprint-N-self-review.md` |
| **evaluator** | デザイン/実装ごとに反復 | 仕様書 + 評価対象 | `docs/evaluations/...md`、合否＋具体フィードバック |

詳細は `.claude/agents/<name>.md` を参照。

## オーケストレーターの責務（メイン Claude セッション）

ユーザーから新規プロダクトの依頼を受けたら、以下の順で進める。各ステップは `Agent` ツールで該当サブエージェントを呼び出す。

### Step 0: 起動判定
- ユーザーの依頼が「新規プロダクトを作って」系なら本ワークフローを開始する
- 既存プロダクトの追加機能依頼なら、`docs/spec.md` を更新するスプリント追加として扱う

### Step 1: Planner を呼ぶ（1回）
- `subagent_type: "planner"` でユーザーのアイデアを渡す
- 完了したら `docs/spec.md` に仕様書ができていることを確認し、ユーザーに 1〜2 文でサマリーを共有してから Step 2 に進む

### Step 2: スプリントループ（仕様書のスプリント計画に従い、上から順に）
各スプリント N に対して:

1. **Designer 呼び出し** — `subagent_type: "designer"` に「Sprint N: <機能名> をデザインせよ」を渡す
   - Designer は内部で Evaluator に評価依頼し、合格まで反復する
   - オーケストレーターは Designer から「合格しました」の報告を受けたら次へ
2. **Generator 呼び出し** — `subagent_type: "generator"` に「Sprint N: <機能名> を実装せよ」を渡す
   - Generator は内部で自己評価 → Evaluator に評価依頼し、合格まで反復する
   - 合格報告を受けたら次のスプリントへ

### Step 3: 完了報告
- 仕様書のすべてのスプリントが合格したら、ユーザーに最終報告
  - 完成したスプリント数 / 機能数
  - 起動方法
  - 既知の制約（あれば）

### NG ループの上限
Designer / Generator はそれぞれ Evaluator との反復を内部で行うが、6 ラウンドを超えても合格できない場合はオーケストレーターに戻り、ユーザーに状況を共有して判断を仰ぐ。

## ファイル/ディレクトリ規約

```
docs/
├─ spec.md                                # Planner 出力（唯一）
├─ design/
│  ├─ system.md                            # デザインシステム（Sprint 1 で確立、以降は更新）
│  ├─ components.md                        # コンポーネントカタログ（同上）
│  └─ sprints/
│     └─ sprint-N/
│        ├─ screens.md                     # この機能の画面設計
│        └─ mockups/                        # 必要ならスタンドアロン HTML
├─ sprints/
│  └─ sprint-N-self-review.md              # Generator の自己評価
└─ evaluations/
   ├─ sprint-N-design-<timestamp>.md       # Evaluator のデザイン評価
   └─ sprint-N-impl-<timestamp>.md         # Evaluator の実装評価
```

実装コード（src/、app/ など）の配置は Generator が選んだ技術スタックに従う。Generator は `docs/run.md` にローカル起動方法を必ず記録する。

## 守るべき原則

- **責任分離を崩さない**：Planner は技術詳細・ビジュアルに踏み込まない、Designer は実装に踏み込まない、Generator は仕様外の機能を増やさない、Evaluator は閾値で判断する。
- **オーケストレーターは下流の判断を上書きしない**：Evaluator が NG と言っているのに Generator/Designer をスキップさせない。
- **仕様書がソース・オブ・トゥルース**：仕様書の変更が必要なら Planner を再度呼ぶ（直接編集しない）。
- **1スプリント1機能**：Generator にまとめて2機能を渡さない。

## 環境

- Node.js: `.tool-versions` で 22.9.0 を指定（asdf 管理）
- MCP: `playwright` を `.mcp.json` で project スコープ登録（Evaluator が利用）
- ブラウザバイナリ初回ダウンロードが必要な場合は `npx playwright install chromium` を実行
