const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const t = v[0];
function zeros(n) {
  let z = 0;
  while (n > 0) { n = Math.floor(n / 5); z += n; }
  return z;
}
const out = [];
for (let i = 1; i <= t; i++) {
  const k = v[i];
  let lo = 0, hi = 5 * k;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (zeros(mid) >= k) hi = mid;
    else lo = mid + 1;
  }
  out.push(lo);
}
console.log(out.join('\n'));
