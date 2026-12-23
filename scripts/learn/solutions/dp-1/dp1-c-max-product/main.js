// every product is below 2^53 in absolute value, so plain numbers are exact
const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = v[0];
let hi = v[1], lo = v[1], best = v[1]; // largest and smallest product ending here
for (let i = 2; i <= n; i++) {
  const x = v[i];
  const nh = Math.max(x, hi * x, lo * x), nl = Math.min(x, hi * x, lo * x);
  hi = nh === 0 ? 0 : nh; lo = nl === 0 ? 0 : nl;   // avoid printing -0
  best = Math.max(best, hi);
}
console.log(best === 0 ? 0 : best);
