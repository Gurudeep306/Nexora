const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0], k = data[1];
const last = new Map();
let ok = false;
for (let i = 0; i < n; i++) {
  const x = data[2 + i];
  if (last.has(x) && i - last.get(x) <= k) { ok = true; break; }
  last.set(x, i);
}
console.log(ok ? 'YES' : 'NO');
