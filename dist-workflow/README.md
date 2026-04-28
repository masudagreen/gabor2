# dist-workflow — 多段サブエージェント開発ワークフロー v2 配布用パック

新規プロジェクトに丸ごと持ち込むための配布パックです。`multi-agent-workflow.md` v2 を Claude Code の標準形式に分割しています。

## 使い方

新規プロジェクトの作業ディレクトリ（例 `~/projects/new-app/`）に**このディレクトリの中身をコピー**してください：

```bash
# 例：このパックを ~/projects/new-app/ に展開
cp -r dist-workflow/CLAUDE.md     ~/projects/new-app/
cp -r dist-workflow/.claude        ~/projects/new-app/
```

または rsync で隠しディレクトリ込みで一括コピー：

```bash
rsync -av --exclude=README.md dist-workflow/ ~/projects/new-app/
```

コピー後は `README.md` 自体を持ち込む必要はありません（運用ルールは `CLAUDE.md` 側に書かれているため）。

## 同梱物

```
dist-workflow/
├─ README.md                 # この説明（持ち込み不要）
├─ CLAUDE.md                  # オーケストレーター運用ルール
└─ .claude/
   └─ agents/
      ├─ planner.md
      ├─ designer.md
      ├─ generator.md
      └─ evaluator.md
```

## 配置の意味

- `CLAUDE.md` — Claude Code がプロジェクトのルールとして自動読み込みする
- `.claude/agents/<name>.md` — `subagent_type: "planner"` 等で呼び出せる個別エージェント定義（frontmatter 必須）

両方が揃って初めて多段ワークフローが機能します。1 ファイルにまとめると `subagent_type` 呼び出しが効きません。

## 必要な追加セットアップ（プロジェクト側）

新規プロジェクト先で別途以下を整える：
- `.tool-versions`（Node.js バージョン）
- `.mcp.json`（Playwright MCP の project スコープ登録）
- 初回のみ `npx playwright install chromium`

## 元ドキュメント

統合版は `multi-agent-workflow.md` にあります（編集はこちらで、分割は再生成する運用がおすすめ）。
