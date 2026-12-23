const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0], k = data[1];
const P = [0];
for (let i = 0; i < n; i++) P.push(P[i] + data[2 + i]);
let best = -Infinity;
for (let i = 0; i + k <= n; i++) best = Math.max(best, P[i + k] - P[i]);
console.log(String(best));
