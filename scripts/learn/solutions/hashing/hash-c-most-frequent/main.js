const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
const cnt = new Map();
for (let i = 1; i <= n; i++) cnt.set(data[i], (cnt.get(data[i]) ?? 0) + 1);
let best = 0, bc = 0;
for (const [v, c] of cnt) if (c > bc || (c === bc && v < best)) { best = v; bc = c; }
console.log(best);
