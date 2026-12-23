const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = v[0];
const p = [];
for (let i = 0; i < 2 * n; i++) p.push([v[1 + 2 * i], v[2 + 2 * i]]);
p.sort((x, y) => (x[0] - x[1]) - (y[0] - y[1]));
let total = 0;                                   // ≤ 2e14: exact in a double
for (let i = 0; i < 2 * n; i++) total += i < n ? p[i][0] : p[i][1];
console.log(String(total));
