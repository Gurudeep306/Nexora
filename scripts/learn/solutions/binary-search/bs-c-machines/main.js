const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const n = Number(v[0]), p = BigInt(v[1]);
const t = v.slice(2, 2 + n).map(BigInt);
let mn = t[0];
for (const x of t) if (x < mn) mn = x;
let lo = 1n, hi = mn * p;
while (lo < hi) {
  const mid = (lo + hi) / 2n;
  let made = 0n;
  for (const x of t) { made += mid / x; if (made >= p) break; }
  if (made >= p) hi = mid; else lo = mid + 1n;
}
console.log(lo.toString());
