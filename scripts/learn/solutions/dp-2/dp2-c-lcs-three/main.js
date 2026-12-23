const [a, b, c] = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const n = a.length, m = b.length, r = c.length;
const grid = () => Array.from({ length: m + 1 }, () => new Int32Array(r + 1));
let prev = grid();
for (let i = 1; i <= n; i++) {
  const cur = grid();
  for (let j = 1; j <= m; j++)
    for (let k = 1; k <= r; k++)
      if (a[i - 1] === b[j - 1] && b[j - 1] === c[k - 1])
        cur[j][k] = prev[j - 1][k - 1] + 1;                          // all three used
      else
        cur[j][k] = Math.max(prev[j][k], cur[j - 1][k], cur[j][k - 1]); // drop one
  prev = cur;
}
console.log(prev[m][r]);
