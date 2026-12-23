const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const t = v[0];
const out = [];
for (let i = 1; i <= t; i++) {
  const c = v[i];
  let lo = 0, hi = c;
  for (let it = 0; it < 100; it++) {
    const mid = (lo + hi) / 2;
    if (mid * mid + Math.sqrt(mid) < c) lo = mid; else hi = mid;
  }
  out.push(lo.toFixed(6));
}
console.log(out.join('\n'));
