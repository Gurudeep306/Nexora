const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const iv = [];
for (let i = 0; i < n; i++) iv.push([v[1 + 2 * i], v[2 + 2 * i]]);
iv.sort((x, y) => x[0] - y[0] || x[1] - y[1]);
let ok = true;
for (let i = 1; i < n; i++) if (iv[i][0] < iv[i - 1][1]) ok = false;
console.log(ok ? 'YES' : 'NO');
