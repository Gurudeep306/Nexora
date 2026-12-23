const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], q = v[1];
const a = v.slice(2, 2 + n);
let lo = 0, hi = n - 1;
while (lo < hi) {
  const mid = (lo + hi) >>> 1;
  if (a[mid] < a[mid + 1]) lo = mid + 1; else hi = mid;
}
const p = lo;
const out = [];
for (let t = 0; t < q; t++) {
  const x = v[2 + n + t];
  let ans = -1;
  lo = 0; hi = p;
  while (lo <= hi) {
    const mid = (lo + hi) >>> 1;
    if (a[mid] === x) { ans = mid; break; }
    if (a[mid] < x) lo = mid + 1; else hi = mid - 1;
  }
  if (ans < 0) {
    lo = p + 1; hi = n - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >>> 1;
      if (a[mid] === x) { ans = mid; break; }
      if (a[mid] > x) lo = mid + 1; else hi = mid - 1;
    }
  }
  out.push(ans);
}
console.log(out.join('\n'));
