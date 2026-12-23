const t = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const s = t[0], k = Number(t[1]);
const words = new Set(t.slice(2, 2 + k));
const lens = [...new Set([...words].map(w => w.length))].sort((a, b) => a - b);
const n = s.length, INF = n + 1;
const best = new Int32Array(n + 1).fill(INF);
best[0] = 0;
for (let j = 1; j <= n; j++)
  for (const L of lens) {
    if (L > j) break;
    if (best[j - L] < INF && words.has(s.slice(j - L, j)))   // last word
      best[j] = Math.min(best[j], best[j - L] + 1);
  }
console.log(best[n] < INF ? best[n] : -1);
