const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;

const n = Number(data[pos++]);
const a = [];
for (let i = 0; i < n; i++) a.push(Number(data[pos++]));
const vals = [...new Set(a)].sort((x, y) => x - y);
const rank = new Map(vals.map((v, i) => [v, i + 1]));
const m = vals.length;
const fen = new Int32Array(m + 1); // Fenwick tree over ranks 1..m
const out = [];
for (const x of a) {
    const r = rank.get(x);
    let c = 0;
    for (let j = r - 1; j > 0; j -= j & -j) c += fen[j]; // marks strictly below rank r
    for (let j = r; j <= m; j += j & -j) fen[j]++;
    out.push(c);
}
console.log(out.join(' '));
