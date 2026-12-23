const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = v[0];
const iv = [];
for (let i = 0; i < n; i++) iv.push([v[1 + 2 * i], v[2 + 2 * i]]);   // [start, end]
iv.sort((a, b) => a[1] - b[1]);                                     // earliest end first
let count = 0, last = -Infinity;
for (const [s, e] of iv)
  if (s > last) { count++; last = e; }
console.log(String(count));
