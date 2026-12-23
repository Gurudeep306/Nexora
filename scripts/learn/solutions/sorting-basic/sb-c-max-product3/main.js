const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const a = Float64Array.from(v.slice(1, 1 + n)).sort();
// products reach 10^18, beyond 2^53: use BigInt
const B = (i) => BigInt(a[i]);
const top = B(n - 1) * B(n - 2) * B(n - 3);
const twoNeg = B(0) * B(1) * B(n - 1);
console.log(String(top > twoNeg ? top : twoNeg));
