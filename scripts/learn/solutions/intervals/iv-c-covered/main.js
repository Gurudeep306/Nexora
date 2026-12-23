const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const iv = [];
for (let i = 0; i < n; i++) iv.push([v[1 + 2 * i], v[2 + 2 * i]]);
iv.sort((x, y) => x[0] - y[0] || y[1] - x[1]);
let far = -1, kept = 0;
for (const [, e] of iv) if (e > far) { kept++; far = e; }
console.log(String(kept));
