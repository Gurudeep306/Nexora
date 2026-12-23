const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const S = new Float64Array(n), E = new Float64Array(n);
for (let i = 0; i < n; i++) { S[i] = v[1 + 2 * i]; E[i] = v[2 + 2 * i]; }
S.sort();
E.sort();
let rooms = 0, j = 0;
for (let i = 0; i < n; i++) {
  if (E[j] <= S[i]) j++;
  else rooms++;
}
console.log(String(rooms));
