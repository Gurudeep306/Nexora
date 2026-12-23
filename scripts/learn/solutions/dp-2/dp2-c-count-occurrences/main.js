const [s, t] = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const MOD = 1000000007;
const m = t.length;
const ways = new Array(m + 1).fill(0);
ways[0] = 1;
for (const c of s)
  for (let j = m; j >= 1; j--)                   // downward: this letter is used once
    if (t[j - 1] === c) ways[j] = (ways[j] + ways[j - 1]) % MOD;
console.log(ways[m]);
