const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], k = v[1];
const L = v.slice(2, 2 + n);
let lo = 0, hi = 0;
for (const x of L) hi = Math.max(hi, x);
for (let it = 0; it < 100; it++) {
  const mid = (lo + hi) / 2;
  let cnt = 0;
  for (const x of L) cnt += Math.trunc(x / mid);
  if (cnt >= k) lo = mid; else hi = mid;
}
console.log(lo.toFixed(6));
