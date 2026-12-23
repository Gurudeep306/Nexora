const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], k = v[1], t = v[2];
const a = v.slice(3, 3 + n);
const need = k * t;
let s = 0;
for (let i = 0; i < k; i++) s += a[i];
let cnt = s >= need ? 1 : 0;
for (let r = k; r < n; r++) {
  s += a[r] - a[r - k];
  if (s >= need) cnt++;
}
console.log(String(cnt));
