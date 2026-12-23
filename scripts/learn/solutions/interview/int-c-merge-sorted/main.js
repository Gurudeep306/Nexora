const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0], m = data[1];
const a = data.slice(2, 2 + n), b = data.slice(2 + n, 2 + n + m);
const out = [];
let i = 0, j = 0;
while (i < n && j < m) out.push(a[i] <= b[j] ? a[i++] : b[j++]); // smaller front first
while (i < n) out.push(a[i++]);
while (j < m) out.push(b[j++]);
console.log(out.join(' '));
