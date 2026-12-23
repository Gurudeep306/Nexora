const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const a = Float64Array.from(v.slice(1, 1 + n)), tmp = new Float64Array(n);
function solve(lo, hi) {
  if (lo >= hi) return 0;
  const mid = (lo + hi) >> 1;
  let cnt = solve(lo, mid) + solve(mid + 1, hi);
  let j = mid + 1;
  for (let i = lo; i <= mid; i++) {
    while (j <= hi && a[i] > 2 * a[j]) j++;
    cnt += j - (mid + 1);
  }
  let i = lo, k = lo;
  j = mid + 1;
  while (i <= mid && j <= hi) tmp[k++] = a[i] <= a[j] ? a[i++] : a[j++];
  while (i <= mid) tmp[k++] = a[i++];
  while (j <= hi) tmp[k++] = a[j++];
  for (k = lo; k <= hi; k++) a[k] = tmp[k];
  return cnt;
}
console.log(String(solve(0, n - 1)));
