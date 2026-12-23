const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const M = 1000000007n;
const n = Number(data[0]);
// BigInt: products reach 1e18, beyond the 2^53 a double holds exactly
const a = [];
for (let i = 1; i <= n; i++) a.push(((BigInt(data[i]) % M) + M) % M);
const out = new Array(n);
let pre = 1n;
for (let i = 0; i < n; i++) { out[i] = pre; pre = (pre * a[i]) % M; }    // product to the left
let suf = 1n;
for (let i = n - 1; i >= 0; i--) { out[i] = (out[i] * suf) % M; suf = (suf * a[i]) % M; }   // times the right
console.log(out.join(' '));
