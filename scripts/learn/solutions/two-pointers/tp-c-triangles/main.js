const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const a = Int32Array.from(v.slice(1, 1 + n)).sort();
let cnt = 0;
for (let k = n - 1; k >= 2; k--) {
  let lo = 0, hi = k - 1;
  while (lo < hi) {
    if (a[lo] + a[hi] > a[k]) { cnt += hi - lo; hi--; }
    else lo++;
  }
}
console.log(String(cnt));
