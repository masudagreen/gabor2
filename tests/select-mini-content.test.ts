/**
 * Sprint 11 — selection logic tests for mini contents.
 *
 * Run with `npx tsx tests/select-mini-content.test.ts`. No external test
 * runner — we keep this in line with tests/evaluate-badges.test.ts for
 * Sprint 10. Each test asserts and prints PASS/FAIL.
 */

import {
  MINI_CONTENTS,
  STORY_TOTAL_CHAPTERS,
  assertStoryChaptersContiguous,
  findStoryByChapter,
  type MiniContent,
} from '../src/miniContent/master';
import {
  RECENT_LIMIT,
  getNextStoryChapter,
  isFinalStoryChapter,
  pickForCompleted,
  pickForCompletedTopLevel,
  pickForTraining,
  pushRecent,
  shouldAdvanceStory,
} from '../src/miniContent/select';

let pass = 0;
let fail = 0;
function ok(name: string, cond: boolean, detail?: string) {
  if (cond) {
    pass++;
    // eslint-disable-next-line no-console
    console.log(`  PASS  ${name}`);
  } else {
    fail++;
    // eslint-disable-next-line no-console
    console.error(`  FAIL  ${name}${detail ? ' — ' + detail : ''}`);
  }
}

// ── master data sanity ─────────────────────────────────────────────────
{
  assertStoryChaptersContiguous();
  ok('master data: story chapters are contiguous starting at 1', true);
  const counts: Record<string, number> = {};
  for (const c of MINI_CONTENTS) counts[c.category] = (counts[c.category] ?? 0) + 1;
  ok(
    'master data: knowledge >= 8',
    (counts.knowledge ?? 0) >= 8,
    `got ${counts.knowledge}`,
  );
  ok(
    'master data: history >= 4',
    (counts.history ?? 0) >= 4,
    `got ${counts.history}`,
  );
  ok(
    'master data: quote >= 8',
    (counts.quote ?? 0) >= 8,
    `got ${counts.quote}`,
  );
  ok(
    'master data: story >= 6',
    (counts.story ?? 0) >= 6,
    `got ${counts.story}`,
  );
  ok(
    'master data: total >= 26',
    MINI_CONTENTS.length >= 26,
    `got ${MINI_CONTENTS.length}`,
  );
  // body length cap
  let tooLong = 0;
  for (const c of MINI_CONTENTS) if (c.body.length > 100) tooLong++;
  ok('master data: bodies stay under 100 chars', tooLong === 0);
}

// ── pickForTraining: respects sessionShown ─────────────────────────────
{
  // Picking with sessionShown filled with all knowledge + history + quote ids should return null
  const trainingPool = MINI_CONTENTS.filter(
    (c) => c.category !== 'story',
  ).map((c) => c.id);
  const picked = pickForTraining({
    miniContent: { recent: [], storyChapter: 0, lastShownAt: null },
    sessionShown: trainingPool, // all training-eligible ids exhausted
  });
  // §4.4 row 2 fallback allows within-session repeats when nothing else is left.
  ok(
    'pickForTraining: returns SOMETHING when session-shown exhausts pool',
    picked !== null,
  );
}

// ── pickForTraining: never returns story ───────────────────────────────
{
  let storyHit = false;
  // Run 100 picks with no constraints; no story should ever be returned.
  for (let i = 0; i < 100; i++) {
    const p = pickForTraining({
      miniContent: { recent: [], storyChapter: 0, lastShownAt: null },
      sessionShown: [],
    });
    if (p && p.category === 'story') {
      storyHit = true;
      break;
    }
  }
  ok('pickForTraining: never returns category=story', !storyHit);
}

// ── pickForCompleted: no-repeat within session ─────────────────────────
{
  // Simulate: training shows id 'fact-eye-rod-cone'. Completed should not
  // pick the same id.
  const id = 'fact-eye-rod-cone';
  let collision = false;
  for (let i = 0; i < 200; i++) {
    const p = pickForCompleted({
      miniContent: { recent: [], storyChapter: 0, lastShownAt: null },
      sessionShown: [id],
    });
    if (p.id === id) {
      collision = true;
      break;
    }
  }
  ok('pickForCompleted: never repeats sessionShown id (no-repeat rule)', !collision);
}

// ── pickForCompleted: prefers content not in `recent` ─────────────────
{
  // Block all but one id via recent. Completed should land on the unblocked id.
  const allTrainingPoolIds = MINI_CONTENTS.filter(
    (c) => c.category !== 'story',
  ).map((c) => c.id);
  const excluded = allTrainingPoolIds.slice(0, allTrainingPoolIds.length - 1);
  const expected = allTrainingPoolIds[allTrainingPoolIds.length - 1]!;
  const picks = new Set<string>();
  for (let i = 0; i < 30; i++) {
    const p = pickForCompleted({
      miniContent: { recent: excluded, storyChapter: 0, lastShownAt: null },
      sessionShown: [],
    });
    picks.add(p.id);
  }
  // The "preferred" set has only one element, so every pick must be `expected`.
  ok(
    'pickForCompleted: prefers ids not in recent[]',
    picks.size === 1 && picks.has(expected),
    `picks=${[...picks].join(',')}`,
  );
}

// ── pickForCompleted: fallback content when pool empty ─────────────────
{
  const p = pickForCompleted({
    miniContent: { recent: [], storyChapter: 0, lastShownAt: null },
    sessionShown: [],
    pool: [], // forcefully empty
  });
  ok(
    'pickForCompleted: returns FALLBACK_MINI_CONTENT when pool empty',
    p.id === 'fallback-default',
  );
}

// ── pushRecent: FIFO with cap ─────────────────────────────────────────
{
  let r: readonly string[] = [];
  for (let i = 0; i < 12; i++) r = pushRecent(r, `id-${i}`);
  ok('pushRecent: caps at RECENT_LIMIT', r.length === RECENT_LIMIT);
  ok('pushRecent: keeps the most recent ids', r[r.length - 1] === 'id-11');
  ok(
    'pushRecent: drops oldest first',
    !r.includes('id-0') && !r.includes('id-3'),
  );
}

// ── shouldAdvanceStory ────────────────────────────────────────────────
{
  // ch=0, completedSessionsBefore<3 → false
  const a = shouldAdvanceStory({
    miniContent: { recent: [], storyChapter: 0, lastShownAt: null },
    completedSessionsBefore: 0,
    isAborted: false,
  });
  ok('shouldAdvanceStory: ch=0, sessions<3 → false', a === false);

  const b = shouldAdvanceStory({
    miniContent: { recent: [], storyChapter: 0, lastShownAt: null },
    completedSessionsBefore: 3,
    isAborted: false,
  });
  ok('shouldAdvanceStory: ch=0, sessions>=3 → true', b === true);

  // aborted always false
  const c = shouldAdvanceStory({
    miniContent: { recent: [], storyChapter: 0, lastShownAt: null },
    completedSessionsBefore: 100,
    isAborted: true,
  });
  ok('shouldAdvanceStory: aborted → false', c === false);

  // already finished
  const d = shouldAdvanceStory({
    miniContent: {
      recent: [],
      storyChapter: STORY_TOTAL_CHAPTERS,
      lastShownAt: null,
    },
    completedSessionsBefore: 100,
    isAborted: false,
  });
  ok('shouldAdvanceStory: ch>=TOTAL → false', d === false);

  // 1/3 chance: with deterministic rng we can pin both branches
  const eTrue = shouldAdvanceStory({
    miniContent: { recent: [], storyChapter: 1, lastShownAt: null },
    completedSessionsBefore: 5,
    isAborted: false,
    rng: () => 0.0, // < 1/3
  });
  ok('shouldAdvanceStory: rng=0 → true', eTrue === true);
  const eFalse = shouldAdvanceStory({
    miniContent: { recent: [], storyChapter: 1, lastShownAt: null },
    completedSessionsBefore: 5,
    isAborted: false,
    rng: () => 0.99, // > 1/3
  });
  ok('shouldAdvanceStory: rng=0.99 → false', eFalse === false);
}

// ── getNextStoryChapter ──────────────────────────────────────────────
{
  const next = getNextStoryChapter({
    recent: [],
    storyChapter: 1,
    lastShownAt: null,
  });
  ok(
    'getNextStoryChapter: ch=1 → returns ch2',
    (next as MiniContent | null)?.chapter === 2,
  );
  const past = getNextStoryChapter({
    recent: [],
    storyChapter: STORY_TOTAL_CHAPTERS,
    lastShownAt: null,
  });
  ok('getNextStoryChapter: at TOTAL → null', past === null);

  ok(
    'findStoryByChapter: looks up by chapter',
    findStoryByChapter(1)?.id === 'story-ch1',
  );
}

// ── isFinalStoryChapter ──────────────────────────────────────────────
{
  const ch1 = MINI_CONTENTS.find((c) => c.id === 'story-ch1')!;
  const lastId = `story-ch${STORY_TOTAL_CHAPTERS}`;
  const last = MINI_CONTENTS.find((c) => c.id === lastId)!;
  ok('isFinalStoryChapter: ch1 → false', isFinalStoryChapter(ch1) === false);
  ok(
    `isFinalStoryChapter: chapter ${STORY_TOTAL_CHAPTERS} → true`,
    isFinalStoryChapter(last) === true,
  );
}

// ── pickForCompletedTopLevel: integration ────────────────────────────
{
  // ch=0 + 3 completed sessions before + non-aborted → should pick story-ch1.
  const r1 = pickForCompletedTopLevel({
    miniContent: { recent: [], storyChapter: 0, lastShownAt: null },
    sessionShown: [],
    completedSessionsBefore: 3,
    isAborted: false,
  });
  ok(
    'pickForCompletedTopLevel: ch=0 + 3 sessions → ch1 advance',
    r1.storyAdvanced && r1.content.id === 'story-ch1',
  );

  // aborted + ch=0 → never advances → returns regular content
  const r2 = pickForCompletedTopLevel({
    miniContent: { recent: [], storyChapter: 0, lastShownAt: null },
    sessionShown: [],
    completedSessionsBefore: 5,
    isAborted: true,
  });
  ok(
    'pickForCompletedTopLevel: aborted → no story advance',
    r2.storyAdvanced === false && r2.content.category !== 'story',
  );

  // 25-rounds full-saturation simulation: trainingPool exhausted, completed should still pick something.
  const trainingPoolIds = MINI_CONTENTS.filter(
    (c) => c.category !== 'story',
  ).map((c) => c.id);
  const r3 = pickForCompletedTopLevel({
    miniContent: { recent: [], storyChapter: 0, lastShownAt: null },
    sessionShown: trainingPoolIds, // all training-eligible exhausted
    completedSessionsBefore: 0, // ch1 not yet unlocked
    isAborted: false,
  });
  ok(
    'pickForCompletedTopLevel: even with fully-exhausted training pool, returns SOMETHING',
    r3.content !== null,
  );
}

// ── full-session simulation: 3 picks (R2→R3 + R3→R4 Training, then Completed) ──
{
  const ms = MINI_CONTENTS;
  const sessionShown: string[] = [];

  const t1 = pickForTraining({
    miniContent: { recent: [], storyChapter: 0, lastShownAt: null },
    sessionShown,
    pool: ms,
  });
  if (t1) sessionShown.push(t1.id);

  const t2 = pickForTraining({
    miniContent: { recent: [], storyChapter: 0, lastShownAt: null },
    sessionShown,
    pool: ms,
  });
  if (t2) sessionShown.push(t2.id);

  const c = pickForCompleted({
    miniContent: { recent: [], storyChapter: 0, lastShownAt: null },
    sessionShown,
    pool: ms,
  });

  const ids = [t1?.id, t2?.id, c.id].filter(Boolean) as string[];
  const allDifferent = new Set(ids).size === ids.length;
  ok('full-session no-repeat: 3 picks across Training+Completed all differ', allDifferent, `ids=${ids.join(',')}`);
}

// ── final report ─────────────────────────────────────────────────────
console.log('');
console.log(`${pass} passed, ${fail} failed`);
if (fail > 0) process.exit(1);
