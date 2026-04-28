/**
 * Sprint 11 — pure selection logic for mini contents.
 *
 * Mirrors docs/design/sprints/sprint-11/screens.md §4 / §6 verbatim:
 *   - "trainingMix" pool      = knowledge + history + quote (story excluded)
 *   - "completed" pool        = knowledge + history + quote (story handled
 *                               via shouldAdvanceStory + getNextStoryChapter)
 *   - sessionShown            = in-memory record of every id displayed in
 *                               the current session (Training and Completed
 *                               share it, so the same id never repeats inside
 *                               one session)
 *   - miniContent.recent      = persisted FIFO of the last 8 ids that were
 *                               actually shown on Completed (the durable
 *                               anchor; Training pickings do NOT push here)
 *
 * All exports are pure; the caller (App.tsx) is responsible for storing
 * the result back into persistent state and into its in-memory
 * sessionShown ref.
 */

import {
  FALLBACK_MINI_CONTENT,
  MINI_CONTENTS,
  STORY_TOTAL_CHAPTERS,
  findStoryByChapter,
  type MiniContent,
} from './master';

/** Persisted state slice consumed by the selector. Matches the
 *  `miniContent` field declared in src/storage/schema.ts §StoredMiniContent. */
export type StoredMiniContent = {
  /** FIFO ring buffer of ids shown on Completed (max 8). Sprint 11 does
   *  not push here for Training-side picks. */
  recent: readonly string[];
  /** Highest story chapter the user has read on Completed. 0 = unread. */
  storyChapter: number;
  /** ISO8601 of the last Completed-side display. Sprint 11 does not read
   *  this back, but writes it for future sprints (e.g. "1 日に何回までに
   *  抑える"). null until first display. */
  lastShownAt: string | null;
};

export const RECENT_LIMIT = 8;

/** Random number generator for tests. Defaults to Math.random in prod. */
export type RandomFn = () => number;
const defaultRandom: RandomFn = () => Math.random();

/**
 * Public input for both pickers. We pass primitives instead of the whole
 * persisted state so the selector stays trivially testable.
 */
export type SelectInput = {
  /** Persisted miniContent slice (recent + storyChapter). */
  miniContent: StoredMiniContent;
  /** Ids already shown in the current session (Training + previous picks
   *  in this same session). The caller MUST include both Training and
   *  any earlier Completed picks here. Order does not matter. */
  sessionShown: readonly string[];
  /** Optional override of the master pool — primarily for tests. Defaults
   *  to MINI_CONTENTS. */
  pool?: readonly MiniContent[];
  /** Random source — defaults to Math.random. */
  rng?: RandomFn;
};

/**
 * Pick a Training-side micro content. Pool is (knowledge + history + quote);
 * story is intentionally excluded (see screens.md §3.6). Returns null when
 * no candidate exists, so the caller can simply skip the round-transition
 * micro content (Training-side display is best-effort, not a hard
 * requirement — only Completed has the "必ず 1 件" requirement).
 */
export function pickForTraining(input: SelectInput): MiniContent | null {
  const pool = input.pool ?? MINI_CONTENTS;
  const trainingPool = pool.filter(
    (c) =>
      c.category === 'knowledge' ||
      c.category === 'history' ||
      c.category === 'quote',
  );
  return pickFromPool(trainingPool, input);
}

/**
 * Pick a Completed-side mini content. The pool is the same 3 categories
 * as Training (story is delivered separately via getNextStoryChapter).
 * Falls back to FALLBACK_MINI_CONTENT when the pool yields nothing —
 * this is the last-resort guarantee for the spec's "必ず 1 件".
 *
 * Returns the picked content; the caller decides whether to use this OR
 * the next story chapter (see shouldAdvanceStory).
 */
export function pickForCompleted(input: SelectInput): MiniContent {
  const pool = input.pool ?? MINI_CONTENTS;
  const completedPool = pool.filter(
    (c) =>
      c.category === 'knowledge' ||
      c.category === 'history' ||
      c.category === 'quote',
  );
  const picked = pickFromPool(completedPool, input);
  if (picked !== null) return picked;
  // §4.4: pool truly empty (no master data at all). Surface a console
  // warning so the Generator notices, then fall back to the static one
  // so the screen still shows 1 card.
  // eslint-disable-next-line no-console
  console.warn(
    '[GaborQuest miniContent] Completed pool is empty. Falling back to static content.',
  );
  return FALLBACK_MINI_CONTENT;
}

/** Shared candidate filtering + RNG selection used by both pickers. */
function pickFromPool(
  pool: readonly MiniContent[],
  input: SelectInput,
): MiniContent | null {
  if (pool.length === 0) return null;
  const rng = input.rng ?? defaultRandom;
  const sessionSet = new Set(input.sessionShown);
  const recentSet = new Set(input.miniContent.recent);

  // 1) Strict: must not have appeared in this session.
  const sessionFiltered = pool.filter((c) => !sessionSet.has(c.id));

  // §4.4 row 2 fallback: if the strict filter is empty, allow within-session
  // repeats (extreme case — never expected with 26-item master data).
  let candidates =
    sessionFiltered.length > 0 ? sessionFiltered : pool.slice();

  // 2) Soft: prefer ids not in `recent`, but only if at least one such
  // candidate exists. Otherwise fall back to all candidates.
  const preferred = candidates.filter((c) => !recentSet.has(c.id));
  if (preferred.length > 0) {
    candidates = preferred;
  }

  if (candidates.length === 0) return null;
  const idx = Math.floor(rng() * candidates.length) % candidates.length;
  return candidates[idx] ?? null;
}

/** Append id to a FIFO; drop oldest entries when length exceeds RECENT_LIMIT.
 *  Pure — returns a fresh array. Used after a Completed-side display lands. */
export function pushRecent(
  recent: readonly string[],
  id: string,
): string[] {
  const next = recent.concat(id);
  if (next.length <= RECENT_LIMIT) return next;
  return next.slice(next.length - RECENT_LIMIT);
}

/** Inputs for shouldAdvanceStory. */
export type StoryAdvanceInput = {
  miniContent: StoredMiniContent;
  /** Number of completed (`completed === true`) sessions BEFORE this one. */
  completedSessionsBefore: number;
  /** Whether the just-finished session was aborted. Story does not
   *  advance on aborts (§6.2). */
  isAborted: boolean;
  /** Random source — defaults to Math.random. */
  rng?: RandomFn;
};

/**
 * Decide whether the upcoming Completed display should advance the story
 * (returning the next chapter) or pick a regular knowledge/quote entry.
 *
 * Rules (screens.md §6.2):
 *   - aborted                   → false
 *   - storyChapter >= TOTAL     → false (already finished)
 *   - storyChapter === 0        → completedSessionsBefore >= 3 unlocks ch1
 *                                  (deterministic: probability 1)
 *   - 1 <= storyChapter < TOTAL → 1/3 chance to show next chapter
 */
export function shouldAdvanceStory(input: StoryAdvanceInput): boolean {
  if (input.isAborted) return false;
  const ch = input.miniContent.storyChapter;
  if (ch >= STORY_TOTAL_CHAPTERS) return false;
  if (ch === 0) {
    return input.completedSessionsBefore >= 3;
  }
  const rng = input.rng ?? defaultRandom;
  return rng() < 1 / 3;
}

/** Fetch the next chapter to display. Returns null if there is no next
 *  chapter (e.g. master data missing or already past the final chapter). */
export function getNextStoryChapter(
  miniContent: StoredMiniContent,
): MiniContent | null {
  const next = miniContent.storyChapter + 1;
  return findStoryByChapter(next);
}

/** True iff the supplied content is the final chapter (used by the
 *  MiniContentCard to render "（完）" beneath it). */
export function isFinalStoryChapter(content: MiniContent): boolean {
  if (content.category !== 'story') return false;
  return content.chapter !== null && content.chapter >= STORY_TOTAL_CHAPTERS;
}

/**
 * Top-level Completed selection. Wraps pickForCompleted +
 * shouldAdvanceStory + getNextStoryChapter into a single call so App.tsx
 * doesn't have to reproduce the branching logic. Returns the picked
 * content + a flag indicating whether the story chapter advanced.
 *
 * Always returns a content (the "必ず 1 件" guarantee).
 */
export type CompletedPick = {
  content: MiniContent;
  /** true → Completed displayed a NEW story chapter that consumed
   *  miniContent.storyChapter + 1. The caller MUST persist
   *  storyChapter += 1. */
  storyAdvanced: boolean;
};

export function pickForCompletedTopLevel(
  input: SelectInput & {
    completedSessionsBefore: number;
    isAborted: boolean;
  },
): CompletedPick {
  const advance = shouldAdvanceStory({
    miniContent: input.miniContent,
    completedSessionsBefore: input.completedSessionsBefore,
    isAborted: input.isAborted,
    rng: input.rng,
  });
  if (advance) {
    const next = getNextStoryChapter(input.miniContent);
    if (next !== null) {
      return { content: next, storyAdvanced: true };
    }
    // The shouldAdvance returned true but the chapter was missing — fall
    // through to the regular pick so we still satisfy "必ず 1 件".
  }
  const content = pickForCompleted(input);
  return { content, storyAdvanced: false };
}
