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

let cams = 0;
const state = (x) => {
    if (x === 0) return 2;
    const a = state(L[x]), b = state(R[x]);
    if (a === 0 || b === 0) { cams++; return 1; }
    if (a === 1 || b === 1) return 2;
    return 0;
};
if (state(1) === 0) cams++;
console.log(cams);
