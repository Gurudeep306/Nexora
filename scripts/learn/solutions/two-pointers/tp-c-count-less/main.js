const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], T = v[1];
const a = Float64Array.from(v.slice(2, 2 + n)).sort();
let lo = 0, hi = n - 1, cnt = 0;
while (lo < hi) {
  if (a[lo] + a[hi] < T) { cnt += hi - lo; lo++; }
  else hi--;
}
console.log(String(cnt));
