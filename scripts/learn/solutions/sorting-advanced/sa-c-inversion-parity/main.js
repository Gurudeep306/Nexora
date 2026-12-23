const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const seen = new Uint8Array(n + 1);
let cycles = 0;
for (let i = 1; i <= n; i++) {
  if (seen[i]) continue;
  cycles++;
  for (let j = i; !seen[j]; j = v[j]) seen[j] = 1;   // v[j] is p[j] (1-based)
}
console.log((n - cycles) % 2 === 0 ? 'EVEN' : 'ODD');
