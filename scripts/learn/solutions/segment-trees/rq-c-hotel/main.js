const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;
const next = () => data[pos++];
const num = () => Number(data[pos++]);

const n = num(), m = num();
let size = 1;
while (size < n) size *= 2;
const t = new Array(2 * size).fill(0);            // maximum free rooms in each node's range
for (let i = 0; i < n; i++) t[size + i] = num();
for (let v = size - 1; v > 0; v--) t[v] = Math.max(t[2 * v], t[2 * v + 1]);
const out = [];
for (let j = 0; j < m; j++) {
    const r = num();
    if (t[1] < r) { out.push(0); continue; }
    let v = 1;
    while (v < size) v = t[2 * v] >= r ? 2 * v : 2 * v + 1;       // leftmost child that fits
    out.push(v - size + 1);
    t[v] -= r;
    for (v >>= 1; v > 0; v >>= 1) t[v] = Math.max(t[2 * v], t[2 * v + 1]);
}
console.log(out.join(' '));
