const t = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const MOD = 1000000007;
const s = t[0], k = Number(t[1]);
const words = new Set(t.slice(2, 2 + k));
const lens = [...new Set([...words].map(w => w.length))].sort((a, b) => a - b);
const n = s.length;
const ways = new Array(n + 1).fill(0);
ways[0] = 1;
for (let j = 1; j <= n; j++)
  for (const L of lens) {
    if (L > j) break;
    if (words.has(s.slice(j - L, j))) ways[j] = (ways[j] + ways[j - L]) % MOD;   // last word
  }
console.log(ways[n]);
