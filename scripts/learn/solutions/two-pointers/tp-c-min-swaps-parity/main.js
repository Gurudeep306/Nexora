const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const a = v.slice(1, 1 + n);
let lo = 0, hi = n - 1, swaps = 0;
while (lo < hi) {
  while (lo < hi && a[lo] % 2 === 0) lo++;
  while (lo < hi && a[hi] % 2 !== 0) hi--;
  if (lo < hi) { const t = a[lo]; a[lo] = a[hi]; a[hi] = t; swaps++; }
}
console.log(String(swaps));
