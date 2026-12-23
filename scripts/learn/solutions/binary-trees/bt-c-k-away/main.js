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

const target = Number(data[pos++]);
const K = Number(data[pos++]);
const par = new Int32Array(n + 1);
for (let i = 1; i <= n; i++) {
    if (L[i]) par[L[i]] = i;
    if (R[i]) par[R[i]] = i;
}
let src = 1;
for (let i = 1; i <= n; i++) if (val[i] === target) src = i;
const dist = new Int32Array(n + 1).fill(-1);
dist[src] = 0;
const q = [src];
for (let h = 0; h < q.length; h++) {
    const x = q[h];
    for (const y of [L[x], R[x], par[x]]) {
        if (y && dist[y] < 0) { dist[y] = dist[x] + 1; q.push(y); }
    }
}
const res = [];
for (let i = 1; i <= n; i++) if (dist[i] === K) res.push(val[i]);
res.sort((a, b) => a - b);
console.log(res.length ? res.join(' ') : 'NONE');
