const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0], k = data[1];
const first = new Map([[0, -1]]);
let r = 0, ok = false;
for (let j = 0; j < n; j++) {
  r = (r + data[2 + j]) % k;
  const f = first.get(r);
  if (f === undefined) first.set(r, j);
  else if (j - f >= 2) { ok = true; break; }
}
console.log(ok ? 'YES' : 'NO');
