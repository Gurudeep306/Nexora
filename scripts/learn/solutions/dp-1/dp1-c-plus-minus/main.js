const MOD = 1000000007;
const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = v[0], t = v[1], a = v.slice(2, 2 + n);
const S = a.reduce((s, x) => s + x, 0);
if (Math.abs(t) > S || (S + t) % 2 !== 0) console.log(0);
else {
  const goal = (S + t) / 2;            // the +-numbers must sum to this
  const ways = new Array(goal + 1).fill(0);
  ways[0] = 1;
  for (const x of a) for (let s = goal; s >= x; s--) ways[s] = (ways[s] + ways[s - x]) % MOD;
  console.log(ways[goal]);
}
