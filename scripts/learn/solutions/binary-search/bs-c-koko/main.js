const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], h = v[1];
const p = v.slice(2, 2 + n);
let lo = 1, hi = 1;
for (const x of p) hi = Math.max(hi, x);
while (lo < hi) {
  const k = Math.floor((lo + hi) / 2);
  let hours = 0;
  for (const x of p) hours += Math.ceil(x / k);
  if (hours <= h) hi = k; else lo = k + 1;
}
console.log(lo);
