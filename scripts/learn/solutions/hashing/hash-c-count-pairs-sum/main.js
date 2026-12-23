const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0], k = data[1];
const seen = new Map();
let pairs = 0;                       // at most 2e10, exact in a double
for (let i = 2; i < 2 + n; i++) {
  const x = data[i];
  pairs += seen.get(k - x) ?? 0;
  seen.set(x, (seen.get(x) ?? 0) + 1);
}
console.log(String(pairs));
