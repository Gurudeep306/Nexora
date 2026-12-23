const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], k = v[1];
const d = new Float64Array(n + 2);
for (let i = 0; i < k; i++) {
  const a = v[2 + 3 * i], b = v[3 + 3 * i], c = v[4 + 3 * i];
  d[a] += c;
  d[b + 1] -= c;
}
const out = new Array(n);
let run = 0;            // at most 2·10^9: exact in a double
for (let i = 1; i <= n; i++) { run += d[i]; out[i - 1] = run; }
console.log(out.join(' '));
