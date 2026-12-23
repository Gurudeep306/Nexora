const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let p = 0;

const n = Number(data[p++]);
let x = 0;
for (let i = 0; i <= n; i++) x ^= i;
for (let i = 0; i < n; i++) x ^= Number(data[p++]);
console.log(x);
