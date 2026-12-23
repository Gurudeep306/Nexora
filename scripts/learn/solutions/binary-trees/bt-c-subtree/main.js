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

const m = Number(data[pos++]);
const val2 = new Array(m + 1).fill(0);
const L2 = new Int32Array(m + 1);
const R2 = new Int32Array(m + 1);
for (let i = 1; i <= m; i++) {
    val2[i] = Number(data[pos++]);
    L2[i] = Number(data[pos++]);
    R2[i] = Number(data[pos++]);
}

const same = (x, y) => {
    if (x === 0 || y === 0) return x === y;
    if (val[x] !== val2[y]) return false;
    return same(L[x], L2[y]) && same(R[x], R2[y]);
};
let found = false;
for (let x = 1; x <= n && !found; x++) if (same(x, 1)) found = true;
console.log(found ? 'YES' : 'NO');
