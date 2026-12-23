const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const a = v.slice(1, 1 + n);
const keys = Float64Array.from(new Set(a)).sort();
const rank = new Map();
keys.forEach((x, i) => rank.set(x, i));
console.log(a.map((x) => rank.get(x)).join(' '));
