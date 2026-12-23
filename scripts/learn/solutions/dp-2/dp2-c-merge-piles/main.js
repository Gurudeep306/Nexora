const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const pre = [0];
for (let i = 0; i < n; i++) pre.push(pre[i] + v[1 + i]);
const C = Array.from({ length: n }, () => new Float64Array(n));
for (let len = 2; len <= n; len++)
  for (let i = 0; i + len - 1 < n; i++) {
    const j = i + len - 1;
    let best = Infinity;
    for (let k = i; k < j; k++) best = Math.min(best, C[i][k] + C[k + 1][j]);   // last merge at k
    C[i][j] = best + pre[j + 1] - pre[i];                                        // costs the whole range
  }
console.log(C[0][n - 1]);
