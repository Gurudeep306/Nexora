const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], d = v.slice(1);
const C = Array.from({ length: n + 2 }, () => new Float64Array(n + 2));
for (let len = 2; len <= n; len++)
  for (let i = 1; i + len - 1 <= n; i++) {
    const j = i + len - 1;
    let best = Infinity;
    for (let k = i; k < j; k++)                                  // the last multiplication
      best = Math.min(best, C[i][k] + C[k + 1][j] + d[i - 1] * d[k] * d[j]);
    C[i][j] = best;
  }
console.log(C[1][n]);
