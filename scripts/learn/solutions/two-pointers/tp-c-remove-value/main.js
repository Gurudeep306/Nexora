const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], val = v[1];
const a = v.slice(2, 2 + n);
let w = 0;
for (let r = 0; r < n; r++) if (a[r] !== val) a[w++] = a[r];
console.log(w ? `${w}\n${a.slice(0, w).join(' ')}` : '0');
