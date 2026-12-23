const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const d = new Int32Array(2052);
for (let i = 0; i < n; i++) {
  d[v[1 + 2 * i]]++;
  d[v[2 + 2 * i]]--;
}
let run = 0, best = 0, year = 1950;
for (let y = 1950; y <= 2050; y++) {
  run += d[y];
  if (run > best) { best = run; year = y; }
}
console.log(String(year));
