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

const items = [];
const q = [[1, 0, 0]];
for (let h = 0; h < q.length; h++) {
    const [x, c, r] = q[h];
    items.push([c, r, val[x]]);
    if (L[x]) q.push([L[x], c - 1, r + 1]);
    if (R[x]) q.push([R[x], c + 1, r + 1]);
}
items.sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]);
const lines = [];
let row = [];
items.forEach(([c, , v], i) => {
    row.push(v);
    if (i + 1 === items.length || items[i + 1][0] !== c) {
        lines.push(row.join(' '));
        row = [];
    }
});
console.log(lines.join('\n'));
