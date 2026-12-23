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

// returns [take, skip]
const go = (x) => {
    if (x === 0) return [0, 0];
    const [lt, ls] = go(L[x]);
    const [rt, rs] = go(R[x]);
    return [val[x] + ls + rs, Math.max(lt, ls) + Math.max(rt, rs)];
};
const [t, s] = go(1);
console.log(Math.max(t, s));
