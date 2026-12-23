const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const a = v.slice(1, 1 + n);
let w = 0;
for (let r = 0; r < n; r++) if (w < 2 || a[r] !== a[w - 2]) a[w++] = a[r];
console.log(`${w}\n${a.slice(0, w).join(' ')}`);
