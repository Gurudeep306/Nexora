const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], S = v[1];
const P = new Float64Array(n + 1);
for (let i = 0; i < n; i++) P[i + 1] = P[i] + v[2 + i];
const dq = new Int32Array(n + 1);
let h = 0, t = 0, best = n + 1;
for (let j = 0; j <= n; j++) {
  while (t > h && P[j] - P[dq[h]] >= S) { if (j - dq[h] < best) best = j - dq[h]; h++; }
  while (t > h && P[dq[t - 1]] >= P[j]) t--;
  dq[t++] = j;
}
console.log(String(best > n ? -1 : best));
