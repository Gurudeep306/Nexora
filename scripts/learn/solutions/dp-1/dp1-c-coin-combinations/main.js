const MOD = 1000000007;
const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const k = v[0], x = v[1];
const ways = new Array(x + 1).fill(0);
ways[0] = 1;
for (let i = 0; i < k; i++) {          // coins outside: each combination once
  const c = v[2 + i];
  for (let a = c; a <= x; a++) ways[a] = (ways[a] + ways[a - c]) % MOD;
}
console.log(ways[x]);
