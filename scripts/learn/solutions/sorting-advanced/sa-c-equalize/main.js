const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const a = v.slice(1, 1 + n);
const b = Float64Array.from(a).sort();
const m = b[Math.floor((n - 1) / 2)];
let cost = 0;
for (const x of a) cost += Math.abs(x - m);   // ≤ 4·10¹⁴, exact in a double
console.log(String(cost));
