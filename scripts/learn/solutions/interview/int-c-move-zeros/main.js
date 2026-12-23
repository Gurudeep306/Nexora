const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
const a = data.slice(1, 1 + n);
let w = 0; // a[0..w-1] = the non-zeros so far
for (let i = 0; i < n; i++) if (a[i] !== 0) a[w++] = a[i];
while (w < n) a[w++] = 0;
console.log(a.join(' '));
