const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], L = v[1];
const a = v.slice(2, 2 + n);
let lo = 1, hi = 1;
for (const x of a) hi = Math.max(hi, x);
while (lo < hi) {
  const d = Math.floor((lo + hi) / 2);
  let s = 0;
  for (const x of a) s += Math.ceil(x / d);
  if (s <= L) hi = d; else lo = d + 1;
}
console.log(lo);
