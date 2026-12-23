const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
const x = [], y = [];
for (let i = 0; i < n; i++) { x.push(data[1 + 2 * i]); y.push(data[2 + 2 * i]); }
let total = 0;
const d = new Map();
for (let i = 0; i < n; i++) {
  d.clear();
  for (let j = 0; j < n; j++) {
    if (j === i) continue;
    const dx = x[j] - x[i], dy = y[j] - y[i];
    const key = dx * dx + dy * dy;
    const c = d.get(key) ?? 0;
    total += 2 * c;
    d.set(key, c + 1);
  }
}
console.log(String(total));
