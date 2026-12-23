const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const c = new Map();
for (let i = 1; i <= n; i++) c.set(v[i], (c.get(v[i]) ?? 0) + 1);
const order = [...c.keys()].sort((x, y) => c.get(y) - c.get(x) || x - y);
const out = [];
for (const x of order) for (let k = c.get(x); k > 0; k--) out.push(x);
console.log(out.join(' '));
