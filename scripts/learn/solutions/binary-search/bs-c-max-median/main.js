const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], k = v[1];
const a = Float64Array.from(v.slice(2, 2 + n)).sort();
let lo = a[n >> 1], hi = a[n >> 1] + k;
while (lo < hi) {
  const mid = lo + Math.ceil((hi - lo) / 2);
  let need = 0;
  for (let i = n >> 1; i < n && a[i] < mid && need <= k; i++) need += mid - a[i];
  if (need <= k) lo = mid; else hi = mid - 1;
}
console.log(lo);
