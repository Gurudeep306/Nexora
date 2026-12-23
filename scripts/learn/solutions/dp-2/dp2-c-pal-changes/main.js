const t = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const s = t[0], k = Number(t[1]);
const n = s.length;
const cost = Array.from({ length: n }, () => new Int32Array(n));
for (let len = 2; len <= n; len++)
  for (let i = 0; i + len - 1 < n; i++) {
    const j = i + len - 1;
    cost[i][j] = (len > 2 ? cost[i + 1][j - 1] : 0) + (s[i] !== s[j] ? 1 : 0);   // mismatched pairs
  }
let best = new Array(n + 1).fill(Infinity);
best[0] = 0;
for (let p = 1; p <= k; p++) {
  const nb = new Array(n + 1).fill(Infinity);
  for (let j = p; j <= n; j++)
    for (let i = p - 1; i < j; i++)                            // last piece s[i..j-1]
      nb[j] = Math.min(nb[j], best[i] + cost[i][j - 1]);
  best = nb;
}
console.log(best[n]);
