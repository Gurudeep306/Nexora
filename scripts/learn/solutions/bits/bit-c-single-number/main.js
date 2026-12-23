const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let p = 0;

const n = Number(data[p++]);
let x = 0;
for (let i = 0; i < n; i++) x ^= Number(data[p++]);   // values < 2^31, so 32-bit XOR is safe
console.log(x);
