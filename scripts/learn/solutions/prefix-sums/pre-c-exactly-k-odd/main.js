const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0], k = data[1];
const cnt = new Float64Array(n + 1);
cnt[0] = 1;
let p = 0, ans = 0;
for (let i = 0; i < n; i++) {
  p += data[2 + i] % 2;
  if (p >= k) ans += cnt[p - k];
  cnt[p]++;
}
console.log(String(ans));
