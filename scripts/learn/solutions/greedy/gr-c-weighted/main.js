const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = v[0];
const j = [];
for (let i = 0; i < n; i++) j.push([v[1 + 2 * i], v[2 + 2 * i]]);   // [t, w]
j.sort((a, b) => a[0] * b[1] - b[0] * a[1]);                       // Smith's rule
let clock = 0, cost = 0n;                                          // the total needs BigInt
for (const [t, w] of j) { clock += t; cost += BigInt(w * clock); }
console.log(cost.toString());
