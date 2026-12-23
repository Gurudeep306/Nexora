const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const a = Float64Array.from(v.slice(1, 1 + n)).sort();
let best = 0;
for (let i = 1; i < n; i++) best = Math.max(best, a[i] - a[i - 1]);
console.log(String(best));
