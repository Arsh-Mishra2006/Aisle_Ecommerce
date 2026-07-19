/**
 * Small deterministic PRNG (mulberry32) so the generated product catalog is
 * stable across reloads/builds — important since cart/wishlist reference
 * product IDs persisted in localStorage.
 */
export function mulberry32(seed) {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashString(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

export function pick(rng, arr) {
  return arr[Math.floor(rng() * arr.length)];
}

export function pickMany(rng, arr, count) {
  const copy = [...arr];
  const result = [];
  for (let i = 0; i < count && copy.length; i += 1) {
    const idx = Math.floor(rng() * copy.length);
    result.push(copy.splice(idx, 1)[0]);
  }
  return result;
}

export function round2(n) {
  return Math.round(n * 100) / 100;
}
