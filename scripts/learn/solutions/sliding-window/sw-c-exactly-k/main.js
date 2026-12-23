const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], k = v[1];
const a = v.slice(2, 2 + n);
function atMost(k) {
  if (k <= 0) return 0;
  const cnt = new Map();
  let l = 0, count = 0;
  for (let r = 0; r < n; r++) {
    cnt.set(a[r], (cnt.get(a[r]) ?? 0) + 1);
    while (cnt.size > k) {
      const c = cnt.get(a[l]) - 1;
      if (c === 0) cnt.delete(a[l]); else cnt.set(a[l], c);
      l++;
    }
    count += r - l + 1;
  }
  return count;
}
console.log(String(atMost(k) - atMost(k - 1)));
