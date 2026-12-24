const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;
const next = () => data[pos++];
const num = () => Number(data[pos++]);

const n = num(), q = num();
const a = [0];
for (let i = 1; i <= n; i++) a.push(num());
const L = [], R = [];
for (let k = 0; k < q; k++) { L.push(num()); R.push(num()); }
const order = [...Array(q).keys()].sort((x, y) => R[x] - R[y]);
const fw = new Int32Array(n + 1);
const add = (i, d) => { for (; i <= n; i += i & -i) fw[i] += d; };
const prefix = (i) => { let s = 0; for (; i > 0; i -= i & -i) s += fw[i]; return s; };
const last = new Map();                           // value -> its last position so far
const ans = new Array(q);
let k = 0;
for (let i = 1; i <= n; i++) {
    if (last.has(a[i])) add(last.get(a[i]), -1);  // move the mark to i
    add(i, 1);
    last.set(a[i], i);
    for (; k < q && R[order[k]] === i; k++) ans[order[k]] = prefix(i) - prefix(L[order[k]] - 1);
}
console.log(ans.join('\n'));
