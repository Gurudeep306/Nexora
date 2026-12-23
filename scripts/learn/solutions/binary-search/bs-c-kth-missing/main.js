const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], k = v[1];
let lo = 0, hi = n;
while (lo < hi) {
  const mid = (lo + hi) >>> 1;
  if (v[2 + mid] - (mid + 1) >= k) hi = mid;
  else lo = mid + 1;
}
console.log(lo + k);
