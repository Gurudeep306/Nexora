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

const ino = [];
{
    const st = [];
    let cur = 1;
    while (cur || st.length) {
        while (cur) { st.push(cur); cur = L[cur]; }
        cur = st.pop();
        ino.push(val[cur]);
        cur = R[cur];
    }
}
function answer() {
    for (let i = 1; i < n; i++) if (ino[i - 1] >= ino[i]) return 'NO';
    const ord = [];
    const st = [1];
    while (st.length) {
        const x = st.pop();
        ord.push(x);
        if (L[x]) st.push(L[x]);
        if (R[x]) st.push(R[x]);
    }
    const h = new Int32Array(n + 1);
    for (let i = ord.length - 1; i >= 0; i--) {
        // children before parents
        const x = ord[i];
        const hl = h[L[x]], hr = h[R[x]];
        if (Math.abs(hl - hr) > 1) return 'NO';
        h[x] = 1 + Math.max(hl, hr);
    }
    return 'YES';
}
console.log(answer());
