/**
 * Tiny seedable PRNG (mulberry32). Used to shuffle patch arrangements so that
 * automated tests can pin a seed if needed; production simply seeds with
 * `Date.now()`.
 *
 * No external dependency needed — keeps the bundle small and deterministic
 * across browsers.
 */

export type Rng = () => number;

export function mulberry32(seed: number): Rng {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** In-place Fisher-Yates shuffle using the supplied Rng. Returns the same array. */
export function shuffle<T>(array: T[], rng: Rng): T[] {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

/** Pick a uniformly random element from `array`. Caller guarantees length > 0. */
export function pick<T>(array: readonly T[], rng: Rng): T {
  return array[Math.floor(rng() * array.length)] as T;
}
