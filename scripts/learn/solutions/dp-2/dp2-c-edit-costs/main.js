const t = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const I = Number(t[0]), D = Number(t[1]), R = Number(t[2]), a = t[3], b = t[4];
const n = a.length, m = b.length;
let prev = new Float64Array(m + 1), cur = new Float64Array(m + 1);
for (let j = 0; j <= m; j++) prev[j] = j * I;
for (let i = 1; i <= n; i++) {
  cur[0] = i * D;
  for (let j = 1; j <= m; j++)
    cur[j] = a[i - 1] === b[j - 1] ? prev[j - 1]
           : Math.min(prev[j] + D, cur[j - 1] + I, prev[j - 1] + R);
  [prev, cur] = [cur, prev];
}
console.log(prev[m]);
