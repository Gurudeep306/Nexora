const [n, m, k] = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
let lo = 1, hi = n * m;
while (lo < hi) {
  const mid = Math.floor((lo + hi) / 2);
  let cnt = 0;
  const top = Math.min(n, mid);
  for (let i = 1; i <= top; i++) cnt += Math.min(m, Math.floor(mid / i));
  if (cnt >= k) hi = mid; else lo = mid + 1;
}
console.log(lo);
