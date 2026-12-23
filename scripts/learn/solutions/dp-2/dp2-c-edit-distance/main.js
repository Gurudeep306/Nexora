const [a, b] = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const n = a.length, m = b.length;
let prev = new Int32Array(m + 1), cur = new Int32Array(m + 1);
for (let j = 0; j <= m; j++) prev[j] = j;                    // insert j letters
for (let i = 1; i <= n; i++) {
  cur[0] = i;                                                // delete i letters
  for (let j = 1; j <= m; j++)
    cur[j] = a[i - 1] === b[j - 1] ? prev[j - 1]             // keep
           : 1 + Math.min(prev[j], cur[j - 1], prev[j - 1]);  // delete, insert, replace
  [prev, cur] = [cur, prev];
}
console.log(prev[m]);
