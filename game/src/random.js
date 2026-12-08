// A tiny deterministic random-number source so screenshot scenes play out the same
// way every time. The match itself uses Math.random; only the staged ?shot= scenes
// draw from here, so a screenshot can be reproduced exactly.
export function makeSeededRandom(seed) {
  let state = (seed >>> 0) || 1;
  return function next() {
    // xorshift32: cheap, deterministic, good enough for cosmetic jitter.
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    return state / 4294967296;
  };
}

export function pickInRange(rand, low, high) {
  return low + rand() * (high - low);
}
