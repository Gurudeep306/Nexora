const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const a = Float64Array.from(v.slice(1, 1 + n)), tmp = new Float64Array(n);
function sortCount(lo, hi) {
  if (lo >= hi) return 0;
  const mid = (lo + hi) >> 1;
  let inv = sortCount(lo, mid) + sortCount(mid + 1, hi);
  let i = lo, j = mid + 1, k = lo;
  while (i <= mid && j <= hi) {
    if (a[i] <= a[j]) tmp[k++] = a[i++];
    else { inv += mid - i + 1; tmp[k++] = a[j++]; }
  }
  while (i <= mid) tmp[k++] = a[i++];
  while (j <= hi) tmp[k++] = a[j++];
  for (k = lo; k <= hi; k++) a[k] = tmp[k];
  return inv;
}
console.log(String(sortCount(0, n - 1)));
