const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;
const next = () => data[pos++];
const num = () => Number(data[pos++]);

const n = num(), q = num();
const a = [0];
for (let i = 1; i <= n; i++) a.push(num());
const byVal = [...Array(n).keys()].map((i) => i + 1).sort((x, y) => a[x] - a[y]);
const L = [], R = [], X = [];
for (let k = 0; k < q; k++) { L.push(num()); R.push(num()); X.push(num()); }
const order = [...Array(q).keys()].sort((x, y) => X[x] - X[y]);
const fw = new Int32Array(n + 1);
const ans = new Array(q);
let p = 0;
for (const k of order) {
    while (p < n && a[byVal[p]] <= X[k]) {          // switch on every value <= x
        for (let i = byVal[p]; i <= n; i += i & -i) fw[i]++;
        p++;
    }
    let s = 0;
    for (let i = R[k]; i > 0; i -= i & -i) s += fw[i];
    for (let i = L[k] - 1; i > 0; i -= i & -i) s -= fw[i];
    ans[k] = s;
}
console.log(ans.join('\n'));
