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

const k = Number(data[pos++]);
const has = (x, rest) => {
    rest -= val[x];
    if (L[x] === 0 && R[x] === 0) return rest === 0;
    return (L[x] !== 0 && has(L[x], rest)) || (R[x] !== 0 && has(R[x], rest));
};
console.log(has(1, k) ? 'YES' : 'NO');
