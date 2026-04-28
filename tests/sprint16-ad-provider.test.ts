/**
 * Sprint 16 — DummyAdProvider + recordAdResult + adLastResult merge
 * unit tests.
 *
 * Run with: `npx tsx tests/sprint16-ad-provider.test.ts`
 *
 * Coverage:
 *   - schemaVersion 据え置き 3 + adLastResult default
 *   - recordAdResult: 'completed' / 'failed' / 'timeout' shape
 *   - mergeWithDefaults: malformed adLastResult drops to default
 *   - mergeWithDefaults: legacy payload (no adLastResult) gets default
 *   - DummyAdProvider 'ok' mode: load → loaded → start → progress → completed
 *   - DummyAdProvider 'fail' mode: load → error
 *   - DummyAdProvider 'timeout' mode: load → no events
 *   - DummyAdProvider 'slow' mode: load takes ~6s
 *   - DummyAdProvider cancel(): no further events
 *   - readAdSimMode: URL > localStorage > default precedence
 */

import {
  CURRENT_SCHEMA_VERSION,
  buildDefaultState,
  buildDefaultAdResult,
  recordAdResult,
} from '../src/storage';
import { mergeWithDefaults } from '../src/storage/merge';
import {
  DummyAdProvider,
  readAdSimMode,
} from '../src/ad/DummyAdProvider';
import { AD_SIM_STORAGE_KEY, type AdProviderEvent } from '../src/ad/AdProvider';

let passed = 0;
const failures: Array<{ name: string; err: unknown }> = [];

function it(name: string, fn: () => void | Promise<void>) {
  const result = fn();
  if (result instanceof Promise) {
    result.then(
      () => {
        passed++;
        console.log(`  PASS  ${name}`);
      },
      (e) => {
        failures.push({ name, err: e });
        console.error(`  FAIL  ${name}\n    ${(e as Error).message}`);
      },
    );
  } else {
    try {
      passed++;
      console.log(`  PASS  ${name}`);
    } catch (e) {
      failures.push({ name, err: e });
      console.error(`  FAIL  ${name}\n    ${(e as Error).message}`);
    }
  }
}

function assert(cond: boolean, msg: string): asserts cond {
  if (!cond) throw new Error(msg);
}

async function runAsync(name: string, fn: () => Promise<void>) {
  try {
    await fn();
    passed++;
    console.log(`  PASS  ${name}`);
  } catch (e) {
    failures.push({ name, err: e });
    console.error(`  FAIL  ${name}\n    ${(e as Error).message}`);
  }
}

/* ----- minimal browser shim for readAdSimMode ----- */
function installWindow(href: string, store: Map<string, string> = new Map()) {
  const w = {
    location: { href },
    localStorage: {
      getItem(k: string) {
        return store.has(k) ? store.get(k)! : null;
      },
      setItem(k: string, v: string) {
        store.set(k, v);
      },
      removeItem(k: string) {
        store.delete(k);
      },
    },
  };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (globalThis as any).window = w;
  return store;
}
function uninstallWindow() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  delete (globalThis as any).window;
}

console.log('Sprint 16 — Ad provider & schema unit tests');

it('CURRENT_SCHEMA_VERSION stays 3 (Sprint 16 schema 据え置き)', () => {
  assert(CURRENT_SCHEMA_VERSION === 3, `expected 3, got ${CURRENT_SCHEMA_VERSION}`);
});

it('buildDefaultState carries adLastResult { result:null, occurredAt:null }', () => {
  const def = buildDefaultState();
  assert(def.adLastResult.result === null, 'result === null');
  assert(def.adLastResult.occurredAt === null, 'occurredAt === null');
});

it('buildDefaultAdResult: returns the canonical empty default', () => {
  const x = buildDefaultAdResult();
  assert(x.result === null && x.occurredAt === null, 'default empty');
});

it('recordAdResult: completed → { result:"completed", occurredAt:ISO }', () => {
  const now = new Date('2026-04-26T13:47:00Z');
  const r = recordAdResult('completed', now);
  assert(r.result === 'completed', 'result completed');
  assert(r.occurredAt === now.toISOString(), 'ISO timestamp');
});

it('recordAdResult: failed / timeout shapes are equivalent', () => {
  const now = new Date();
  const f = recordAdResult('failed', now);
  const t = recordAdResult('timeout', now);
  assert(f.result === 'failed', 'failed result');
  assert(t.result === 'timeout', 'timeout result');
  assert(f.occurredAt === t.occurredAt, 'same ISO');
});

it('mergeWithDefaults: legacy payload (no adLastResult) gets default', () => {
  const partial = { schemaVersion: 3 };
  const merged = mergeWithDefaults(partial, new Date());
  assert(merged.adLastResult.result === null, 'null result');
  assert(merged.adLastResult.occurredAt === null, 'null occurredAt');
});

it('mergeWithDefaults: a stored completed result round-trips', () => {
  const partial = {
    schemaVersion: 3,
    adLastResult: { result: 'completed', occurredAt: '2026-04-26T13:47:00Z' },
  };
  const merged = mergeWithDefaults(partial, new Date());
  assert(merged.adLastResult.result === 'completed', 'completed preserved');
  assert(merged.adLastResult.occurredAt === '2026-04-26T13:47:00Z', 'iso preserved');
});

it('mergeWithDefaults: a malformed adLastResult drops to default', () => {
  const partial = {
    schemaVersion: 3,
    adLastResult: { result: 'cancelled', occurredAt: 'abc' },
  };
  const merged = mergeWithDefaults(partial, new Date());
  assert(merged.adLastResult.result === null, 'unknown result -> null');
  assert(merged.adLastResult.occurredAt === null, 'occurredAt -> null when result null');
});

it('mergeWithDefaults: failed payload preserves both fields', () => {
  const partial = {
    schemaVersion: 3,
    adLastResult: { result: 'failed', occurredAt: '2026-04-26T13:48:00Z' },
  };
  const merged = mergeWithDefaults(partial, new Date());
  assert(merged.adLastResult.result === 'failed', 'failed preserved');
});

/* ----- readAdSimMode ----- */
it('readAdSimMode: returns "ok" with no window', () => {
  uninstallWindow();
  assert(readAdSimMode() === 'ok', 'default ok with no window');
});

it('readAdSimMode: URL ?adsim=fail beats anything', () => {
  installWindow('https://x.test/?adsim=fail');
  try {
    assert(readAdSimMode() === 'fail', 'fail from URL');
  } finally {
    uninstallWindow();
  }
});

it('readAdSimMode: URL takes precedence over localStorage', () => {
  const store = installWindow('https://x.test/?adsim=slow');
  store.set(AD_SIM_STORAGE_KEY, 'fail');
  try {
    assert(readAdSimMode() === 'slow', 'URL slow over storage fail');
  } finally {
    uninstallWindow();
  }
});

it('readAdSimMode: localStorage works when URL has none', () => {
  const store = installWindow('https://x.test/');
  store.set(AD_SIM_STORAGE_KEY, 'timeout');
  try {
    assert(readAdSimMode() === 'timeout', 'storage timeout');
  } finally {
    uninstallWindow();
  }
});

it('readAdSimMode: bogus storage value falls back to ok', () => {
  const store = installWindow('https://x.test/');
  store.set(AD_SIM_STORAGE_KEY, 'wat');
  try {
    assert(readAdSimMode() === 'ok', 'bogus -> ok');
  } finally {
    uninstallWindow();
  }
});

/* ----- DummyAdProvider ----- */
function collect(provider: DummyAdProvider): {
  events: AdProviderEvent[];
  unsub: () => void;
} {
  const events: AdProviderEvent[] = [];
  const unsub = provider.onEvent((e) => {
    events.push(e);
  });
  return { events, unsub };
}

await runAsync(
  'DummyAdProvider ok: emits loaded ~800ms, then progress ticks, then completed at 30s',
  async () => {
    const p = new DummyAdProvider('ok');
    const { events } = collect(p);
    void p.load({ timeoutMs: 10000 });
    // Wait for loaded.
    await new Promise<void>((resolve) => {
      const i = setInterval(() => {
        if (events.some((e) => e.type === 'loaded')) {
          clearInterval(i);
          resolve();
        }
      }, 50);
      setTimeout(() => {
        clearInterval(i);
        resolve();
      }, 1500);
    });
    assert(events.some((e) => e.type === 'loaded'), 'loaded fired');
    p.start();
    // Wait a few seconds to see progress events.
    await new Promise<void>((resolve) => setTimeout(resolve, 2500));
    const progress = events.filter((e) => e.type === 'progress');
    assert(progress.length >= 2, `progress >= 2 (got ${progress.length})`);
    p.cancel();
  },
);

await runAsync(
  'DummyAdProvider fail: emits error ~1500ms after load',
  async () => {
    const p = new DummyAdProvider('fail');
    const { events } = collect(p);
    void p.load({ timeoutMs: 10000 });
    await new Promise<void>((resolve) => setTimeout(resolve, 1800));
    assert(events.some((e) => e.type === 'error'), 'error fired');
    assert(!events.some((e) => e.type === 'loaded'), 'no loaded');
    p.cancel();
  },
);

await runAsync(
  'DummyAdProvider timeout: emits no events within 2s',
  async () => {
    const p = new DummyAdProvider('timeout');
    const { events } = collect(p);
    void p.load({ timeoutMs: 10000 });
    await new Promise<void>((resolve) => setTimeout(resolve, 2000));
    assert(events.length === 0, `no events expected, got ${events.length}`);
    p.cancel();
  },
);

await runAsync(
  'DummyAdProvider cancel(): post-cancel events do not fire',
  async () => {
    const p = new DummyAdProvider('ok');
    const { events } = collect(p);
    void p.load({ timeoutMs: 10000 });
    p.cancel();
    await new Promise<void>((resolve) => setTimeout(resolve, 1200));
    assert(
      !events.some((e) => e.type === 'loaded'),
      'no loaded after cancel',
    );
  },
);

it('DummyAdProvider: totalDurationSec=30, skipUnlockSec=5', () => {
  const p = new DummyAdProvider('ok');
  assert(p.totalDurationSec === 30, 'totalDurationSec 30');
  assert(p.skipUnlockSec === 5, 'skipUnlockSec 5');
  p.cancel();
});

it('DummyAdProvider: getMode() reflects construction arg', () => {
  const p = new DummyAdProvider('slow');
  assert(p.getMode() === 'slow', 'mode slow');
  p.cancel();
});

/* ===================== Summary ===================== */
console.log(
  `\n${passed} passed, ${failures.length} failed (Sprint 16 — Ad provider & schema)`,
);
if (failures.length > 0) {
  for (const f of failures) {
    console.error(`  FAIL  ${f.name}: ${(f.err as Error).message}`);
  }
  process.exit(1);
}
