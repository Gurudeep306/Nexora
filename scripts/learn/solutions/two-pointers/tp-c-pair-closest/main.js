const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], T = v[1];
const a = v.slice(2, 2 + n);
let lo = 0, hi = n - 1, best = null;
while (lo < hi) {
  const s = a[lo] + a[hi];
  if (best === null || Math.abs(s - T) < Math.abs(best - T) || (Math.abs(s - T) === Math.abs(best - T) && s < best)) best = s;
  if (s < T) lo++;
  else if (s > T) hi--;
  else break;
}
console.log(String(best));
