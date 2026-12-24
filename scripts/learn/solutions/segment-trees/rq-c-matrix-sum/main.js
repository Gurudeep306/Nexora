const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;
const next = () => data[pos++];
const num = () => Number(data[pos++]);

const n = num(), m = num(), q = num();
const P = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
for (let i = 1; i <= n; i++)
    for (let j = 1; j <= m; j++) P[i][j] = num() + P[i - 1][j] + P[i][j - 1] - P[i - 1][j - 1];
const out = [];
for (let k = 0; k < q; k++) {
    const r1 = num(), c1 = num(), r2 = num(), c2 = num();
    out.push(P[r2][c2] - P[r1 - 1][c2] - P[r2][c1 - 1] + P[r1 - 1][c1 - 1]);
}
console.log(out.join('\n'));
