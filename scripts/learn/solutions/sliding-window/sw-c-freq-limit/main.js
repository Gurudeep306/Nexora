const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], k = v[1];
const a = v.slice(2, 2 + n);
const cnt = new Map();
let l = 0, best = 0;
for (let r = 0; r < n; r++) {
  cnt.set(a[r], (cnt.get(a[r]) ?? 0) + 1);
  while (cnt.get(a[r]) > k) { cnt.set(a[l], cnt.get(a[l]) - 1); l++; }
  if (r - l + 1 > best) best = r - l + 1;
}
console.log(String(best));
