const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
const A = new Set(data.slice(1, 1 + n));
const m = data[1 + n];
const common = new Set();
for (const x of data.slice(2 + n, 2 + n + m)) if (A.has(x)) common.add(x);
const out = [...common].sort((x, y) => x - y);
console.log(out.length ? out.join(' ') : 'EMPTY');
