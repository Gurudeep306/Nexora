const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], k = v[1];
// distance² ≤ 2·10⁸ and index < 2·10⁵, so d·2²⁰ + i stays below 2⁵³
const key = new Float64Array(n);
for (let i = 0; i < n; i++) {
  const x = v[2 + 2 * i], y = v[3 + 2 * i];
  key[i] = (x * x + y * y) * 1048576 + i;
}
key.sort();
const out = [];
for (let i = 0; i < k; i++) out.push(key[i] % 1048576 + 1);
console.log(out.join(' '));
