const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const d = new Int32Array(1000002);
for (let i = 0; i < n; i++) {
  d[v[1 + 2 * i]]++;
  d[v[2 + 2 * i] + 1]--;
}
const k = v[1 + 2 * n];
let run = 0, cnt = 0;
for (let x = 0; x <= 1000000; x++) {
  run += d[x];
  if (run >= k) cnt++;
}
console.log(String(cnt));
