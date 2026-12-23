const [a, b, k] = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const gcd = (x, y) => (y === 0 ? x : gcd(y, x % y));
const l = (a / gcd(a, b)) * b;
let lo = 1, hi = k * Math.min(a, b);
while (lo < hi) {
  const mid = Math.floor((lo + hi) / 2);
  if (Math.floor(mid / a) + Math.floor(mid / b) - Math.floor(mid / l) >= k) hi = mid;
  else lo = mid + 1;
}
console.log(lo);
