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

let best = -Infinity;
const arm = (x) => {
    if (x === 0) return 0;
    const a = Math.max(0, arm(L[x])), b = Math.max(0, arm(R[x]));
    best = Math.max(best, val[x] + a + b);
    return val[x] + Math.max(a, b);
};
arm(1);
console.log(best);
