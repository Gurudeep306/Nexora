const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const a = v.slice(1, 1 + n);
let lo = 0, hi = n - 1;
while (lo < hi) {
  const mid = (lo + hi) >>> 1;
  if (a[mid] > a[hi]) lo = mid + 1;
  else if (a[mid] < a[hi]) hi = mid;
  else hi--;
}
console.log(a[lo]);
