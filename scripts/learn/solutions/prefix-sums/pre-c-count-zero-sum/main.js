const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
const seen = new Map([[0, 1]]);
let p = 0, cnt = 0;                         // cnt ≤ 2e10: exact in a double
for (let i = 1; i <= n; i++) {
  p += data[i];
  const c = seen.get(p) || 0;
  cnt += c;
  seen.set(p, c + 1);
}
console.log(String(cnt));
