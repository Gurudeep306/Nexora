const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], m = v[1];
const h = v.slice(2, 2 + n);
let lo = 0, hi = 0;
for (const x of h) hi = Math.max(hi, x);
while (lo < hi) {
  const mid = lo + Math.ceil((hi - lo) / 2);
  let got = 0;
  for (const x of h) if (x > mid) got += x - mid;
  if (got >= m) lo = mid; else hi = mid - 1;
}
console.log(lo);
