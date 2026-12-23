const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], p = v[1];
const a = v.slice(2, 2 + n);
const x = a[p];
let ans = 0;
for (let i = 0; i < n; i++) if (a[i] < x || (a[i] === x && i < p)) ans++;
console.log(String(ans));
