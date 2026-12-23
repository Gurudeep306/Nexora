const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
const a = data.slice(1, 1 + n);
const buf = new Array(n);

function count(lo, hi) {                     // sorts a[lo, hi), returns inversions
  if (hi - lo <= 1) return 0;
  const mid = (lo + hi) >> 1;
  let c = count(lo, mid) + count(mid, hi);
  let i = lo, j = mid, k = lo;
  while (i < mid && j < hi) {
    if (a[i] <= a[j]) buf[k++] = a[i++];
    else { c += mid - i; buf[k++] = a[j++]; }   // a[j] jumps over mid - i elements
  }
  while (i < mid) buf[k++] = a[i++];
  while (j < hi) buf[k++] = a[j++];
  for (let t = lo; t < hi; t++) a[t] = buf[t];
  return c;                                   // at most 5e9: exact in a double
}

console.log(String(count(0, n)));
