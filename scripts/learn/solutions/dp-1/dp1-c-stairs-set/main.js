const MOD = 1000000007;
const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = v[0], k = v[1];
const steps = v.slice(2, 2 + k);
const ways = new Array(n + 1).fill(0);
ways[0] = 1;
for (let i = 1; i <= n; i++)
  for (const s of steps)
    if (s <= i) ways[i] = (ways[i] + ways[i - s]) % MOD;   // last move was s
console.log(ways[n]);
