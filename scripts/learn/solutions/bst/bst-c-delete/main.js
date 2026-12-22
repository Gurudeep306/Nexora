const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;
const n = Number(data[pos++]);
const key = [];
for (let i = 0; i < n; i++) key.push(Number(data[pos++]));
// node i holds key[i]; L[i] and R[i] are its children (-1 = none); node 0 is the root
const L = new Int32Array(n).fill(-1);
const R = new Int32Array(n).fill(-1);
for (let i = 1; i < n; i++) {
    // insert the keys in input order
    let cur = 0;
    for (;;) {
        if (key[i] < key[cur]) {
            if (L[cur] < 0) { L[cur] = i; break; }
            cur = L[cur];
        } else {
            if (R[cur] < 0) { R[cur] = i; break; }
            cur = R[cur];
        }
    }
}

let root = 0;

function erase(x) {
    let z = root, pz = -1;
    while (key[z] !== x) { pz = z; z = x < key[z] ? L[z] : R[z]; }
    if (L[z] >= 0 && R[z] >= 0) {
        let s = R[z], ps = z; // successor: right once, then left all the way
        while (L[s] >= 0) { ps = s; s = L[s]; }
        key[z] = key[s];
        if (ps === z) R[z] = R[s]; else L[ps] = R[s];
        return;
    }
    const c = L[z] >= 0 ? L[z] : R[z];
    if (pz < 0) root = c;
    else if (L[pz] === z) L[pz] = c;
    else R[pz] = c;
}

function preorder() {
    if (root < 0) return 'EMPTY';
    const out = [];
    const st = [root];
    while (st.length) {
        const x = st.pop();
        out.push(key[x]);
        if (R[x] >= 0) st.push(R[x]);
        if (L[x] >= 0) st.push(L[x]);
    }
    return out.join(' ');
}

erase(Number(data[pos]));
console.log(preorder());
