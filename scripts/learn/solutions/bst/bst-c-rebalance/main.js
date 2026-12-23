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

let h0 = 0;
{
    const st = [[0, 1]];
    while (st.length) {
        const [x, d] = st.pop();
        h0 = Math.max(h0, d);
        if (L[x] >= 0) st.push([L[x], d + 1]);
        if (R[x] >= 0) st.push([R[x], d + 1]);
    }
}

const srt = []; // inorder: the keys in increasing order
{
    const st = [];
    let cur = 0;
    while (cur >= 0 || st.length) {
        while (cur >= 0) { st.push(cur); cur = L[cur]; }
        cur = st.pop();
        srt.push(key[cur]);
        cur = R[cur];
    }
}

// rebuild: middle as root; each range remembers its depth
let h1 = 0;
const out = [];
const st = [[0, n - 1, 1]];
while (st.length) {
    const [lo, hi, d] = st.pop();
    if (lo > hi) continue;
    const m = (lo + hi) >> 1;
    h1 = Math.max(h1, d);
    out.push(srt[m]);
    st.push([m + 1, hi, d + 1]);
    st.push([lo, m - 1, d + 1]);
}
console.log(h0 + ' ' + h1 + '\n' + out.join(' '));
