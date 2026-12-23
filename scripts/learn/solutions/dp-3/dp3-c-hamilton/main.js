const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const MOD = 1000000007n;
const n = data[0], m = data[1];
const cnt = Array.from({ length: n }, () => new Array(n).fill(0));
for (let e = 0; e < m; e++) cnt[data[2 + 2 * e] - 1][data[3 + 2 * e] - 1]++;
if (n === 1) {
  console.log(1);
} else {
  const FULL = 1 << n, last = n - 1;
  const ways = new Float64Array(FULL * n);        // every value stays below 10^9 + 7
  ways[1 * n + 0] = 1;
  for (let S = 1; S < FULL; S += 2) {
    if ((S >> last & 1) && S !== FULL - 1) continue;   // the last city must come last
    for (let j = 0; j < n; j++) {
      const w = ways[S * n + j];
      if (!w) continue;
      for (let k = 1; k < n; k++)
        if (cnt[j][k] && !(S >> k & 1)) {
          const t = (S | 1 << k) * n + k;
          // w · cnt can pass 2^53, so multiply in BigInt
          ways[t] = Number((BigInt(ways[t]) + BigInt(w) * BigInt(cnt[j][k])) % MOD);
        }
    }
  }
  console.log(String(ways[(FULL - 1) * n + last]));
}
