const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], k = v[1];
const a = Float64Array.from(v.slice(2, 2 + n)).sort();
let seen = 0, ans = 'NONE';
for (let i = 0; i < n; i++) {
  if (i > 0 && a[i] === a[i - 1]) continue;
  if (++seen === k) { ans = String(a[i]); break; }
}
console.log(ans);
