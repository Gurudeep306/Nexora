const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(BigInt);
// BigInt: products reach 1e18, beyond the 2^53 a double holds exactly
const n = Number(data[0]);
const max = (...v) => v.reduce((m, x) => (x > m ? x : m));
const min = (...v) => v.reduce((m, x) => (x < m ? x : m));
let hi = data[1], lo = data[1], best = data[1]; // largest and smallest product ending here
for (let i = 2; i <= n; i++) {
  const x = data[i], p = hi * x, q = lo * x;
  hi = max(x, p, q); // both from the old values
  lo = min(x, p, q);
  best = max(best, hi);
}
console.log(best.toString());
