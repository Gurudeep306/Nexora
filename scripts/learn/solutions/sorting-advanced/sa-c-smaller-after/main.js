const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const a = v.slice(1, 1 + n);
const idx = Int32Array.from({ length: n }, (_, i) => i), tmp = new Int32Array(n);
const cnt = new Array(n).fill(0);
function solve(lo, hi) {
  if (lo >= hi) return;
  const mid = (lo + hi) >> 1;
  solve(lo, mid);
  solve(mid + 1, hi);
  let i = lo, j = mid + 1, k = lo;
  while (i <= mid && j <= hi) {
    if (a[idx[i]] <= a[idx[j]]) { cnt[idx[i]] += j - (mid + 1); tmp[k++] = idx[i++]; }
    else tmp[k++] = idx[j++];
  }
  while (i <= mid) { cnt[idx[i]] += j - (mid + 1); tmp[k++] = idx[i++]; }
  while (j <= hi) tmp[k++] = idx[j++];
  for (k = lo; k <= hi; k++) idx[k] = tmp[k];
}
solve(0, n - 1);
console.log(cnt.join(' '));
