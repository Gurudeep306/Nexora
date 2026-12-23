const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0], amt = data[1];
const MOD = 1000000007;
const ways = new Array(amt + 1).fill(0);
ways[0] = 1; // pay nothing
for (let i = 0; i < n; i++) {
  const v = data[2 + i]; // coins outside: each combination counted once
  for (let x = v; x <= amt; x++) ways[x] = (ways[x] + ways[x - v]) % MOD; // upwards: reuse allowed
}
console.log(String(ways[amt]));
