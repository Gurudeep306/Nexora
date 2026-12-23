const [a, b] = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const m = b.length;
let prev = new Int32Array(m + 1), cur = new Int32Array(m + 1);
for (let i = 0; i < a.length; i++) {
  const ch = a[i];
  for (let j = 1; j <= m; j++)
    cur[j] = ch === b[j - 1] ? prev[j - 1] + 1 : Math.max(prev[j], cur[j - 1]); // match, or drop one
  [prev, cur] = [cur, prev];
}
console.log(String(prev[m]));
