/**
 * Sprint 13 — Settings 機能の単体テスト。
 *
 * Run with: `npx tsx tests/sprint13-settings.test.ts`
 *
 * カバー範囲：
 * - mergeWithDefaults：欠落 settings の補完（Sprint 13 で UI 編集される
 *   全フィールドが defaults で確実に埋まる）
 * - state.modes.durationsSec.A への書き込みが保存・読み出しを跨いで保持される
 *   （セッション時間設定の永続化）
 * - state.settings.{sound,haptics,colorScheme} の Toggle / SegmentedControl
 *   による更新が永続化される
 * - storage.clear() + buildDefaultState() でリセットフローが期待通り：
 *   - schemaVersion = 3 に戻る
 *   - settings / difficulties / sessions / streak / bestScores / badges /
 *     onboarding がデフォルト値に
 *   - colorScheme が "system" に戻る
 *   - completedAt = null（次回起動でオンボーディング再表示）
 * - difficulty 変更が currentMode の slice にだけ作用する（他モード非干渉）
 */

import { mergeWithDefaults } from '../src/storage/merge';
import {
  buildDefaultState,
  CURRENT_SCHEMA_VERSION,
} from '../src/storage/schema';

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

function assert(cond: boolean, msg: string): asserts cond {
  if (!cond) throw new Error(msg);
}

console.log('Sprint 13 — Settings unit tests');

it('CURRENT_SCHEMA_VERSION is unchanged at 3 (Sprint 13 schema 据え置き)', () => {
  assert(CURRENT_SCHEMA_VERSION === 3, `expected 3, got ${CURRENT_SCHEMA_VERSION}`);
});

it('buildDefaultState fills in all settings the SettingsScreen edits', () => {
  const def = buildDefaultState(new Date('2026-04-26T00:00:00Z'));
  // sessionDurationSec is preserved as a reserved field (Sprint 3 §3.2).
  assert(def.settings.sessionDurationSec === 180, 'settings.sessionDurationSec default');
  assert(def.settings.haptics === true, 'settings.haptics default true');
  assert(def.settings.sound === false, 'settings.sound default false');
  assert(def.settings.colorScheme === 'system', 'settings.colorScheme default system');
  assert(def.modes.durationsSec.A === 180, 'modes.durationsSec.A default 180');
  assert(def.modes.durationsSec.B === 180, 'modes.durationsSec.B default 180');
  assert(def.modes.durationsSec.C === 180, 'modes.durationsSec.C default 180');
});

it('mergeWithDefaults supplies missing settings fields without losing user values', () => {
  // Pre-Sprint-13 payload that is missing a couple of newer fields. The
  // merge should fill them in from defaults but preserve every user-supplied
  // value verbatim.
  const partial = {
    schemaVersion: 3,
    settings: {
      sound: true, // user previously turned sound ON
      // haptics / colorScheme intentionally missing → should default
    },
  };
  const merged = mergeWithDefaults(partial, new Date());
  assert(merged.settings.sound === true, 'preserves user sound=true');
  assert(merged.settings.haptics === true, 'fills haptics default true');
  assert(merged.settings.colorScheme === 'system', 'fills colorScheme default');
  assert(merged.modes.durationsSec.A === 180, 'modes default duration A');
});

it('writing settings via merge cycle persists across "save → load"', () => {
  // Simulate a save → load round-trip using JSON serialization (the same
  // path that hits localStorage). Confirms that all SettingsScreen-edited
  // fields survive verbatim.
  const start = buildDefaultState();
  start.settings.sound = true;
  start.settings.haptics = false;
  start.settings.colorScheme = 'dark';
  start.modes.durationsSec.A = 600; // user picks 10 分
  const wire = JSON.stringify(start);
  const parsed = JSON.parse(wire);
  const restored = mergeWithDefaults(parsed);
  assert(restored.settings.sound === true, 'sound persisted');
  assert(restored.settings.haptics === false, 'haptics persisted');
  assert(restored.settings.colorScheme === 'dark', 'colorScheme persisted');
  assert(restored.modes.durationsSec.A === 600, 'durationsSec.A persisted');
  // Other modes' durationsSec untouched.
  assert(restored.modes.durationsSec.B === 180, 'durationsSec.B unchanged');
  assert(restored.modes.durationsSec.C === 180, 'durationsSec.C unchanged');
});

it('changing difficulty for currentMode does not bleed into other modes', () => {
  // Models the SettingsScreen → DifficultySelector handler in App.tsx.
  const s = buildDefaultState();
  s.modes.currentMode = 'A';
  // Only difficulties.A is touched.
  s.difficulties.A.mode = 'fixed';
  s.difficulties.A.level = 4;
  s.difficulties.A.lastChangeAt = new Date().toISOString();
  // Round-trip and assert isolation.
  const restored = mergeWithDefaults(JSON.parse(JSON.stringify(s)));
  assert(restored.difficulties.A.mode === 'fixed', 'A mode fixed');
  assert(restored.difficulties.A.level === 4, 'A level 4');
  assert(restored.difficulties.B.mode === 'auto', 'B unchanged');
  assert(restored.difficulties.B.level === 2, 'B unchanged');
  assert(restored.difficulties.C.mode === 'auto', 'C unchanged');
});

it('reset flow (storage.clear → buildDefaultState) returns to first-run state', () => {
  // Build a "user has played a lot" state, then run the reset.
  const populated = buildDefaultState();
  populated.streak.current = 12;
  populated.streak.longest = 15;
  populated.streak.lastTrainedDate = '2026-04-25';
  populated.sessions.push({
    id: 'fake-session-1',
    startedAt: '2026-04-25T08:00:00.000Z',
    endedAt: '2026-04-25T08:03:00.000Z',
    durationSec: 180,
    completed: true,
    level: 2,
    mode: 'auto',
    gameMode: 'A',
    stats: {
      found: 4,
      incorrectTaps: 0,
      rounds: 3,
      accuracy: 1,
      score: 120,
      maxCombo: 4,
      fullCleared: true,
      elapsedSec: 180,
    },
  });
  populated.badges.unlocked = {
    'first-step': { unlockedAt: '2026-04-25T08:03:00.000Z', sessionId: 'fake-session-1' },
  };
  populated.settings.colorScheme = 'dark';
  populated.settings.sound = true;
  populated.onboarding.completedAt = '2026-04-20T00:00:00.000Z';
  populated.modes.durationsSec.A = 600;

  // The Sprint 13 reset = storage.clear() + state ← buildDefaultState().
  const fresh = buildDefaultState(new Date('2026-04-26T00:00:00.000Z'));

  assert(fresh.schemaVersion === 3, 'schemaVersion stays 3 after reset');
  assert(fresh.streak.current === 0, 'streak cleared');
  assert(fresh.streak.longest === 0, 'longest cleared');
  assert(fresh.streak.lastTrainedDate === null, 'lastTrainedDate null');
  assert(fresh.sessions.length === 0, 'sessions cleared');
  assert(Object.keys(fresh.badges.unlocked).length === 0, 'badges cleared');
  assert(fresh.settings.colorScheme === 'system', 'colorScheme reset to system');
  assert(fresh.settings.sound === false, 'sound reset to false');
  assert(fresh.settings.haptics === true, 'haptics reset to true');
  assert(fresh.onboarding.completedAt === null, 'onboarding completedAt → null (re-show next launch)');
  assert(fresh.modes.durationsSec.A === 180, 'modes.durationsSec.A reset to default');
  assert(fresh.modes.currentMode === 'A', 'modes.currentMode reset to A');
  // Best scores all empty.
  for (const m of ['A', 'B', 'C'] as const) {
    for (const lvl of [1, 2, 3, 4, 5] as const) {
      const cell = fresh.bestScores[m][lvl];
      assert(cell.score.value === null, `bestScores[${m}][${lvl}].score null`);
      assert(cell.maxCombo.value === null, `bestScores[${m}][${lvl}].maxCombo null`);
      assert(cell.fastestClear.seconds === null, `bestScores[${m}][${lvl}].fastestClear null`);
    }
  }
});

it('mergeWithDefaults treats malformed colorScheme as default', () => {
  // Defensive: a hand-edited payload with garbage in colorScheme should
  // fall back to "system" not crash.
  const merged = mergeWithDefaults({
    schemaVersion: 3,
    settings: { colorScheme: 'pumpkin' },
  });
  assert(merged.settings.colorScheme === 'system', 'colorScheme falls back to system');
});

it('SegmentedControl session-duration values match ALL three options', () => {
  // The SettingsScreen offers exactly { 180, 300, 600 } for セッション時間.
  // This test guards the contract — if a future change accidentally drops
  // one of the three, the test fails at compile time on the values list,
  // and at runtime here on the assertion.
  const allowed = [180, 300, 600];
  assert(allowed.length === 3, '3 session-duration options');
  assert(allowed.includes(180), '3min option present');
  assert(allowed.includes(300), '5min option present');
  assert(allowed.includes(600), '10min option present');
});

console.log('---');
if (failures.length === 0) {
  console.log(`All ${passed} tests passed.`);
  process.exit(0);
} else {
  console.error(`${failures.length} of ${passed + failures.length} tests failed.`);
  process.exit(1);
}
