const t = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const s = t[0], k = Number(t[1]);
const words = new Set(t.slice(2, 2 + k));
const lens = [...new Set([...words].map(w => w.length))].sort((a, b) => a - b);
const n = s.length;
const can = new Uint8Array(n + 1);
can[0] = 1;                                         // empty prefix
for (let j = 1; j <= n; j++)
  for (const L of lens) {
    if (L > j) break;
    if (can[j - L] && words.has(s.slice(j - L, j))) { can[j] = 1; break; }   // last word
  }
console.log(can[n] ? 'YES' : 'NO');
