const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const a = Float64Array.from(v.slice(1, 1 + n)), tmp = new Float64Array(n);
let cnt = 0;
function sortRange(lo, hi) {
  if (lo >= hi) return;
  const mid = (lo + hi) >> 1;
  sortRange(lo, mid);
  sortRange(mid + 1, hi);
  let i = lo, j = mid + 1, k = lo;
  while (i <= mid && j <= hi) {
    cnt++;
    tmp[k++] = a[i] <= a[j] ? a[i++] : a[j++];
  }
  while (i <= mid) tmp[k++] = a[i++];
  while (j <= hi) tmp[k++] = a[j++];
  for (k = lo; k <= hi; k++) a[k] = tmp[k];
}
sortRange(0, n - 1);
console.log(String(cnt));
