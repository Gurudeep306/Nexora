const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], k = v[1];
const a = v.slice(2, 2 + n);
let count = 0;
if (k > 1) {
  let prod = 1, l = 0;                               // prod < k · 1000 ≤ 1e9: exact
  for (let r = 0; r < n; r++) {
    prod *= a[r];
    while (prod >= k) prod /= a[l++];
    count += r - l + 1;
  }
}
console.log(String(count));
