const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const pre = [0];
for (let i = 0; i < n; i++) pre.push(pre[i] + v[1 + i]);
const C = Array.from({ length: n + 1 }, () => new Float64Array(n + 1));   // keys i..j-1
for (let len = 1; len <= n; len++)
  for (let i = 0; i + len <= n; i++) {
    const j = i + len;
    let best = Infinity;
    for (let r = i; r < j; r++) best = Math.min(best, C[i][r] + C[r + 1][j]);   // root r
    C[i][j] = best + pre[j] - pre[i];              // every search in the range meets the root
  }
console.log(C[0][n]);
