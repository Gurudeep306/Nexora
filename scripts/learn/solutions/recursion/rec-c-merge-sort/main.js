const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
const a = data.slice(1, 1 + n);
const buf = new Array(n);

function msort(lo, hi) {                     // sorts a[lo, hi)
  if (hi - lo <= 1) return;
  const mid = (lo + hi) >> 1;
  msort(lo, mid);
  msort(mid, hi);
  let i = lo, j = mid, k = lo;
  while (i < mid && j < hi) buf[k++] = a[i] <= a[j] ? a[i++] : a[j++];
  while (i < mid) buf[k++] = a[i++];
  while (j < hi) buf[k++] = a[j++];
  for (let t = lo; t < hi; t++) a[t] = buf[t];
}

msort(0, n);
console.log(a.join(' '));
