const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;

// build a BST by insertion (node 0 is the root) and return its inorder
function sortedKeys(key) {
    const n = key.length;
    const L = new Int32Array(n).fill(-1), R = new Int32Array(n).fill(-1);
    for (let i = 1; i < n; i++) {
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
    const out = [];
    const st = [];
    let cur = 0;
    while (cur >= 0 || st.length) {
        while (cur >= 0) { st.push(cur); cur = L[cur]; }
        cur = st.pop();
        out.push(key[cur]);
        cur = R[cur];
    }
    return out;
}

const read = () => {
    const k = Number(data[pos++]);
    const arr = [];
    for (let i = 0; i < k; i++) arr.push(Number(data[pos++]));
    return arr;
};
const x = sortedKeys(read()), y = sortedKeys(read());
const out = [];
let i = 0, j = 0;
while (i < x.length || j < y.length) {
    if (j === y.length || (i < x.length && x[i] <= y[j])) out.push(x[i++]);
    else out.push(y[j++]);
}
console.log(out.join(' '));
