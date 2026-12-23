const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], cap = v[1];
const d = new Float64Array(1000002);
for (let i = 0; i < n; i++) {
  const p = v[2 + 3 * i], a = v[3 + 3 * i], b = v[4 + 3 * i];
  d[a] += p;
  d[b] -= p;
}
let load = 0, ok = true;
for (let x = 0; x <= 1000000; x++) {
  load += d[x];
  if (load > cap) { ok = false; break; }
}
console.log(ok ? 'YES' : 'NO');
