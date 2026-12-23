const [n, k] = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
let j = 0;                                   // J(1) = 0
for (let m = 2; m <= n; m++) j = (j + k) % m;   // J(m) from J(m - 1), bottom-up
console.log(String(j + 1));
