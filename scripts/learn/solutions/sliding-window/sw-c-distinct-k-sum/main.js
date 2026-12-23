const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], k = v[1];
const a = v.slice(2, 2 + n);
const cnt = new Int32Array(100001);
let distinct = 0, s = 0, best = -1;
for (let r = 0; r < n; r++) {
  if (cnt[a[r]]++ === 0) distinct++;
  s += a[r];
  if (r >= k) {
    if (--cnt[a[r - k]] === 0) distinct--;
    s -= a[r - k];
  }
  if (r >= k - 1 && distinct === k && s > best) best = s;
}
console.log(String(best));
