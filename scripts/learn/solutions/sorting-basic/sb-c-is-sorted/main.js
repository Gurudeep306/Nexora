const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
let ok = true;
for (let i = 2; i <= n && ok; i++) if (v[i - 1] > v[i]) ok = false;
console.log(ok ? 'YES' : 'NO');
