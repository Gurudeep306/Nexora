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

const mirror = (a, b) => {
    if (a === 0 || b === 0) return a === b;
    if (val[a] !== val[b]) return false;
    return mirror(L[a], R[b]) && mirror(R[a], L[b]);
};
console.log(mirror(L[1], R[1]) ? 'YES' : 'NO');
