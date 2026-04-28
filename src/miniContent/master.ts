/**
 * Sprint 11 — mini content master data.
 *
 * Categories per spec §機能 7:
 *   - knowledge : 目と視覚の科学雑学
 *   - history   : ガボール図形の歴史・由来
 *   - quote     : 偉人の名言（視覚 / 継続 / 健康）
 *   - story     : 連載ストーリー（章 1..N、Completed のみ）
 *
 * Body length is capped at ~80 characters so the Training-side
 * MicroContentInline (80px tall, 2 lines) renders cleanly. See
 * docs/design/sprints/sprint-11/screens.md §4.1.
 *
 * Stories MUST have a contiguous chapter sequence starting at 1. The
 * runtime calls `assertStoryChaptersContiguous()` once at module load to
 * fail-fast if a future edit accidentally drops a chapter.
 */

export type MiniContentCategory = 'knowledge' | 'history' | 'quote' | 'story';

export type MiniContent = {
  id: string;
  category: MiniContentCategory;
  /** Optional short heading. quote / knowledge may use null. story uses
   *  「第 N 章：xxx」style chapter titles. */
  title: string | null;
  body: string;
  /** Attribution (quote only — name of the person quoted). null for the
   *  other categories. */
  source: string | null;
  /** Chapter index for story entries (1-based, contiguous). Other
   *  categories MUST set this to null. */
  chapter: number | null;
};

/**
 * Master catalogue. Order matters only for `story` (chapter sort), but we
 * keep entries grouped by category for readability.
 *
 * Counts:
 *   knowledge : 8
 *   history   : 4
 *   quote     : 8
 *   story     : 6 chapters
 *   total     : 26
 */
export const MINI_CONTENTS: readonly MiniContent[] = [
  // ── knowledge (8) ────────────────────────────────────────────────────
  {
    id: 'fact-eye-rod-cone',
    category: 'knowledge',
    title: '目の細胞',
    body: '網膜には明るさを感じる桿体と、色を感じる錐体の二種類の視細胞があります。',
    source: null,
    chapter: null,
  },
  {
    id: 'fact-eye-blink',
    category: 'knowledge',
    title: 'まばたき',
    body: 'まばたきは涙で目の表面を整え、視界をリセットする小さなお手入れです。',
    source: null,
    chapter: null,
  },
  {
    id: 'fact-eye-blindspot',
    category: 'knowledge',
    title: '盲点',
    body: '視神経が網膜を通る場所には盲点があり、脳が周りの情報で見事に補っています。',
    source: null,
    chapter: null,
  },
  {
    id: 'fact-eye-saccade',
    category: 'knowledge',
    title: '眼球運動',
    body: '私たちの目は1秒に何度もすばやく動き、断片を脳がつなげて景色を見せています。',
    source: null,
    chapter: null,
  },
  {
    id: 'fact-eye-perception',
    category: 'knowledge',
    title: '見るしくみ',
    body: 'ものを「見る」のは目だけでなく、脳が解釈して初めて景色が立ち上がります。',
    source: null,
    chapter: null,
  },
  {
    id: 'fact-eye-night-vision',
    category: 'knowledge',
    title: '暗順応',
    body: '暗いところに入って数分で見えてくるのは、桿体が感度を高めているからです。',
    source: null,
    chapter: null,
  },
  {
    id: 'fact-eye-blue-light',
    category: 'knowledge',
    title: '光と疲れ',
    body: '近くを長時間見続けると毛様体筋が緊張します。時々遠くを眺めて休ませましょう。',
    source: null,
    chapter: null,
  },
  {
    id: 'fact-eye-tears',
    category: 'knowledge',
    title: '涙の役目',
    body: '涙は油・水・粘液の三層からなり、目の表面の光学性能を保つ役目があります。',
    source: null,
    chapter: null,
  },

  // ── history (4) ──────────────────────────────────────────────────────
  {
    id: 'history-gabor-1971',
    category: 'history',
    title: 'ガボールの起源',
    body: 'ガボール図形は1971年にノーベル物理学賞を受けたデーニス・ガボールに由来します。',
    source: null,
    chapter: null,
  },
  {
    id: 'history-perceptual-learning',
    category: 'history',
    title: '知覚学習',
    body: 'ガボール図形による訓練は知覚学習という分野で長年研究されてきました。',
    source: null,
    chapter: null,
  },
  {
    id: 'history-polat-2012',
    category: 'history',
    title: 'Polat 2012',
    body: '2012年の研究では、週3回の短いガボール訓練で老視の見え方が改善する報告があります。',
    source: null,
    chapter: null,
  },
  {
    id: 'history-spatial-frequency',
    category: 'history',
    title: '縞の細かさ',
    body: 'ガボール図形は縞の細かさと向きを制御でき、訓練の難易度をなめらかに調整できます。',
    source: null,
    chapter: null,
  },

  // ── quote (8) ────────────────────────────────────────────────────────
  {
    id: 'quote-edison-success',
    category: 'quote',
    title: null,
    body: '天才とは1パーセントのひらめきと、99パーセントの努力である。',
    source: 'トーマス・エジソン',
    chapter: null,
  },
  {
    id: 'quote-confucius-stop',
    category: 'quote',
    title: null,
    body: 'どんなにゆっくり進んでも、止まりさえしなければ問題ではない。',
    source: '孔子',
    chapter: null,
  },
  {
    id: 'quote-aristotle-habit',
    category: 'quote',
    title: null,
    body: '私たちは繰り返し行うことの積み重ねである。優秀さとは行為ではなく習慣だ。',
    source: 'アリストテレス',
    chapter: null,
  },
  {
    id: 'quote-darwin-adapt',
    category: 'quote',
    title: null,
    body: '生き残るのは強い者ではなく、変化に最もうまく適応できる者である。',
    source: 'チャールズ・ダーウィン',
    chapter: null,
  },
  {
    id: 'quote-emerson-eye',
    category: 'quote',
    title: null,
    body: '目は心の窓である。澄んだ目は澄んだ世界を映す。',
    source: 'エマーソン',
    chapter: null,
  },
  {
    id: 'quote-jobs-dots',
    category: 'quote',
    title: null,
    body: '点と点は後から振り返って初めてつながる。今は信じて続けるしかない。',
    source: 'スティーブ・ジョブズ',
    chapter: null,
  },
  {
    id: 'quote-helen-sight',
    category: 'quote',
    title: null,
    body: '視力よりも、見ようとする心のほうが大切だと私は学びました。',
    source: 'ヘレン・ケラー',
    chapter: null,
  },
  {
    id: 'quote-lao-journey',
    category: 'quote',
    title: null,
    body: '千里の道も一歩から始まる。',
    source: '老子',
    chapter: null,
  },

  // ── story (6 chapters, contiguous) ───────────────────────────────────
  {
    id: 'story-ch1',
    category: 'story',
    title: '第1章：ぼやけた看板',
    body: '通勤路の小さな書店。看板の文字が、いつからかぼやけて見えるようになっていた。',
    source: null,
    chapter: 1,
  },
  {
    id: 'story-ch2',
    category: 'story',
    title: '第2章：図書館の本',
    body: '図書館で偶然手に取った1冊。「目は脳が見ている」という一節が、ふと胸に残った。',
    source: null,
    chapter: 2,
  },
  {
    id: 'story-ch3',
    category: 'story',
    title: '第3章：朝の習慣',
    body: '出勤前の3分。コーヒーが冷める前に、小さな縞模様と向き合うのが日課になった。',
    source: null,
    chapter: 3,
  },
  {
    id: 'story-ch4',
    category: 'story',
    title: '第4章：気づきの夜',
    body: '夜更けの帰り道。商店街の遠くの看板が、いつもより少しはっきり見えた気がした。',
    source: null,
    chapter: 4,
  },
  {
    id: 'story-ch5',
    category: 'story',
    title: '第5章：誰かに話す',
    body: '友人に「最近、画面の文字が読みやすい」と話した。「続けてるんだね」と笑われた。',
    source: null,
    chapter: 5,
  },
  {
    id: 'story-ch6',
    category: 'story',
    title: '第6章：また明日',
    body: '景色が少しだけ澄んで見える朝。今日の3分も、また自分のペースで始めよう。',
    source: null,
    chapter: 6,
  },
];

/** Total number of story chapters in master data. Computed at module load
 *  and exposed for the MiniContentCard "Ch N / TOTAL" pill. */
export const STORY_TOTAL_CHAPTERS: number = (() => {
  const chapters = MINI_CONTENTS.filter((c) => c.category === 'story').map(
    (c) => c.chapter ?? 0,
  );
  if (chapters.length === 0) return 0;
  return Math.max(...chapters);
})();

/**
 * Fail-fast assertion: story chapters must be contiguous starting at 1.
 * Called at module load (see `assertStoryChaptersAtLoad` below). If this
 * throws, a future edit broke the chapter sequence and Completed-screen
 * story progression would silently skip / freeze.
 */
export function assertStoryChaptersContiguous(
  contents: readonly MiniContent[] = MINI_CONTENTS,
): void {
  const chapters = contents
    .filter((c) => c.category === 'story')
    .map((c) => c.chapter)
    .filter((n): n is number => typeof n === 'number')
    .sort((a, b) => a - b);
  for (let i = 0; i < chapters.length; i++) {
    if (chapters[i] !== i + 1) {
      throw new Error(
        `[GaborQuest miniContent] Story chapters must be contiguous starting at 1. ` +
          `Got: [${chapters.join(', ')}]`,
      );
    }
  }
}

// Run the assertion once at module load. We swallow into console.error
// rather than throwing — a broken chapter sequence shouldn't take down the
// whole app, but it should be very loud in dev.
try {
  assertStoryChaptersContiguous();
} catch (err) {
  // eslint-disable-next-line no-console
  console.error(err);
}

/** Look up a story entry by chapter number. Returns null if not present. */
export function findStoryByChapter(
  chapter: number,
  contents: readonly MiniContent[] = MINI_CONTENTS,
): MiniContent | null {
  if (!Number.isFinite(chapter) || chapter < 1) return null;
  return (
    contents.find((c) => c.category === 'story' && c.chapter === chapter) ??
    null
  );
}

/** Look up any content by id. Used to re-hydrate a recent[] entry into
 *  the structured shape (e.g. for skip-rendering). */
export function findById(
  id: string,
  contents: readonly MiniContent[] = MINI_CONTENTS,
): MiniContent | null {
  return contents.find((c) => c.id === id) ?? null;
}

/**
 * Hard-coded fallback used by §5.4 of the design when the master data is
 * accidentally empty (Generator misconfiguration). The receiving code MUST
 * still render this so the Completed acceptance criterion ("結果画面では
 * 1 件のコンテンツが必ず表示される") is met.
 */
export const FALLBACK_MINI_CONTENT: MiniContent = {
  id: 'fallback-default',
  category: 'knowledge',
  title: '目を大切に',
  body: '今日もお疲れさまでした。少し画面から離れて、遠くを見てみましょう。',
  source: null,
  chapter: null,
};
