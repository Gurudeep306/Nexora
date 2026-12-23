const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = t[0], m = t[1];
const ind = new Int32Array(n + 1);
for (let i = 0; i < m; i++) ind[t[3 + 2 * i]]++; // one more arrow points into v
const res = [];
for (let x = 1; x <= n; x++) if (ind[x] === 0) res.push(x);
console.log(res.length ? res.length + '\n' + res.join(' ') : '0');
