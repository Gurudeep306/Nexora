const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const a = v.slice(1, 1 + n);
a.sort((x, y) => Math.abs(x) - Math.abs(y) || x - y);
console.log(a.join(' '));
