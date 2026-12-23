const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], k = v[1];
const a = Float64Array.from(v.slice(2, 2 + n)).sort();
let s = 0, l = 0, best = 0;                         // values stay below 2^53
for (let r = 0; r < n; r++) {
  s += a[r];
  while (a[r] * (r - l + 1) - s > k) s -= a[l++];
  if (r - l + 1 > best) best = r - l + 1;
}
console.log(String(best));
