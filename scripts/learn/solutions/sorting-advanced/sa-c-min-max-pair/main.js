const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const a = Float64Array.from(v.slice(1, 1 + n)).sort();
let best = -Infinity;
for (let i = 0; i < n / 2; i++) best = Math.max(best, a[i] + a[n - 1 - i]);
console.log(String(best));
