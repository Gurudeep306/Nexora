const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
const cnt = new Map(); // a Map keeps insertion order
for (let i = 1; i <= n; i++) cnt.set(data[i], (cnt.get(data[i]) || 0) + 1);
const out = [];
for (const [x, k] of cnt) out.push(`${x} ${k}`);
console.log(out.join('\n'));
