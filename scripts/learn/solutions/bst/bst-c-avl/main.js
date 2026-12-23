const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;

const n = Number(data[pos++]);
const key = new Array(n), L = new Int32Array(n), R = new Int32Array(n), H = new Int32Array(n);
let cnt = 0;
const h = (x) => (x < 0 ? 0 : H[x]);
const upd = (x) => { H[x] = 1 + Math.max(h(L[x]), h(R[x])); };

function rotRight(y) {
    const x = L[y];
    L[y] = R[x];
    R[x] = y;
    upd(y);
    upd(x);
    return x;
}

function rotLeft(x) {
    const y = R[x];
    R[x] = L[y];
    L[y] = x;
    upd(x);
    upd(y);
    return y;
}

function insert(x, k) {
    if (x < 0) {
        key[cnt] = k;
        L[cnt] = R[cnt] = -1;
        H[cnt] = 1;
        return cnt++;
    }
    if (k < key[x]) L[x] = insert(L[x], k);
    else R[x] = insert(R[x], k);
    upd(x);
    const bal = h(L[x]) - h(R[x]);
    if (bal > 1) {
        if (k > key[L[x]]) L[x] = rotLeft(L[x]); // left-right: first make it a straight line
        return rotRight(x);
    }
    if (bal < -1) {
        if (k < key[R[x]]) R[x] = rotRight(R[x]); // right-left
        return rotLeft(x);
    }
    return x;
}

let root = -1;
for (let i = 0; i < n; i++) root = insert(root, Number(data[pos++]));
const out = [];
const st = [root];
while (st.length) {
    const x = st.pop();
    out.push(key[x]);
    if (R[x] >= 0) st.push(R[x]);
    if (L[x] >= 0) st.push(L[x]);
}
console.log(H[root] + '\n' + out.join(' '));
