// A small seeded RNG (mulberry32) so screenshot scenes replay the same frame
// every time, while live play seeds itself from the clock.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randomSeed() {
  return (Math.random() * 0xffffffff) >>> 0;
}

// Pick a point on a random arena edge, just outside the visible field.
export function edgePoint(rng, arena) {
  const side = Math.floor(rng() * 4);
  const m = 30;
  if (side === 0) return { x: arena.x + rng() * arena.width, y: arena.y - m };
  if (side === 1) return { x: arena.x + rng() * arena.width, y: arena.y + arena.height + m };
  if (side === 2) return { x: arena.x - m, y: arena.y + rng() * arena.height };
  return { x: arena.x + arena.width + m, y: arena.y + rng() * arena.height };
}
