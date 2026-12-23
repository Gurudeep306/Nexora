const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], k = v[1];
const a = Float64Array.from(v.slice(2, 2 + n)).sort();
console.log(String(a[k - 1]));
