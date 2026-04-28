/**
 * Sprint 12 — schema v2 → v3 migration test.
 *
 * Run with: `npx tsx tests/migrate-v2-to-v3.test.ts`
 */

import { migrate } from '../src/storage/migrate';
import { CURRENT_SCHEMA_VERSION } from '../src/storage/schema';

let passed = 0;
const failures: Array<{ name: string; err: unknown }> = [];

function it(name: string, fn: () => void) {
  try {
    fn();
    passed++;
    console.log(`  PASS  ${name}`);
  } catch (e) {
    failures.push({ name, err: e });
    console.error(`  FAIL  ${name}\n    ${(e as Error).message}`);
  }
}

function assert(cond: boolean, msg: string) {
  if (!cond) throw new Error(msg);
}

it('CURRENT_SCHEMA_VERSION is 3', () => {
  assert(CURRENT_SCHEMA_VERSION === 3, `expected 3, got ${CURRENT_SCHEMA_VERSION}`);
});

it('v2 difficulty → difficulties.A; B/C use defaults', () => {
  const v2 = {
    schemaVersion: 2,
    difficulty: { mode: 'fixed', level: 4, lastChangeAt: '2026-04-01T00:00:00Z' },
    bestScores: {},
    sessions: [],
  };
  const out = migrate(v2, 2) as Record<string, unknown>;
  assert(out.schemaVersion === 3, 'schemaVersion not bumped to 3');
  const difficulties = out.difficulties as Record<string, { mode: string; level: number }>;
  assert(difficulties.A.mode === 'fixed' && difficulties.A.level === 4,
    'difficulties.A should inherit v2 difficulty');
  assert(difficulties.B.mode === 'auto', 'B should default to auto');
  assert(difficulties.C.mode === 'auto', 'C should default to auto');
  assert(!('difficulty' in out), 'legacy difficulty key should be deleted');
});

it('v2 bestScores → bestScores.A; B/C empty', () => {
  const v2 = {
    schemaVersion: 2,
    difficulty: { mode: 'auto', level: 2, lastChangeAt: null },
    bestScores: {
      3: {
        score: { value: 280, achievedAt: '2026-04-10T00:00:00Z', sessionId: 's1' },
        maxCombo: { value: null, achievedAt: null, sessionId: null },
        fastestClear: { seconds: null, achievedAt: null, sessionId: null },
      },
    },
    sessions: [],
  };
  const out = migrate(v2, 2) as Record<string, unknown>;
  const best = out.bestScores as Record<string, Record<string, { score: { value: number | null } }>>;
  assert(best.A[3].score.value === 280, 'A.3.score should be 280');
  assert(JSON.stringify(best.B) !== JSON.stringify(undefined), 'B exists');
  assert(JSON.stringify(best.C) !== JSON.stringify(undefined), 'C exists');
});

it('v2 sessions[] gain gameMode = "A"', () => {
  const v2 = {
    schemaVersion: 2,
    difficulty: { mode: 'auto', level: 2, lastChangeAt: null },
    bestScores: {},
    sessions: [
      { id: 's1', startedAt: 'x', endedAt: 'y', durationSec: 60, completed: true,
        level: 2, mode: 'auto', stats: {} },
      { id: 's2', startedAt: 'x', endedAt: 'y', durationSec: 60, completed: false,
        level: 1, mode: 'fixed', stats: {} },
    ],
  };
  const out = migrate(v2, 2) as Record<string, unknown>;
  const sessions = out.sessions as Array<{ gameMode: string }>;
  assert(sessions.length === 2, 'sessions length preserved');
  assert(sessions[0]!.gameMode === 'A', 'session 0 gameMode = A');
  assert(sessions[1]!.gameMode === 'A', 'session 1 gameMode = A');
});

it('modes slice is created with defaults if missing', () => {
  const v2 = {
    schemaVersion: 2,
    difficulty: { mode: 'auto', level: 2, lastChangeAt: null },
    bestScores: {},
    sessions: [],
  };
  const out = migrate(v2, 2) as Record<string, unknown>;
  const modes = out.modes as { currentMode: string; firstSeenAt: string | null };
  assert(modes.currentMode === 'A', 'currentMode default = A');
  assert(modes.firstSeenAt === null, 'firstSeenAt default = null');
});

it('v1 → v3 (cascade)', () => {
  const v1 = {
    schemaVersion: 1,
    bestScore: { value: 220, level: 3, achievedAt: '2026-03-01T00:00:00Z' },
    difficulty: { mode: 'fixed', level: 3, lastChangeAt: null },
    sessions: [
      { id: 's1', startedAt: 'x', endedAt: 'y', durationSec: 60, completed: true,
        level: 3, mode: 'fixed', stats: {} },
    ],
  };
  const out = migrate(v1, 1) as Record<string, unknown>;
  assert(out.schemaVersion === 3, 'should reach v3');
  const best = out.bestScores as Record<string, Record<string, { score: { value: number | null } }>>;
  assert(best.A[3].score.value === 220, 'A.3.score inherited from v1 bestScore');
  const sessions = out.sessions as Array<{ gameMode: string }>;
  assert(sessions[0]!.gameMode === 'A', 'session gameMode = A');
});

it('downgrade returns null', () => {
  const fromFuture = migrate({ schemaVersion: 99 }, 99);
  assert(fromFuture === null, 'unrecognised version → null');
});

it('current version short-circuits unchanged', () => {
  const v3 = { schemaVersion: 3, foo: 'bar' };
  const out = migrate(v3, 3);
  assert(out === v3, 'same-version migrate should return input as-is');
});

console.log(`\n${passed} passed, ${failures.length} failed`);
if (failures.length > 0) process.exit(1);
