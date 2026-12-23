const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let p = 0;

const n = Number(data[p++]);
const bits = new Int32Array(n + 1);
for (let i = 1; i <= n; i++) bits[i] = bits[i >> 1] + (i & 1);
console.log(Array.from(bits).join(' '));
