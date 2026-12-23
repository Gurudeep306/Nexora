const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], a = v.slice(1);
const D = Array.from({ length: n }, () => new Float64Array(n));
for (let gap = 2; gap < n; gap++)
  for (let i = 0; i + gap < n; i++) {
    const j = i + gap;
    let best = Infinity;
    for (let k = i + 1; k < j; k++)                          // triangle (i, k, j) on side i–j
      best = Math.min(best, D[i][k] + D[k][j] + a[i] * a[k] * a[j]);
    D[i][j] = best;
  }
console.log(D[0][n - 1]);
