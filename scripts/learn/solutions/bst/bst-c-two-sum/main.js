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

const q = Number(data[pos++]);
const out = [];
for (let t = 0; t < q; t++) {
    const x = Number(data[pos++]);
    let i = 0, j = n - 1, ok = false;
    while (i < j) {
        const s = srt[i] + srt[j];
        if (s === x) { ok = true; break; }
        if (s < x) i++; else j--;
    }
    out.push(ok ? 'YES' : 'NO');
}
console.log(out.join('\n'));
