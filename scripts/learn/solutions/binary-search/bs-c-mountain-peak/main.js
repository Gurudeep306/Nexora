const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const a = v.slice(1, 1 + n);
let lo = 0, hi = n - 1;
while (lo < hi) {
  const mid = (lo + hi) >>> 1;
  if (a[mid] < a[mid + 1]) lo = mid + 1;
  else hi = mid;
}
console.log(lo);
