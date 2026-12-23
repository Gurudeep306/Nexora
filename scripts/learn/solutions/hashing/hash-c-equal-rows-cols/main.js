const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
const at = (r, c) => data[1 + r * n + c];
const rows = new Map();
for (let r = 0; r < n; r++) {
  const key = data.slice(1 + r * n, 1 + (r + 1) * n).join(',');    // commas keep 1,23 apart from 12,3
  rows.set(key, (rows.get(key) ?? 0) + 1);
}
let ans = 0;
for (let c = 0; c < n; c++) {
  const col = [];
  for (let r = 0; r < n; r++) col.push(at(r, c));
  ans += rows.get(col.join(',')) ?? 0;
}
console.log(ans);
