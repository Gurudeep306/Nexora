const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
// XOR of 0..n and of all inputs: every present number cancels itself
let x = 0;
for (let i = 0; i <= n; i++) x ^= i;
for (let i = 1; i <= n; i++) x ^= data[i];
console.log(String(x));
