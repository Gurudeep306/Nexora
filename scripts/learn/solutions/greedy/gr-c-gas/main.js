const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = v[0];
let total = 0, tank = 0, start = 0;             // |sums| ≤ 2e14: exact in a double
for (let i = 0; i < n; i++) {
  const d = v[1 + i] - v[1 + n + i];
  total += d; tank += d;
  if (tank < 0) { start = i + 1; tank = 0; }    // starts up to i all fail
}
console.log(String(total < 0 ? -1 : start));
