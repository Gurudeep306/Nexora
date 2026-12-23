const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
const c = [];
for (let i = 0; i < n; i++) c.push(data.slice(1 + i * n, 1 + (i + 1) * n));
const FULL = 1 << n;
const best = new Float64Array(FULL).fill(Infinity);
const pop = new Uint8Array(FULL);
for (let S = 1; S < FULL; S++) pop[S] = pop[S >> 1] + (S & 1);
best[0] = 0;
for (let S = 1; S < FULL; S++) {
  if (pop[S] & 1) continue;
  const i = 31 - Math.clz32(S & -S);                    // the lowest student needs a partner
  for (let j = i + 1; j < n; j++)
    if (S >> j & 1) {
      const v = best[S ^ (1 << i) ^ (1 << j)] + c[i][j];
      if (v < best[S]) best[S] = v;
    }
}
console.log(String(best[FULL - 1]));
