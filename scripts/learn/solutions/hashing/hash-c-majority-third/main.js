const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
const cnt = new Map();
for (let i = 1; i <= n; i++) cnt.set(data[i], (cnt.get(data[i]) ?? 0) + 1);
const r = [...cnt].filter(([, c]) => 3 * c > n).map(([v]) => v).sort((x, y) => x - y);
console.log(r.length ? r.join(' ') : '-1');
