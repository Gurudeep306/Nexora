const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
const a = data.slice(1, 1 + n);
const cnt = new Map();
let total = 0;
for (let i = 0; i < n; i++) {
  for (let j = i + 1; j < n; j++) {
    const p = a[i] * a[j];
    const c = cnt.get(p) ?? 0;
    total += 8 * c;
    cnt.set(p, c + 1);
  }
}
console.log(String(total));
