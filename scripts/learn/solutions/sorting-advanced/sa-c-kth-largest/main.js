const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], k = v[1];
const a = Float64Array.from(v.slice(2, 2 + n));
let t = n - k, lo = 0, hi = n - 1;
for (;;) {
  const p = a[lo + Math.floor(Math.random() * (hi - lo + 1))];
  let lt = lo, i = lo, gt = hi;
  while (i <= gt) {
    if (a[i] < p) { const x = a[lt]; a[lt] = a[i]; a[i] = x; lt++; i++; }
    else if (a[i] > p) { const x = a[gt]; a[gt] = a[i]; a[i] = x; gt--; }
    else i++;
  }
  if (t < lt) hi = lt - 1;
  else if (t > gt) lo = gt + 1;
  else { console.log(String(p)); break; }
}
