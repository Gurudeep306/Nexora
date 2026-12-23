const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = t[0], m = t[1];
const need = new Array(n).fill(0);
for (let i = 0; i < m; i++) need[t[3 + 2 * i] - 1] |= 1 << (t[2 + 2 * i] - 1);
const k = t[2 + 2 * m];
const full = (1 << n) - 1;
const bits = (x) => { let c = 0; while (x) { x &= x - 1; c++; } return c; };
const dp = new Int32Array(1 << n).fill(99);
dp[0] = 0;
for (let mask = 0; mask <= full; mask++) {
  if (dp[mask] === 99) continue;
  let avail = 0;
  for (let x = 0; x < n; x++) if (!((mask >> x) & 1) && (need[x] & mask) === need[x]) avail |= 1 << x;
  if (bits(avail) <= k) { // take everything that is free
    if (dp[mask] + 1 < dp[mask | avail]) dp[mask | avail] = dp[mask] + 1;
    continue;
  }
  for (let sub = avail; sub; sub = (sub - 1) & avail) {
    if (bits(sub) === k && dp[mask] + 1 < dp[mask | sub]) dp[mask | sub] = dp[mask] + 1;
  }
}
console.log(dp[full]);
