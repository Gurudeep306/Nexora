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

const leaf = (x) => L[x] === 0 && R[x] === 0;
const out = [val[1]];
const leaves = (x) => {
    if (x === 0) return;
    if (leaf(x)) { out.push(val[x]); return; }
    leaves(L[x]);
    leaves(R[x]);
};
if (!leaf(1)) {
    for (let x = L[1]; x && !leaf(x); x = L[x] ? L[x] : R[x]) out.push(val[x]);
    leaves(1);
    const right = [];
    for (let x = R[1]; x && !leaf(x); x = R[x] ? R[x] : L[x]) right.push(val[x]);
    out.push(...right.reverse());
}
console.log(out.join(' '));
