const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], T = v[1];
const a = Float64Array.from(v.slice(2, 2 + n)).sort();
let cnt = 0;
for (let i = 0; i + 2 < n; i++) {
  const need = T - a[i];
  let lo = i + 1, hi = n - 1;
  while (lo < hi) {
    if (a[lo] + a[hi] < need) { cnt += hi - lo; lo++; }
    else hi--;
  }
}
console.log(String(cnt));
