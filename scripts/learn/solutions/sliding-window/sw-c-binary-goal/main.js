const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], g = v[1];
const a = v.slice(2, 2 + n);
function atMost(g) {
  if (g < 0) return 0;
  let s = 0, l = 0, count = 0;
  for (let r = 0; r < n; r++) {
    s += a[r];
    while (s > g) s -= a[l++];
    count += r - l + 1;
  }
  return count;
}
console.log(String(atMost(g) - atMost(g - 1)));
