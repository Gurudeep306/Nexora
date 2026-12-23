const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0], x = data[1];
const seen = new Map();
let pairs = 0;
for (let i = 2; i < 2 + n; i++) {
  const a = data[i];                       // below 2^30, so ^ on 32-bit ints is safe
  pairs += seen.get(a ^ x) ?? 0;
  seen.set(a, (seen.get(a) ?? 0) + 1);
}
console.log(String(pairs));
