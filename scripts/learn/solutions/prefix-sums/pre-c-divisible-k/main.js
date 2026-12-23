const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0], k = data[1];
const cnt = new Map([[0, 1]]);
let p = 0, total = 0;
for (let i = 0; i < n; i++) {
  p += data[2 + i];                      // |p| ≤ 2e14: exact
  const r = ((p % k) + k) % k;
  const c = cnt.get(r) || 0;
  total += c;
  cnt.set(r, c + 1);
}
console.log(String(total));
