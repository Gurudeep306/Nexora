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

const depth = new Int32Array(n).fill(1);
const st = [0];
while (st.length) {
    // parents before children: depth = parent's depth + 1
    const x = st.pop();
    for (const c of [L[x], R[x]]) {
        if (c >= 0) {
            depth[c] = depth[x] + 1;
            st.push(c);
        }
    }
}
let h = 0;
for (const d of depth) h = Math.max(h, d);
const cnt = new Array(h + 1).fill(0);
for (const d of depth) cnt[d]++;
console.log(h + '\n' + cnt.slice(1).join(' '));
