const [a, b] = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const n = a.length, m = b.length;
let prev = new Int32Array(m + 1), cur = new Int32Array(m + 1), best = 0;
for (let i = 1; i <= n; i++) {
  for (let j = 1; j <= m; j++) {
    cur[j] = a[i - 1] === b[j - 1] ? prev[j - 1] + 1 : 0;   // extend or break the run
    if (cur[j] > best) best = cur[j];
  }
  [prev, cur] = [cur, prev];
}
console.log(best);
