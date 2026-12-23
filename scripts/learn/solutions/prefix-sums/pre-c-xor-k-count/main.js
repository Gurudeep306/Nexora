const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], k = v[1];
const seen = new Map([[0, 1]]);
let x = 0, cnt = 0;
for (let i = 0; i < n; i++) {
  x ^= v[2 + i];
  cnt += seen.get(x ^ k) || 0;
  seen.set(x, (seen.get(x) || 0) + 1);
}
console.log(String(cnt));
