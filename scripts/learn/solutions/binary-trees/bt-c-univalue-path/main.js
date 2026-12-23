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

let best = 0;
const arm = (x) => {
    if (x === 0) return 0;
    const la = arm(L[x]), ra = arm(R[x]);
    const a = L[x] && val[L[x]] === val[x] ? la + 1 : 0;
    const b = R[x] && val[R[x]] === val[x] ? ra + 1 : 0;
    best = Math.max(best, a + b);
    return Math.max(a, b);
};
arm(1);
console.log(best);
