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

const invert = (x) => {
    if (x === 0) return;
    [L[x], R[x]] = [R[x], L[x]];
    invert(L[x]);
    invert(R[x]);
};
const out = [];
const pre = (x) => {
    if (x === 0) return;
    out.push(val[x]);
    pre(L[x]);
    pre(R[x]);
};
invert(1);
pre(1);
console.log(out.join(' '));
