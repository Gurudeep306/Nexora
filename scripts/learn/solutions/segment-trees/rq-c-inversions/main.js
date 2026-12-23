const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;
const next = () => data[pos++];
const num = () => Number(data[pos++]);

const n = num();
const a = [];
for (let i = 0; i < n; i++) a.push(num());
const vals = [...new Set(a)].sort((x, y) => x - y);   // coordinate compression
const rank = new Map(vals.map((v, i) => [v, i + 1]));
const m = vals.length;
const fw = new Int32Array(m + 1);
let inv = 0;
for (let j = 0; j < n; j++) {
    const r = rank.get(a[j]);
    let le = 0;                                   // earlier values <= a[j]
    for (let i = r; i > 0; i -= i & -i) le += fw[i];
    inv += j - le;                                // earlier values > a[j]
    for (let i = r; i <= m; i += i & -i) fw[i]++;
}
console.log(String(inv));
