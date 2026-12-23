const MOD = 1000000007;
const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = v[0], t = v[1];
const ways = new Array(t + 1).fill(0);
ways[0] = 1;                           // the empty choice
for (let i = 0; i < n; i++) {
  const x = v[2 + i];
  for (let s = t; s >= x; s--) ways[s] = (ways[s] + ways[s - x]) % MOD;   // without x + with x
}
console.log(ways[t]);
