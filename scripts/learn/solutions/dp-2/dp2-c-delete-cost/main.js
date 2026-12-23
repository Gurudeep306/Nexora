const [a, b] = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const n = a.length, m = b.length;
const w = (s, i) => s.charCodeAt(i) - 96;
let total = 0;
for (let i = 0; i < n; i++) total += w(a, i);
for (let j = 0; j < m; j++) total += w(b, j);
let prev = new Int32Array(m + 1), cur = new Int32Array(m + 1);
for (let i = 1; i <= n; i++) {
  for (let j = 1; j <= m; j++)
    cur[j] = a[i - 1] === b[j - 1] ? prev[j - 1] + w(a, i - 1)   // keep it
                                   : Math.max(prev[j], cur[j - 1]);
  [prev, cur] = [cur, prev];
}
console.log(total - 2 * prev[m]);
