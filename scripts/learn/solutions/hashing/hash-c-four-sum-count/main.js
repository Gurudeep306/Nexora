const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
const row = (r) => data.slice(1 + r * n, 1 + (r + 1) * n);
const [A, B, C, D] = [row(0), row(1), row(2), row(3)];
const ab = new Map();
for (const a of A) for (const b of B) ab.set(a + b, (ab.get(a + b) ?? 0) + 1);
let total = 0;                           // at most 6.25e10, exact in a double
for (const c of C) for (const d of D) total += ab.get(-(c + d)) ?? 0;
console.log(String(total));
