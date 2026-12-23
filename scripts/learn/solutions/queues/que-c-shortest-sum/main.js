const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const [n, k] = data;
const P = new Float64Array(n + 1);          // exact: sums stay below 2^53
for (let i = 0; i < n; i++) P[i + 1] = P[i] + data[2 + i];
const d = new Int32Array(n + 1);
let h = 0, t = 0;                            // starts with increasing prefix sums
let best = n + 1;
for (let j = 0; j <= n; j++) {
  while (h < t && P[j] - P[d[h]] >= k) { best = Math.min(best, j - d[h]); h++; }   // found its partner
  while (h < t && P[d[t - 1]] >= P[j]) t--;     // beaten by j: later and no larger
  d[t++] = j;
}
console.log(best <= n ? best : -1);
