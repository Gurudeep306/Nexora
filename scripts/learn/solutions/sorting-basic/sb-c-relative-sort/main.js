const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const a = v.slice(1, 1 + n);
const m = v[1 + n];
const rank = new Map();
for (let i = 0; i < m; i++) rank.set(v[2 + n + i], i);
const r = (x) => rank.get(x) ?? m;
a.sort((x, y) => r(x) - r(y) || x - y);
console.log(a.join(' '));
