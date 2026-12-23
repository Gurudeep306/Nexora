const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const t = v[0];
const out = [];
for (let i = 1; i <= t; i++) {
  const x = v[i];
  const y = Math.abs(x);
  let lo = 0, hi = Math.max(1, y);
  for (let it = 0; it < 100; it++) {
    const mid = (lo + hi) / 2;
    if (mid * mid * mid < y) lo = mid; else hi = mid;
  }
  out.push((x < 0 ? -lo : lo).toFixed(6));
}
console.log(out.join('\n'));
