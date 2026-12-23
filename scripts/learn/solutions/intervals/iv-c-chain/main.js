const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const iv = [];
for (let i = 0; i < n; i++) iv.push([v[1 + 2 * i], v[2 + 2 * i]]);
iv.sort((x, y) => x[1] - y[1]);
let len = 0, last = -1;
for (const [a, b] of iv) if (a > last) { len++; last = b; }
console.log(String(len));
