const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], k = v[1];
const a = v.slice(2, 2 + n);
const total = n * (n + 1) / 2;
let few = 0;
if (k > 1) {
  const cnt = new Map();
  let l = 0;
  for (let r = 0; r < n; r++) {
    cnt.set(a[r], (cnt.get(a[r]) ?? 0) + 1);
    while (cnt.size > k - 1) {
      const c = cnt.get(a[l]) - 1;
      if (c === 0) cnt.delete(a[l]); else cnt.set(a[l], c);
      l++;
    }
    few += r - l + 1;
  }
}
console.log(String(total - few));
