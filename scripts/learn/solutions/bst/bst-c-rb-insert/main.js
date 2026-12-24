const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;

const n = Number(data[pos++]);
const key = [];
for (let i = 0; i < n; i++) key.push(Number(data[pos++]));
const L = new Int32Array(n).fill(-1), R = new Int32Array(n).fill(-1), P = new Int32Array(n).fill(-1);
const red = new Uint8Array(n);
let root = -1;

function rotLeft(x) {
    // its right child y takes its place
    const y = R[x];
    R[x] = L[y];
    if (L[y] >= 0) P[L[y]] = x;
    P[y] = P[x];
    if (P[x] < 0) root = y;
    else if (x === L[P[x]]) L[P[x]] = y;
    else R[P[x]] = y;
    L[y] = x;
    P[x] = y;
}

function rotRight(x) {
    // its left child y takes its place
    const y = L[x];
    L[x] = R[y];
    if (R[y] >= 0) P[R[y]] = x;
    P[y] = P[x];
    if (P[x] < 0) root = y;
    else if (x === R[P[x]]) R[P[x]] = y;
    else L[P[x]] = y;
    R[y] = x;
    P[x] = y;
}

for (let z0 = 0; z0 < n; z0++) {
    let z = z0, y = -1, x = root;
    while (x >= 0) { y = x; x = key[z] < key[x] ? L[x] : R[x]; }
    P[z] = y;
    if (y < 0) root = z;
    else if (key[z] < key[y]) L[y] = z;
    else R[y] = z;
    red[z] = 1;
    while (P[z] >= 0 && red[P[z]]) {
        let p = P[z];
        const g = P[p];
        if (p === L[g]) {
            const u = R[g];
            if (u >= 0 && red[u]) { // red uncle: recolour, move up
                red[p] = red[u] = 0;
                red[g] = 1;
                z = g;
            } else {
                if (z === R[p]) { // zig-zag: make it a straight line
                    z = p;
                    rotLeft(z);
                    p = P[z];
                }
                red[p] = 0; // straight line: recolour and rotate
                red[g] = 1;
                rotRight(g);
            }
        } else {
            const u = L[g];
            if (u >= 0 && red[u]) {
                red[p] = red[u] = 0;
                red[g] = 1;
                z = g;
            } else {
                if (z === L[p]) {
                    z = p;
                    rotRight(z);
                    p = P[z];
                }
                red[p] = 0;
                red[g] = 1;
                rotLeft(g);
            }
        }
    }
    red[root] = 0;
}

const out = [];
const st = [root];
while (st.length) {
    const x = st.pop();
    out.push(key[x] + (red[x] ? 'R' : 'B'));
    if (R[x] >= 0) st.push(R[x]);
    if (L[x] >= 0) st.push(L[x]);
}
console.log(out.join(' '));
