const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = v[0], c = v.slice(1);
let a = 0, b = 0;                      // best[i - 2], best[i - 1]
for (let i = 2; i <= n; i++) {
  const cur = Math.min(b + c[i - 1], a + c[i - 2]);
  a = b; b = cur;
}
console.log(b);
