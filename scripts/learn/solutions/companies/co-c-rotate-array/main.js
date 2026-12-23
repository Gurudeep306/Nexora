const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const n = Number(data[0]);
const k = Number(BigInt(data[1]) % BigInt(n)); // k can be 10^18: reduce with BigInt
const a = data.slice(2, 2 + n);
console.log(a.slice(n - k).concat(a.slice(0, n - k)).join(' ')); // the last k values move to the front
