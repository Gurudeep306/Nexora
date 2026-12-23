const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let p = 0;
const next = () => data[p++];
// Plain numbers are exact only up to 2^53; BigInt is exact for any size.
const a = BigInt(next()), b = BigInt(next());
console.log((a + b).toString());
