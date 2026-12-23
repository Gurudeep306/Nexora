const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = t[0], m = t[1];
const need = new Array(n).fill(0);
for (let i = 0; i < m; i++) need[t[3 + 2 * i] - 1] |= 1 << (t[2 + 2 * i] - 1); // u before v
const dp = new Array(1 << n).fill(0n);
dp[0] = 1n;
for (let mask = 0; mask < 1 << n; mask++) {
  const ways = dp[mask];
  if (ways === 0n) continue;
  for (let x = 0; x < n; x++) {
    if (!((mask >> x) & 1) && (need[x] & mask) === need[x]) dp[mask | (1 << x)] += ways; // place x next
  }
}
console.log(dp[(1 << n) - 1].toString());
