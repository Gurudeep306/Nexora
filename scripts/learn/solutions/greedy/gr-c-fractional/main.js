const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = v[0];
let W = v[1];
const it = [];                                  // [weight, value]
for (let i = 0; i < n; i++) it.push([v[2 + 2 * i], v[3 + 2 * i]]);
it.sort((a, b) => b[1] * a[0] - a[1] * b[0]);   // higher value per kilo first
let S = 0, p = 0, q = 1;
for (const [w, val] of it) {
  if (w <= W) { S += val; W -= w; continue; }   // take it whole
  if (W > 0) { p = val * W; q = w; }            // cut the last item to fit
  break;
}
const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
let num = S * q + p;                            // at most about 1e13, exact
const g = gcd(num, q);
num /= g; q /= g;
console.log(q === 1 ? String(num) : num + '/' + q);
