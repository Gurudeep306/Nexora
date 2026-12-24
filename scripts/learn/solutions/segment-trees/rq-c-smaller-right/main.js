const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;
const next = () => data[pos++];
const num = () => Number(data[pos++]);

const n = num();
const a = [];
for (let i = 0; i < n; i++) a.push(num());
const vals = [...new Set(a)].sort((x, y) => x - y);
const rank = new Map(vals.map((v, i) => [v, i + 1]));
const m = vals.length;
const fw = new Int32Array(m + 1), ans = new Array(n);
for (let i = n - 1; i >= 0; i--) {
    const r = rank.get(a[i]);
    let s = 0;
    for (let k = r - 1; k > 0; k -= k & -k) s += fw[k];   // values to the right, strictly smaller
    ans[i] = s;
    for (let k = r; k <= m; k += k & -k) fw[k]++;
}
console.log(ans.join(' '));
