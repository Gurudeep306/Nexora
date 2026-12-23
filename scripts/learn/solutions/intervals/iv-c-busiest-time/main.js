const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const S = new Float64Array(n), E = new Float64Array(n);
for (let i = 0; i < n; i++) { S[i] = v[1 + 2 * i]; E[i] = v[2 + 2 * i]; }
S.sort();
E.sort();
let cnt = 0, best = 0, at = 0, j = 0;
for (const s of S) {
  while (E[j] <= s) { j++; cnt--; }
  cnt++;
  if (cnt > best) { best = cnt; at = s; }
}
console.log(best + ' ' + at);
