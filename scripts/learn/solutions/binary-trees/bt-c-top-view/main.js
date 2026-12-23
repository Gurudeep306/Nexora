const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;
const n = Number(data[pos++]);
// node i: value val[i], children L[i] and R[i] (0 = none); node 1 is the root
const val = new Array(n + 1).fill(0);
const L = new Int32Array(n + 1);
const R = new Int32Array(n + 1);
for (let i = 1; i <= n; i++) {
    val[i] = Number(data[pos++]);
    L[i] = Number(data[pos++]);
    R[i] = Number(data[pos++]);
}

const seen = new Map();
const q = [[1, 0]];
for (let h = 0; h < q.length; h++) {
    const [x, c] = q[h];
    if (!seen.has(c)) seen.set(c, val[x]);
    if (L[x]) q.push([L[x], c - 1]);
    if (R[x]) q.push([R[x], c + 1]);
}
const cols = [...seen.keys()].sort((a, b) => a - b);
console.log(cols.map((c) => seen.get(c)).join(' '));
