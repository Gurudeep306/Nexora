const MOD = 1000000007;
const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = v[0], m = v[1];
const broken = new Uint8Array(n + 1);
for (let i = 0; i < m; i++) broken[v[2 + i]] = 1;
const ways = new Array(n + 1).fill(0);
ways[0] = 1;
for (let i = 1; i <= n; i++) {
  if (broken[i]) continue;             // nobody stands here
  ways[i] = (ways[i - 1] + (i >= 2 ? ways[i - 2] : 0)) % MOD;
}
console.log(ways[n]);
