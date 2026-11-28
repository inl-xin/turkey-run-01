// A small seeded random number generator (mulberry32) plus the handful of helpers the
// world builds with: the same seed gives the same run, which is what makes the
// screenshot scenes repeatable.

export function createRandom(seed) {
  let a = seed | 0;
  return function random() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A float in [min, max) from the given generator. */
export function range(random, min, max) {
  return min + random() * (max - min);
}

/** An integer in [min, max] from the given generator. */
export function rangeInt(random, min, max) {
  return min + Math.floor(random() * (max - min + 1));
}

/** One element of the list, chosen by the generator. */
export function pick(random, list) {
  return list[Math.floor(random() * list.length)];
}
