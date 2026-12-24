const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;

function solve() {
    const n = Number(data[pos++]);
    const v = new Array(n + 1).fill(0), L = new Int32Array(n + 1), R = new Int32Array(n + 1);
    const red = new Uint8Array(n + 1);
    for (let i = 1; i <= n; i++) {
        v[i] = Number(data[pos++]);
        red[i] = data[pos++] === 'R' ? 1 : 0;
        L[i] = Number(data[pos++]);
        R[i] = Number(data[pos++]);
    }
    if (red[1]) return 'NO';
    // inorder must be strictly increasing
    let st = [], cur = 1, prev = null;
    while (cur || st.length) {
        while (cur) { st.push(cur); cur = L[cur]; }
        cur = st.pop();
        if (prev !== null && prev >= v[cur]) return 'NO';
        prev = v[cur];
        cur = R[cur];
    }
    // children first: reversed (node, right, left) preorder
    const ord = [];
    st = [1];
    while (st.length) {
        const x = st.pop();
        ord.push(x);
        if (L[x]) st.push(L[x]);
        if (R[x]) st.push(R[x]);
    }
    const bh = new Int32Array(n + 1).fill(1); // bh[0] = 1: a missing child counts as black
    for (let i = ord.length - 1; i >= 0; i--) {
        const x = ord[i];
        if (red[x] && ((L[x] && red[L[x]]) || (R[x] && red[R[x]]))) return 'NO';
        if (bh[L[x]] !== bh[R[x]]) return 'NO';
        bh[x] = bh[L[x]] + (red[x] ? 0 : 1);
    }
    return 'YES';
}
console.log(solve());
