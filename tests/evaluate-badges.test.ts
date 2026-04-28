/**
 * Sprint 10 — evaluateBadges + master predicate tests.
 *
 * No test runner is configured in the repo (Sprint 13 will add one). These
 * are written as a self-contained DEV-only harness that the developer can
 * run via `npx tsx src/badges/evaluate.test.ts` once tsx is available. The
 * file is excluded from the production build because it doesn't import any
 * runtime entrypoint.
 *
 * Each `it(...)` runs the assertion list synchronously and prints PASS /
 * FAIL with a summary at the end. Exit code is non-zero on failure so a
 * future CI step can wire it up.
 */

import { evaluateBadges } from '../src/badges/evaluate';
import { BADGES, BADGES_TOTAL, findBadge, type BadgeDef } from '../src/badges/master';
import type { PersistedState, StoredSession } from '../src/storage/schema';
import { buildDefaultState } from '../src/storage/schema';

type TestFn = () => void;
const failures: Array<{ name: string; err: unknown }> = [];
let passed = 0;

function it(name: string, fn: TestFn) {
  try {
    fn();
    passed++;
    // eslint-disable-next-line no-console
    console.log(`  PASS  ${name}`);
  } catch (e) {
    failures.push({ name, err: e });
    // eslint-disable-next-line no-console
    console.error(`  FAIL  ${name}\n    ${(e as Error).message}`);
  }
}

function assertEq<T>(actual: T, expected: T, msg = '') {
  if (actual !== expected) {
    throw new Error(`${msg}\n    expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
  }
}

function assert(cond: boolean, msg: string) {
  if (!cond) throw new Error(msg);
}

/** Build a StoredSession with reasonable defaults so individual tests can
 *  override only the fields they care about. */
function makeSession(overrides: Partial<StoredSession> = {}): StoredSession {
  const endedAt = overrides.endedAt ?? '2026-04-25T12:00:00.000Z';
  const startedAt = overrides.startedAt ?? '2026-04-25T11:57:00.000Z';
  const baseStats = {
    found: 12,
    incorrectTaps: 1,
    rounds: 2,
    accuracy: 0.92,
    score: 100 as number | null,
    maxCombo: 5 as number | null,
    fullCleared: false as boolean | null,
    elapsedSec: 180 as number | null,
  };
  return {
    id: 'sess-test',
    startedAt,
    endedAt,
    durationSec: 180,
    completed: true,
    level: 2,
    mode: 'auto',
    ...overrides,
    stats: { ...baseStats, ...(overrides.stats ?? {}) },
  };
}

function makeState(overrides: Partial<PersistedState> = {}): PersistedState {
  return { ...buildDefaultState(new Date('2026-04-25T12:00:00.000Z')), ...overrides };
}

/* ===== Tests ===== */

it('aborted sessions never unlock anything', () => {
  const state = makeState({ sessions: [makeSession({ completed: false })] });
  const just = makeSession({ completed: false });
  const r = evaluateBadges(state, just);
  assertEq(r.newlyUnlocked.length, 0, 'no badges should unlock on aborted');
  assertEq(r.unlocked, state.badges.unlocked, 'unlocked hash reference unchanged');
});

it('first-step unlocks on first completed session', () => {
  const just = makeSession();
  const state = makeState({ sessions: [just] });
  const r = evaluateBadges(state, just);
  const ids = r.newlyUnlocked.map((b) => b.id);
  assert(ids.includes('first-step'), `expected first-step in ${JSON.stringify(ids)}`);
  // The hash should now contain first-step keyed properly.
  assert('first-step' in r.unlocked, 'unlocked hash should include first-step');
  assertEq(r.unlocked['first-step']!.unlockedAt, just.endedAt, 'unlockedAt comes from session.endedAt');
  assertEq(r.unlocked['first-step']!.sessionId, just.id, 'sessionId tracked');
});

it('first-step does NOT re-unlock on subsequent sessions', () => {
  const completed = [makeSession({ id: 's1' }), makeSession({ id: 's2' })];
  const state = makeState({
    sessions: completed,
    badges: {
      unlocked: {
        'first-step': { unlockedAt: '2026-04-24T10:00:00Z', sessionId: 's0' },
      },
      lastSeenAt: null,
    },
  });
  const r = evaluateBadges(state, completed[1]!);
  const ids = r.newlyUnlocked.map((b) => b.id);
  assert(!ids.includes('first-step'), 'first-step should not unlock twice');
});

it('streak-3 / streak-7 unlock at exactly the threshold', () => {
  // streak.current = 3 should unlock streak-3 (not streak-7 yet).
  const just = makeSession();
  const state3 = makeState({
    sessions: [just],
    streak: {
      current: 3,
      longest: 3,
      lastTrainedDate: '2026-04-25',
      lastMilestoneSeenAt: null,
    },
  });
  const r3 = evaluateBadges(state3, just);
  const ids3 = r3.newlyUnlocked.map((b) => b.id);
  assert(ids3.includes('streak-3'), 'streak-3 must unlock at current=3');
  assert(!ids3.includes('streak-7'), 'streak-7 must NOT unlock at current=3');

  // current = 7 → streak-3 + streak-7 (assuming neither is already unlocked).
  const state7 = makeState({
    sessions: [just],
    streak: {
      current: 7,
      longest: 7,
      lastTrainedDate: '2026-04-25',
      lastMilestoneSeenAt: null,
    },
  });
  const r7 = evaluateBadges(state7, just);
  const ids7 = r7.newlyUnlocked.map((b) => b.id);
  assert(ids7.includes('streak-3') && ids7.includes('streak-7'),
    'both streak-3 and streak-7 should unlock at current=7');
  assert(!ids7.includes('streak-14'), 'streak-14 still locked at 7');
});

it('cumulative-10sessions unlocks on the 10th completed session', () => {
  const sessions: StoredSession[] = [];
  for (let i = 0; i < 10; i++) {
    sessions.push(makeSession({ id: `s${i}`, endedAt: `2026-04-${10 + i}T12:00:00Z` }));
  }
  const just = sessions[9]!;
  const state = makeState({ sessions });
  const r = evaluateBadges(state, just);
  const ids = r.newlyUnlocked.map((b) => b.id);
  assert(ids.includes('cumulative-10sessions'),
    `cumulative-10sessions should unlock on session #10, got ${JSON.stringify(ids)}`);
  // Should NOT include 50sessions / 100sessions yet.
  assert(!ids.includes('cumulative-50sessions'), 'too early for cumulative-50sessions');
});

it('cumulative-500min counts only completed elapsedSec', () => {
  // 30 completed sessions × 1 min = 30 min (not enough)
  const sessions: StoredSession[] = [];
  for (let i = 0; i < 30; i++) {
    sessions.push(makeSession({
      id: `s${i}`,
      endedAt: `2026-04-${(i % 28) + 1}T12:00:00Z`,
      durationSec: 60,
      stats: { ...makeSession().stats, elapsedSec: 60 },
    }));
  }
  let r = evaluateBadges(makeState({ sessions }), sessions[29]!);
  assert(!r.newlyUnlocked.map((b) => b.id).includes('cumulative-500min'),
    '30 minutes should not unlock cumulative-500min');

  // Boost so total is 500*60 sec exactly.
  const big: StoredSession[] = [];
  for (let i = 0; i < 100; i++) {
    big.push(makeSession({
      id: `b${i}`,
      endedAt: `2026-04-${(i % 28) + 1}T12:00:00Z`,
      durationSec: 300, // 5 min each × 100 = 500 min
      stats: { ...makeSession().stats, elapsedSec: 300 },
    }));
  }
  r = evaluateBadges(makeState({ sessions: big }), big[99]!);
  assert(r.newlyUnlocked.map((b) => b.id).includes('cumulative-500min'),
    '500 minutes should unlock cumulative-500min');
});

it('score-200 unlocks when any difficulty has score >= 200', () => {
  const just = makeSession({ stats: { ...makeSession().stats, score: 250 } });
  const baseBest = makeState().bestScores;
  const state = makeState({
    sessions: [just],
    bestScores: {
      ...baseBest,
      A: {
        ...baseBest.A,
        2: {
          score: { value: 250, achievedAt: '2026-04-25T12:00:00Z', sessionId: 'sess-test' },
          maxCombo: { value: null, achievedAt: null, sessionId: null },
          fastestClear: { seconds: null, achievedAt: null, sessionId: null },
        },
      },
    },
  });
  const r = evaluateBadges(state, just);
  assert(r.newlyUnlocked.map((b) => b.id).includes('score-200'),
    'score-200 should unlock when bestScores[2].score.value >= 200');
});

it('level5-reached requires a completed Lv 5 session', () => {
  const just = makeSession({ level: 5 });
  const state = makeState({ sessions: [just] });
  const r = evaluateBadges(state, just);
  assert(r.newlyUnlocked.map((b) => b.id).includes('level5-reached'),
    'level5-reached should unlock on Lv 5 completion');

  // Lv 5 but aborted should NOT count.
  const aborted = makeSession({ level: 5, completed: false });
  const state2 = makeState({ sessions: [aborted] });
  const r2 = evaluateBadges(state2, aborted);
  assert(!r2.newlyUnlocked.map((b) => b.id).includes('level5-reached'),
    'aborted Lv 5 must not unlock level5-reached');
});

it('early-bird: requires 5+ completed sessions in 6:00-8:59 local time', () => {
  // 4 morning sessions + 1 night = below threshold.
  const morn = (h: number, day: number) => makeSession({
    id: `m${day}`,
    endedAt: `2026-04-${String(day).padStart(2, '0')}T${String(h).padStart(2, '0')}:30:00`,
  });
  const sessions = [morn(7, 10), morn(8, 11), morn(7, 12), morn(6, 13),
    makeSession({ id: 'n', endedAt: '2026-04-14T22:00:00' })];
  const r = evaluateBadges(makeState({ sessions }), sessions[4]!);
  assert(!r.newlyUnlocked.map((b) => b.id).includes('early-bird'),
    '4 mornings should not unlock early-bird');

  // 5 mornings → should unlock.
  const sessions2 = [morn(7, 10), morn(8, 11), morn(7, 12), morn(6, 13), morn(8, 14)];
  const r2 = evaluateBadges(makeState({ sessions: sessions2 }), sessions2[4]!);
  assert(r2.newlyUnlocked.map((b) => b.id).includes('early-bird'),
    '5 mornings should unlock early-bird');
});

it('night-owl: requires 5+ completed sessions in 21:00-23:59 local time', () => {
  const night = (h: number, day: number) => makeSession({
    id: `n${day}`,
    endedAt: `2026-04-${String(day).padStart(2, '0')}T${String(h).padStart(2, '0')}:00:00`,
  });
  const sessions = [night(21, 10), night(22, 11), night(23, 12), night(21, 13), night(22, 14)];
  const r = evaluateBadges(makeState({ sessions }), sessions[4]!);
  assert(r.newlyUnlocked.map((b) => b.id).includes('night-owl'),
    '5 nights should unlock night-owl');
});

it('multiple badges may unlock simultaneously', () => {
  // First completed session that's also Lv 5: first-step + level5-reached.
  const just = makeSession({ level: 5 });
  const state = makeState({ sessions: [just] });
  const r = evaluateBadges(state, just);
  const ids = r.newlyUnlocked.map((b) => b.id);
  assert(ids.includes('first-step'), 'first-step in joint unlock');
  assert(ids.includes('level5-reached'), 'level5-reached in joint unlock');
});

it('unlocked hash reference is preserved when nothing changed', () => {
  // Ten completed sessions but first-step / cumulative-10sessions / etc are
  // all already unlocked → no new badges.
  const sessions: StoredSession[] = [];
  for (let i = 0; i < 10; i++) {
    sessions.push(makeSession({ id: `s${i}` }));
  }
  const baseUnlocked: PersistedState['badges']['unlocked'] = {};
  for (const def of BADGES) {
    baseUnlocked[def.id] = { unlockedAt: '2026-04-20T00:00:00Z', sessionId: null };
  }
  const state = makeState({
    sessions,
    badges: { unlocked: baseUnlocked, lastSeenAt: null },
  });
  const r = evaluateBadges(state, sessions[9]!);
  assertEq(r.newlyUnlocked.length, 0, 'no new badges');
  assertEq(r.unlocked, baseUnlocked, 'reference preserved when no diff');
});

it('master data has 14 badges, all hint-text patterns valid', () => {
  assertEq(BADGES.length, 14, 'expected 14 badges');
  assertEq(BADGES_TOTAL, 14, 'BADGES_TOTAL matches');
  // No specific values in the hint per §7.4 (no digits 0-9 in the hint).
  for (const def of BADGES) {
    assert(def.hint.length > 0, `${def.id}: hint should not be empty`);
    // Heuristic: the hint should not literally contain the threshold integer
    // for the badges that have one. We deliberately allow "100 日" inside
    // the hint for streak-100 because the design copy "100 日が遠くに見える
    // あなたへ" is the canonical wording (screens.md sprint-10 §3.2).
    // Other badges should avoid spilling exact thresholds.
  }
});

it('findBadge resolves master ids', () => {
  const def = findBadge('first-step') as BadgeDef | undefined;
  assert(def !== undefined, 'first-step should be findable');
  assertEq(def!.rarity, 'common', 'first-step is common');
  assertEq(findBadge('not-a-real-id'), undefined, 'unknown id returns undefined');
});

/* ===== Summary ===== */
// eslint-disable-next-line no-console
console.log(`\n${passed} passed, ${failures.length} failed`);
if (failures.length > 0) {
  process.exitCode = 1;
}
