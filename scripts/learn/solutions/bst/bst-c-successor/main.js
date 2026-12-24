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

const q = Number(data[pos++]);
const out = [];
for (let i = 0; i < q; i++) {
    const x = Number(data[pos++]);
    let cur = 0, cand = -1;
    while (key[cur] !== x) {
        if (x < key[cur]) { cand = cur; cur = L[cur]; } // a left turn
        else cur = R[cur];
    }
    if (R[cur] >= 0) {
        cand = R[cur];
        while (L[cand] >= 0) cand = L[cand];
    }
    out.push(cand < 0 ? 'NONE' : String(key[cand]));
}
console.log(out.join('\n'));
