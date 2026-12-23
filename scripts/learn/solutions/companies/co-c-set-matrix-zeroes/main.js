const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const r = data[0], c = data[1];
const g = [];
for (let i = 0; i < r; i++) g.push(data.slice(2 + i * c, 2 + (i + 1) * c));
const row0 = g[0].includes(0);
let col0 = false;
for (let i = 0; i < r; i++) if (g[i][0] === 0) col0 = true;
for (let i = 1; i < r; i++) for (let j = 1; j < c; j++) if (g[i][j] === 0) { g[i][0] = 0; g[0][j] = 0; } // marks
for (let i = 1; i < r; i++) for (let j = 1; j < c; j++) if (g[i][0] === 0 || g[0][j] === 0) g[i][j] = 0;
if (row0) g[0].fill(0); // the first row and column last
if (col0) for (let i = 0; i < r; i++) g[i][0] = 0;
console.log(g.map((row) => row.join(' ')).join('\n'));
