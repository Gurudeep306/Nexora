const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], k = v[1];
const a = v.slice(2, 2 + n);
const cnt = new Int32Array(k + 1);
let have = 0, l = 0, best = n + 1;
for (let r = 0; r < n; r++) {
  if (a[r] <= k && cnt[a[r]]++ === 0) have++;
  while (have === k) {
    if (r - l + 1 < best) best = r - l + 1;
    if (a[l] <= k && --cnt[a[l]] === 0) have--;
    l++;
  }
}
console.log(String(best > n ? -1 : best));
