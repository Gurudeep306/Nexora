const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
let pos = 0;
const n = data[pos++];
const L = new Int32Array(n + 1), R = new Int32Array(n + 1);
for (let i = 1; i <= n; i++) {
    L[i] = data[pos++];
    R[i] = data[pos++];
}
const LOG = 17; // 2^17 > 10^5
const up = [];
for (let j = 0; j < LOG; j++) up.push(new Int32Array(n + 1).fill(1));
const depth = new Int32Array(n + 1);
const q = [1];
for (let h = 0; h < q.length; h++) {
    const x = q[h];
    for (const c of [L[x], R[x]]) {
        if (c) { up[0][c] = x; depth[c] = depth[x] + 1; q.push(c); }
    }
}
for (let j = 1; j < LOG; j++)
    for (let x = 1; x <= n; x++) up[j][x] = up[j - 1][up[j - 1][x]];
const qn = data[pos++];
const out = [];
for (let t = 0; t < qn; t++) {
    let a = data[pos++], b = data[pos++];
    if (depth[a] < depth[b]) [a, b] = [b, a];
    let diff = depth[a] - depth[b];
    for (let j = 0; diff; j++, diff >>= 1) if (diff & 1) a = up[j][a];
    if (a !== b) {
        for (let j = LOG - 1; j >= 0; j--)
            if (up[j][a] !== up[j][b]) { a = up[j][a]; b = up[j][b]; }
        a = up[0][a];
    }
    out.push(a);
}
console.log(out.join('\n'));
