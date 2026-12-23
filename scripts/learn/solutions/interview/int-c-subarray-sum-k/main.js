const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0], k = data[1];
const seen = new Map([[0, 1]]); // the empty start
let P = 0, cnt = 0;
for (let i = 0; i < n; i++) {
  P += data[2 + i];
  cnt += seen.get(P - k) || 0; // earlier totals that leave exactly k
  seen.set(P, (seen.get(P) || 0) + 1);
}
console.log(String(cnt));
