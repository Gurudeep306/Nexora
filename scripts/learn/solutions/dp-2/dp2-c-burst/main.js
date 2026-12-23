const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const a = [1, ...v.slice(1, 1 + n), 1];                    // walls worth 1 at both ends
const B = Array.from({ length: n + 2 }, () => new Float64Array(n + 2));
for (let len = 1; len <= n; len++)
  for (let i = 1; i + len - 1 <= n; i++) {
    const j = i + len - 1;
    let best = 0;
    for (let k = i; k <= j; k++)                           // k is burst last
      best = Math.max(best, B[i][k - 1] + a[i - 1] * a[k] * a[j + 1] + B[k + 1][j]);
    B[i][j] = best;
  }
console.log(B[1][n]);
