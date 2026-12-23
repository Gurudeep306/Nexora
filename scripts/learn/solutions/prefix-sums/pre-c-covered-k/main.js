const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], k = v[1];
const D = new Int32Array(1000002);
for (let i = 0; i < n; i++) { D[v[2 + 2 * i]]++; D[v[3 + 2 * i] + 1]--; }
let run = 0, cnt = 0;
for (let x = 0; x <= 1000000; x++) { run += D[x]; if (run >= k) cnt++; }
console.log(String(cnt));
