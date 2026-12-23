const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
let lo = 0, hi = 2e9;
for (let it = 0; it < 100; it++) {
  const mid = (lo + hi) / 2;
  let L = -1e30, R = 1e30;
  for (let i = 0; i < n; i++) {
    const x = v[1 + 2 * i], d = v[2 + 2 * i] * mid;
    L = Math.max(L, x - d);
    R = Math.min(R, x + d);
  }
  if (L <= R) hi = mid; else lo = mid;
}
console.log(hi.toFixed(6));
