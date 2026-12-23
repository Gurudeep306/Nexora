const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0], h = data[1];
const p = data.slice(2, 2 + n);
let lo = 1, hi = Math.max(...p);
while (lo < hi) { // first speed that works
  const mid = Math.floor((lo + hi) / 2);
  let t = 0;
  for (const x of p) t += Math.ceil(x / mid); // exact: totals stay below 2^53
  if (t <= h) hi = mid;
  else lo = mid + 1;
}
console.log(String(lo));
