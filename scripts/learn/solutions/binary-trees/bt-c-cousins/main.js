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

const x = Number(data[pos++]), y = Number(data[pos++]);
const par = new Int32Array(n + 1), dep = new Int32Array(n + 1);
const st = [1];
while (st.length > 0) {
    const u = st.pop();
    for (const c of [L[u], R[u]]) {
        if (c) { par[c] = u; dep[c] = dep[u] + 1; st.push(c); }
    }
}
let a = 0, b = 0;
for (let i = 1; i <= n; i++) {
    if (val[i] === x) a = i;
    if (val[i] === y) b = i;
}
console.log(dep[a] === dep[b] && par[a] !== par[b] ? 'YES' : 'NO');
