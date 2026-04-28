/**
 * Sprint 12 — mode B (神経衰弱) and mode C (仲間はずれ) game logic tests.
 *
 * Run with: `npx tsx tests/mode-bc.test.ts`
 */

import {
  MODE_B_CARDS_PER_ROUND,
  MODE_B_PAIRS_PER_ROUND,
  buildModeBRound,
  computeModeBScore,
  flipBackPending,
  tapModeBCard,
} from '../src/modes/modeB';
import {
  MODE_C_PATCHES_PER_ROUND,
  buildModeCRound,
  computeModeCScore,
  tapModeCPatch,
} from '../src/modes/modeC';
import type { Rng } from '../src/session/rng';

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

/** Deterministic RNG for repeatable tests. */
function seedRng(seed: number): Rng {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// ── Mode B ─────────────────────────────────────────────────────────────────

it('Mode B: round has 16 cards / 8 pairs', () => {
  const round = buildModeBRound(1, seedRng(1));
  assert(round.cards.length === MODE_B_CARDS_PER_ROUND, 'card count = 16');
  assert(round.remainingPairs === MODE_B_PAIRS_PER_ROUND, 'pairs = 8');
  // Every pairId appears exactly twice.
  const counts = new Map<number, number>();
  for (const c of round.cards) counts.set(c.pairId, (counts.get(c.pairId) ?? 0) + 1);
  for (const [, n] of counts) assert(n === 2, 'each pair has exactly 2 cards');
});

it('Mode B: matching pair → matched outcome, mismatch → flip back', () => {
  const round = buildModeBRound(1, seedRng(7));
  // Find two cards with the same pairId.
  const first = round.cards[0]!;
  const sibling = round.cards.find((c) => c.id !== first.id && c.pairId === first.pairId)!;
  const r1 = tapModeBCard(round, first.id);
  assert(r1.outcome === 'reveal', 'first reveal');
  const r2 = tapModeBCard(r1.next, sibling.id);
  assert(r2.outcome === 'matched', 'matching pair → matched');
  assert(r2.next.remainingPairs === MODE_B_PAIRS_PER_ROUND - 1, 'remainingPairs decremented');
});

it('Mode B: tap on already-matched card → noop', () => {
  const round = buildModeBRound(1, seedRng(7));
  const first = round.cards[0]!;
  const sibling = round.cards.find((c) => c.id !== first.id && c.pairId === first.pairId)!;
  const r2 = tapModeBCard(tapModeBCard(round, first.id).next, sibling.id);
  // Both are now matched. Tapping either should be a noop.
  const r3 = tapModeBCard(r2.next, first.id);
  assert(r3.outcome === 'noop', 'tap on matched card = noop');
});

it('Mode B: flipBackPending unflips pending cards', () => {
  const round = buildModeBRound(1, seedRng(7));
  const first = round.cards[0]!;
  const non = round.cards.find((c) => c.pairId !== first.pairId)!;
  const r1 = tapModeBCard(round, first.id);
  const r2 = tapModeBCard(r1.next, non.id);
  assert(r2.outcome === 'mismatch', 'mismatch detected');
  const flipped = flipBackPending(r2.next);
  assert(flipped.pending.length === 0, 'pending cleared');
  assert(flipped.cards.find((c) => c.id === first.id)!.faceUp === false, 'first flipped down');
});

it('Mode B: score = pairs*10 + combo*5', () => {
  assert(computeModeBScore({ pairsMatched: 0, maxCombo: 0 }) === 0, '0/0 = 0');
  assert(computeModeBScore({ pairsMatched: 8, maxCombo: 8 }) === 120, '8/8 = 120');
  assert(computeModeBScore({ pairsMatched: 5, maxCombo: 3 }) === 65, '5/3 = 65');
});

// ── Mode C ─────────────────────────────────────────────────────────────────

it('Mode C: round has 9 patches with exactly 1 odd', () => {
  const round = buildModeCRound(1, 2, seedRng(1));
  assert(round.patches.length === MODE_C_PATCHES_PER_ROUND, 'patches = 9');
  const odd = round.patches.filter((p) => p.isOdd);
  assert(odd.length === 1, 'exactly one odd patch');
  assert(round.oddIndex === round.patches.findIndex((p) => p.isOdd), 'oddIndex matches');
});

it('Mode C: tap odd → correct, tap normal → incorrect', () => {
  const round = buildModeCRound(1, 1, seedRng(3));
  const odd = round.patches.find((p) => p.isOdd)!;
  const normal = round.patches.find((p) => !p.isOdd)!;
  assert(tapModeCPatch(round, odd.id) === 'correct', 'odd tap = correct');
  assert(tapModeCPatch(round, normal.id) === 'incorrect', 'normal tap = incorrect');
});

it('Mode C: difficulty mapping — Lv 5 has same orientation but finer cycles', () => {
  const round = buildModeCRound(1, 5, seedRng(5));
  const odd = round.patches.find((p) => p.isOdd)!;
  assert(odd.angleDeg === round.baseAngle, 'Lv 5 odd shares orientation');
  assert(odd.cyclesOverride !== null && odd.cyclesOverride > round.baseCycles,
    'Lv 5 odd has finer cycles');
});

it('Mode C: difficulty mapping — Lv 1-2 odd is 45° off', () => {
  const round = buildModeCRound(1, 2, seedRng(11));
  const odd = round.patches.find((p) => p.isOdd)!;
  const diff = (odd.angleDeg - round.baseAngle + 180) % 180;
  assert(diff === 45 || diff === 135, `expected 45° offset, got ${diff}`);
});

it('Mode C: score = rounds*20 + combo*5', () => {
  assert(computeModeCScore({ roundsCleared: 0, maxCombo: 0 }) === 0, '0/0 = 0');
  assert(computeModeCScore({ roundsCleared: 5, maxCombo: 5 }) === 125, '5/5 = 125');
  assert(computeModeCScore({ roundsCleared: 10, maxCombo: 4 }) === 220, '10/4 = 220');
});

console.log(`\n${passed} passed, ${failures.length} failed`);
if (failures.length > 0) process.exit(1);
