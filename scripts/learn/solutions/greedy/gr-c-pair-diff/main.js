const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = v[0];
const a = Float64Array.from(v.slice(1, 1 + n)).sort();
const b = Float64Array.from(v.slice(1 + n, 1 + 2 * n)).sort();
let cost = 0;                                    // ≤ 4e14: exact in a double
for (let i = 0; i < n; i++) cost += Math.abs(a[i] - b[i]);
console.log(String(cost));
