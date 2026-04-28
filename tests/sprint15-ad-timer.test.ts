/**
 * Sprint 15 — 広告タイマーのフラグ消費 / 開発者モード opt-in 単体テスト。
 *
 * Run with: `npx tsx tests/sprint15-ad-timer.test.ts`
 *
 * カバー範囲：
 * - schemaVersion 据え置き (3)、adTimer フィールド非破壊
 * - bumpAdTimer は Sprint 4 から不変（リグレッション検出）
 * - consumeAdFlag：showAdOnNextLaunch を false に倒す
 * - consumeAdFlag：accumulatedSec / lastResetAt を保持（剰余引き継ぎ）
 * - consumeAdFlag：冪等（false → false 同一参照）
 * - consumeAdFlag：bumpAdTimer + consumeAdFlag の組み合わせで 18 分使用
 *   → 残り 3 分の引き継ぎが破壊されない
 * - mergeWithDefaults：showAdOnNextLaunch === true の payload を拒否しない
 * - devMode opt-in：?dev=1 / localStorage 両対応・disable で両者クリア
 */

import {
  bumpAdTimer,
  consumeAdFlag,
  type StoredAdTimer,
} from '../src/storage';
import {
  buildDefaultState,
  CURRENT_SCHEMA_VERSION,
} from '../src/storage/schema';
import { mergeWithDefaults } from '../src/storage/merge';
import {
  DEV_MODE_STORAGE_KEY,
  disableDevMode,
  isDevModeEnabled,
  persistDevMode,
} from '../src/session/devMode';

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

/* --------------- Minimal browser shim for devMode helpers --------------- */
type StorageShim = {
  data: Map<string, string>;
  getItem(k: string): string | null;
  setItem(k: string, v: string): void;
  removeItem(k: string): void;
};

function makeStorageShim(): StorageShim {
  const data = new Map<string, string>();
  return {
    data,
    getItem(k) {
      return data.has(k) ? (data.get(k) as string) : null;
    },
    setItem(k, v) {
      data.set(k, v);
    },
    removeItem(k) {
      data.delete(k);
    },
  };
}

type WindowShim = {
  location: { href: string };
  localStorage: StorageShim;
  history: {
    replaceState: (state: unknown, title: string, url?: string) => void;
  };
};

function installWindow(href: string): WindowShim {
  const storage = makeStorageShim();
  const w: WindowShim = {
    location: { href },
    localStorage: storage,
    history: {
      replaceState(_state, _title, url) {
        if (typeof url === 'string') {
          // Resolve against the current href to mimic the browser behaviour.
          try {
            const next = new URL(url, w.location.href).toString();
            w.location.href = next;
          } catch {
            w.location.href = url;
          }
        }
      },
    },
  };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (globalThis as any).window = w;
  return w;
}

function uninstallWindow() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  delete (globalThis as any).window;
}

/* ===================== Tests ===================== */

console.log('Sprint 15 — Ad timer & dev-mode unit tests');

it('CURRENT_SCHEMA_VERSION is unchanged at 3 (Sprint 15 schema 据え置き)', () => {
  assert(CURRENT_SCHEMA_VERSION === 3, `expected 3, got ${CURRENT_SCHEMA_VERSION}`);
});

it('buildDefaultState carries the adTimer triple at zero', () => {
  const def = buildDefaultState();
  assert(def.adTimer.accumulatedSec === 0, 'accumulatedSec default 0');
  assert(def.adTimer.showAdOnNextLaunch === false, 'showAdOnNextLaunch default false');
  assert(def.adTimer.lastResetAt === null, 'lastResetAt default null');
});

/* --- bumpAdTimer regression (Sprint 4 contract) --- */

it('bumpAdTimer: under-threshold accumulation does not flip the flag', () => {
  const t0: StoredAdTimer = { accumulatedSec: 0, showAdOnNextLaunch: false, lastResetAt: null };
  const t1 = bumpAdTimer(t0, 60);
  assert(t1.accumulatedSec === 60, 'accumulated 60');
  assert(t1.showAdOnNextLaunch === false, 'flag stays false');
  const t2 = bumpAdTimer(t1, 800);
  assert(t2.accumulatedSec === 860, 'accumulated 860');
  assert(t2.showAdOnNextLaunch === false, 'flag still false (under 900)');
});

it('bumpAdTimer: crossing 900 flips the flag and subtracts 900 (carry-over residue)', () => {
  // 18 minutes of usage (1080 sec) → flag flips with 180 sec residue
  const t0: StoredAdTimer = { accumulatedSec: 600, showAdOnNextLaunch: false, lastResetAt: null };
  const now = new Date('2026-04-26T13:45:00Z');
  const t1 = bumpAdTimer(t0, 480, now); // 600 + 480 = 1080 → 1080-900 = 180
  assert(t1.accumulatedSec === 180, `expected residue 180, got ${t1.accumulatedSec}`);
  assert(t1.showAdOnNextLaunch === true, 'flag flips to true');
  assert(t1.lastResetAt === now.toISOString(), 'lastResetAt is set to now');
});

it('bumpAdTimer: same-launch !show guard prevents re-flagging', () => {
  // Even after the user keeps training another 20 minutes within the same
  // launch, the flag must not "tick" again.
  const t0: StoredAdTimer = { accumulatedSec: 0, showAdOnNextLaunch: false, lastResetAt: null };
  const now = new Date('2026-04-26T13:45:00Z');
  const t1 = bumpAdTimer(t0, 900, now); // exactly 900 → flag on, residue 0
  assert(t1.showAdOnNextLaunch === true, 'flag on after 900');
  assert(t1.accumulatedSec === 0, 'residue 0');
  const t2 = bumpAdTimer(t1, 1200); // another 20 min same launch
  assert(t2.showAdOnNextLaunch === true, 'flag stays on (no re-flag)');
  assert(t2.accumulatedSec === 1200, 'residue accumulates without subtraction');
  // lastResetAt does NOT advance on the second bump (the !show guard
  // skips the reset block).
  assert(t2.lastResetAt === t1.lastResetAt, 'lastResetAt is preserved');
});

/* --- consumeAdFlag --- */

it('consumeAdFlag: flips showAdOnNextLaunch to false', () => {
  const t0: StoredAdTimer = {
    accumulatedSec: 180,
    showAdOnNextLaunch: true,
    lastResetAt: '2026-04-26T13:45:00Z',
  };
  const t1 = consumeAdFlag(t0);
  assert(t1.showAdOnNextLaunch === false, 'flag now false');
});

it('consumeAdFlag: preserves accumulatedSec (carry-over residue)', () => {
  const t0: StoredAdTimer = {
    accumulatedSec: 180, // 3-minute residue from the 18-min usage case
    showAdOnNextLaunch: true,
    lastResetAt: '2026-04-26T13:45:00Z',
  };
  const t1 = consumeAdFlag(t0);
  assert(t1.accumulatedSec === 180, `accumulatedSec preserved (got ${t1.accumulatedSec})`);
});

it('consumeAdFlag: preserves lastResetAt (do not erase audit trail)', () => {
  const ts = '2026-04-26T13:45:00Z';
  const t0: StoredAdTimer = {
    accumulatedSec: 0,
    showAdOnNextLaunch: true,
    lastResetAt: ts,
  };
  const t1 = consumeAdFlag(t0);
  assert(t1.lastResetAt === ts, 'lastResetAt preserved verbatim');
});

it('consumeAdFlag: idempotent — false → false returns the same reference', () => {
  const t0: StoredAdTimer = {
    accumulatedSec: 50,
    showAdOnNextLaunch: false,
    lastResetAt: null,
  };
  const t1 = consumeAdFlag(t0);
  assert(t1 === t0, 'same object reference returned');
  // Apply twice on a true input: second call should also be a no-op
  // (the input was already false after the first call).
  const t2 = consumeAdFlag({ ...t0, showAdOnNextLaunch: true });
  const t3 = consumeAdFlag(t2);
  assert(t2 !== t3 || t3.showAdOnNextLaunch === false, 'second consume on already-false is safe');
  assert(t3.showAdOnNextLaunch === false, 'second consume keeps flag false');
});

it('bumpAdTimer + consumeAdFlag: 18-min usage leaves 3-min residue surviving the consumption', () => {
  // Full path: user trains 18 minutes → bumpAdTimer flips → next launch
  // consumeAdFlag drops the flag → 180 sec residue MUST survive into the
  // next 15-minute counting window.
  const t0: StoredAdTimer = { accumulatedSec: 0, showAdOnNextLaunch: false, lastResetAt: null };
  const now = new Date('2026-04-26T13:45:00Z');
  const afterBump = bumpAdTimer(t0, 1080, now); // 18 min
  assert(afterBump.accumulatedSec === 180, 'residue 180');
  assert(afterBump.showAdOnNextLaunch === true, 'flag on');
  const afterConsume = consumeAdFlag(afterBump);
  assert(afterConsume.accumulatedSec === 180, 'residue 180 survives consume');
  assert(afterConsume.showAdOnNextLaunch === false, 'flag now off');
  assert(afterConsume.lastResetAt === now.toISOString(), 'lastResetAt survives');
  // And the next training session correctly counts on top of the 180s.
  // 180 + 600 = 780 < 900 → flag stays off, no subtraction.
  const next = bumpAdTimer(afterConsume, 600);
  assert(next.accumulatedSec === 780, `expected 780 (180+600), got ${next.accumulatedSec}`);
  assert(next.showAdOnNextLaunch === false, 'flag stays off below threshold');
  // 180 + 721 = 901 → flag flips, residue 1.
  const next2 = bumpAdTimer(afterConsume, 721);
  assert(next2.showAdOnNextLaunch === true, 'second cycle flag flips');
  assert(next2.accumulatedSec === 1, 'second cycle residue 1 sec');
});

/* --- mergeWithDefaults: tolerate showAdOnNextLaunch=true on cold load --- */

it('mergeWithDefaults: a payload with showAdOnNextLaunch=true loads cleanly', () => {
  const partial = {
    schemaVersion: 3,
    adTimer: {
      accumulatedSec: 200,
      showAdOnNextLaunch: true,
      lastResetAt: '2026-04-26T13:45:00Z',
    },
  };
  const merged = mergeWithDefaults(partial, new Date());
  assert(merged.adTimer.showAdOnNextLaunch === true, 'flag preserved');
  assert(merged.adTimer.accumulatedSec === 200, 'residue preserved');
  assert(merged.adTimer.lastResetAt === '2026-04-26T13:45:00Z', 'lastResetAt preserved');
});

it('mergeWithDefaults: ad payload shaped like { -3, true, "..." } sanitises negative residue to 0', () => {
  const partial = {
    schemaVersion: 3,
    adTimer: {
      accumulatedSec: -3, // negative — merge clamps to 0
      showAdOnNextLaunch: true,
      lastResetAt: '2026-04-26T13:45:00Z',
    },
  };
  const merged = mergeWithDefaults(partial, new Date());
  assert(merged.adTimer.accumulatedSec === 0, 'clamped to 0');
  // The flag itself stays true regardless — corruption-tolerant.
  assert(merged.adTimer.showAdOnNextLaunch === true, 'flag preserved');
});

/* --- Dev-mode opt-in --- */

it('isDevModeEnabled: false when neither query nor localStorage carries opt-in', () => {
  const w = installWindow('https://example.com/');
  void w;
  try {
    assert(isDevModeEnabled() === false, 'returns false');
  } finally {
    uninstallWindow();
  }
});

it('isDevModeEnabled: true when ?dev=1 is on the URL', () => {
  installWindow('https://example.com/?dev=1');
  try {
    assert(isDevModeEnabled() === true, '?dev=1 enables');
  } finally {
    uninstallWindow();
  }
});

it('isDevModeEnabled: true when localStorage gq:dev = "1"', () => {
  const w = installWindow('https://example.com/');
  w.localStorage.setItem(DEV_MODE_STORAGE_KEY, '1');
  try {
    assert(isDevModeEnabled() === true, 'localStorage enables');
  } finally {
    uninstallWindow();
  }
});

it('isDevModeEnabled: false when localStorage gq:dev is some other value', () => {
  const w = installWindow('https://example.com/');
  w.localStorage.setItem(DEV_MODE_STORAGE_KEY, 'true'); // wrong value
  try {
    assert(isDevModeEnabled() === false, 'only "1" enables');
  } finally {
    uninstallWindow();
  }
});

it('persistDevMode: writes "1" to localStorage', () => {
  const w = installWindow('https://example.com/');
  try {
    persistDevMode();
    assert(
      w.localStorage.getItem(DEV_MODE_STORAGE_KEY) === '1',
      'localStorage carries "1" after persist',
    );
  } finally {
    uninstallWindow();
  }
});

it('disableDevMode: clears localStorage and strips ?dev=1 from URL', () => {
  const w = installWindow('https://example.com/?dev=1&other=x');
  w.localStorage.setItem(DEV_MODE_STORAGE_KEY, '1');
  try {
    disableDevMode();
    assert(w.localStorage.getItem(DEV_MODE_STORAGE_KEY) === null, 'storage cleared');
    // After disable, isDevModeEnabled should be false (storage gone, URL stripped)
    const u = new URL(w.location.href);
    assert(!u.searchParams.has('dev'), 'dev query stripped');
    assert(u.searchParams.get('other') === 'x', 'other query preserved');
    assert(isDevModeEnabled() === false, 'isDevModeEnabled() now false');
  } finally {
    uninstallWindow();
  }
});

it('disableDevMode: idempotent on a fresh URL with no opt-in markers', () => {
  installWindow('https://example.com/');
  try {
    disableDevMode(); // should not throw
    assert(isDevModeEnabled() === false, 'still false');
  } finally {
    uninstallWindow();
  }
});

/* ===================== Summary ===================== */

console.log(
  `\n${passed} passed, ${failures.length} failed (Sprint 15 — Ad timer & dev-mode)`,
);
if (failures.length > 0) {
  for (const f of failures) {
    console.error(`  FAIL  ${f.name}: ${(f.err as Error).message}`);
  }
  process.exit(1);
}
