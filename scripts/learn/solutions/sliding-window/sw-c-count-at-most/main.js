const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], S = v[1];                           // S ≤ 1e15 < 2^53
const a = v.slice(2, 2 + n);
let s = 0, l = 0, count = 0;
for (let r = 0; r < n; r++) {
  s += a[r];
  while (s > S) s -= a[l++];
  count += r - l + 1;
}
console.log(String(count));
