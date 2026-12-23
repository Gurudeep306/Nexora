const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const m = Number(data[0]);
const tok = data.slice(1, 1 + m);
const val = [], L = [], R = [];
const make = (s) => {
    val.push(Number(s));
    L.push(-1);
    R.push(-1);
    return val.length - 1;
};

// rebuild: each parent in the queue takes the next two entries
const q = [make(tok[0])];
let head = 0, i = 1;
while (head < q.length && i < m) {
    const p = q[head++];
    if (tok[i] !== 'null') { L[p] = make(tok[i]); q.push(L[p]); }
    i++;
    if (i < m && tok[i] !== 'null') { R[p] = make(tok[i]); q.push(R[p]); }
    i++;
}

// preorder with an explicit stack (the tree may be deep)
const out = [], st = [0];
while (st.length) {
    const x = st.pop();
    out.push(val[x]);
    if (R[x] >= 0) st.push(R[x]);
    if (L[x] >= 0) st.push(L[x]);
}
console.log(out.join(' '));
