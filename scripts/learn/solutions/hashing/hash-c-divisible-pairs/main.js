const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0], k = data[1];
const seen = new Map();
let pairs = 0;
for (let i = 2; i < 2 + n; i++) {
  const r = data[i] % k;
  pairs += seen.get((k - r) % k) ?? 0;
  seen.set(r, (seen.get(r) ?? 0) + 1);
}
console.log(String(pairs));
