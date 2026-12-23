const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], c = v[1];
const D = new Float64Array(1002);
for (let i = 0; i < n; i++) {
  const p = v[2 + 3 * i], f = v[3 + 3 * i], t = v[4 + 3 * i];
  D[f] += p;
  D[t] -= p;
}
let run = 0, ok = true;
for (const x of D) { run += x; if (run > c) { ok = false; break; } }
console.log(ok ? 'YES' : 'NO');
