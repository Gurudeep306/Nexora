const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
const idx = Array.from({ length: n }, (_, i) => i);
const S = (i) => data[1 + 2 * i], E = (i) => data[2 + 2 * i];
idx.sort((a, b) => E(a) - E(b)); // earliest end first
let end = -1, cnt = 0;
for (const i of idx) if (S(i) >= end) { cnt++; end = E(i); } // fits after the last chosen meeting
console.log(String(cnt));
