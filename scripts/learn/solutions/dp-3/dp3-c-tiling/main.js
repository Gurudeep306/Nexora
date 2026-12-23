const [n, m] = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const MOD = 1000000007;
const P = 1 << n;
let cur = new Float64Array(P), nxt = new Float64Array(P);   // values stay below 3 · 10^9
cur[0] = 1;
for (let c = 0; c < m; c++)
  for (let r = 0; r < n; r++) {
    nxt.fill(0);
    const bit = 1 << r;
    for (let p = 0; p < P; p++) {
      const w = cur[p];
      if (!w) continue;
      if (p & bit) { nxt[p ^ bit] = (nxt[p ^ bit] + w) % MOD; continue; }   // already covered
      nxt[p | bit] = (nxt[p | bit] + w) % MOD;                           // lay it flat
      if (r + 1 < n && !(p & bit << 1))
        nxt[p | bit << 1] = (nxt[p | bit << 1] + w) % MOD;               // stand it up
    }
    [cur, nxt] = [nxt, cur];
  }
console.log(String(cur[0]));
