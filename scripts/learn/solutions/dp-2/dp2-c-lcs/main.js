const [a, b] = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const n = a.length, m = b.length;
let prev = new Int32Array(m + 1), cur = new Int32Array(m + 1);
for (let i = 1; i <= n; i++) {
  cur[0] = 0;
  const c = a.charCodeAt(i - 1);
  for (let j = 1; j <= m; j++)
    cur[j] = c === b.charCodeAt(j - 1) ? prev[j - 1] + 1          // use both letters
                                       : Math.max(prev[j], cur[j - 1]); // drop one
  [prev, cur] = [cur, prev];
}
console.log(prev[m]);
