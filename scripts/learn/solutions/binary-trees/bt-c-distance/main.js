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

const P = Number(data[pos++]), Q = Number(data[pos++]);

// returns the LCA's node if both p and q are below x, else whichever of them is below x, else 0
const lca = (x) => {
    if (x === 0) return 0;
    if (val[x] === P || val[x] === Q) return x;
    const a = lca(L[x]), b = lca(R[x]);
    if (a && b) return x;
    return a || b;
};

const dep = new Int32Array(n + 1);
const depths = (x, d) => {
    if (x === 0) return;
    dep[x] = d;
    depths(L[x], d + 1);
    depths(R[x], d + 1);
};
depths(1, 0);
let a = 0, b = 0;
for (let i = 1; i <= n; i++) {
    if (val[i] === P) a = i;
    if (val[i] === Q) b = i;
}
console.log(dep[a] + dep[b] - 2 * dep[lca(1)]);
