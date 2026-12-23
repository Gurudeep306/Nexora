const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const cnt = new Int32Array(n + 1);
for (let i = 1; i <= n; i++) cnt[Math.min(v[i], n)]++;
let atLeast = 0, ans = 0;
for (let h = n; h >= 0; h--) {
  atLeast += cnt[h];
  if (atLeast >= h) { ans = h; break; }
}
console.log(String(ans));
