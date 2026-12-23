const [a, b] = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const n = a.length, m = b.length;
let prev = new Int32Array(m + 1), cur = new Int32Array(m + 1);
for (let i = 1; i <= n; i++) {
  for (let j = 1; j <= m; j++)
    cur[j] = a[i - 1] === b[j - 1] ? prev[j - 1] + 1 : Math.max(prev[j], cur[j - 1]);
  [prev, cur] = [cur, prev];
}
console.log(n + m - prev[m]);          // shared letters are written once
