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

// a children-first order: reversed (node, right, left) preorder
const ord = [];
const st = [1];
while (st.length) {
    const x = st.pop();
    ord.push(x);
    if (L[x]) st.push(L[x]);
    if (R[x]) st.push(R[x]);
}
const ok = new Uint8Array(n + 1);
const sz = new Int32Array(n + 1);
const mn = new Array(n + 1).fill(0), mx = new Array(n + 1).fill(0);
let best = 0;
for (let i = ord.length - 1; i >= 0; i--) {
    const x = ord[i], l = L[x], r = R[x];
    ok[x] = (!l || (ok[l] && mx[l] < val[x])) && (!r || (ok[r] && mn[r] > val[x])) ? 1 : 0;
    sz[x] = 1 + sz[l] + sz[r];
    mn[x] = l ? Math.min(mn[l], val[x]) : val[x];
    mx[x] = r ? Math.max(mx[r], val[x]) : val[x];
    if (ok[x]) best = Math.max(best, sz[x]);
}
console.log(best);
