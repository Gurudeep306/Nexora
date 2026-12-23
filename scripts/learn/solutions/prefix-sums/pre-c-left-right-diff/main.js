const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
const a = data.slice(1, 1 + n);
const total = a.reduce((s, x) => s + x, 0);
let left = 0;
const out = [];
for (const x of a) { out.push(Math.abs(left - (total - left - x))); left += x; }
console.log(out.join(' '));
