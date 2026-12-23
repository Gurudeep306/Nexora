const MOD = 1000000007;
const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const k = v[0], x = v[1], coins = v.slice(2, 2 + k);
const ways = new Array(x + 1).fill(0);
ways[0] = 1;
for (let a = 1; a <= x; a++)           // amounts outside: any coin can be last
  for (const c of coins)
    if (c <= a) ways[a] = (ways[a] + ways[a - c]) % MOD;
console.log(ways[x]);
