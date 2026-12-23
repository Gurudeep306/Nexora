const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0], k = data[1];
const cnt = new Map();
for (let i = 2; i < 2 + n; i++) cnt.set(data[i], (cnt.get(data[i]) ?? 0) + 1);
const v = [...cnt.keys()].sort((x, y) => cnt.get(y) - cnt.get(x) || x - y);
console.log(v.slice(0, k).join(' '));
