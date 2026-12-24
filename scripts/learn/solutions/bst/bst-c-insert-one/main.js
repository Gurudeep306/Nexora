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
const k2 = key.slice();
const l2 = Array.from(L), r2 = Array.from(R);
const out = [];
for (let i = 0; i < q; i++) {
    const x = Number(data[pos++]);
    const id = k2.length;
    k2.push(x);
    l2.push(-1);
    r2.push(-1);
    let cur = 0;
    for (;;) {
        if (x < k2[cur]) {
            if (l2[cur] < 0) { l2[cur] = id; out.push(k2[cur] + ' L'); break; }
            cur = l2[cur];
        } else {
            if (r2[cur] < 0) { r2[cur] = id; out.push(k2[cur] + ' R'); break; }
            cur = r2[cur];
        }
    }
}
console.log(out.join('\n'));
