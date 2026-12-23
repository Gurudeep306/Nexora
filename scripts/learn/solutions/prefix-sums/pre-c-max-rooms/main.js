const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const D = new Int32Array(1000002);
for (let i = 0; i < n; i++) { D[v[1 + 2 * i]]++; D[v[2 + 2 * i]]--; }
let run = 0, best = 0;
for (let t = 0; t < D.length; t++) { run += D[t]; if (run > best) best = run; }
console.log(String(best));
