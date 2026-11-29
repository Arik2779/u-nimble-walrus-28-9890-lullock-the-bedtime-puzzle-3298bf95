// A small seeded random number generator (mulberry32): the same seed gives the same
// night — the same stars, the same starting offsets — which is what makes the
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

/** Smallest signed difference between two angles, in degrees, in (-180, 180]. */
export function angleDifference(from, to) {
  let d = (to - from) % 360;
  if (d > 180) d -= 360;
  if (d <= -180) d += 360;
  return d;
}

/** `value` wrapped into [0, 360). */
export function wrapAngle(value) {
  const wrapped = value % 360;
  return wrapped < 0 ? wrapped + 360 : wrapped;
}

/** Linear blend of two [r, g, b] colours; `t` is 0 for `a` and 1 for `b`. */
export function mixColour(a, b, t) {
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t),
  ];
}

/** An [r, g, b] colour as a CSS rgb() string, optionally with an alpha. */
export function cssColour(colour, alpha) {
  if (alpha === undefined) return `rgb(${colour[0]}, ${colour[1]}, ${colour[2]})`;
  return `rgba(${colour[0]}, ${colour[1]}, ${colour[2]}, ${alpha})`;
}
