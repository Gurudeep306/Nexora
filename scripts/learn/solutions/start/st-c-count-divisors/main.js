const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let p = 0;
const next = () => data[p++];
const n = Number(next());                 // up to 1e12 < 2^53: exact, and d * d stays exact
let c = 0;
for (let d = 1; d * d <= n; d++) {
  if (n % d === 0) c += d * d === n ? 1 : 2;   // d and n/d, once if equal
}
console.log(String(c));
