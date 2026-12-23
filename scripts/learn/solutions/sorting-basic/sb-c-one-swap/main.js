const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const a = v.slice(1, 1 + n);
const b = Float64Array.from(a).sort();
let diff = 0;
for (let i = 0; i < n; i++) if (a[i] !== b[i]) diff++;
console.log(diff === 0 || diff === 2 ? 'YES' : 'NO');
