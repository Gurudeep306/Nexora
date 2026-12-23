const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0], k = data[1];
const cnt = new Map();
for (let i = 2; i < 2 + n; i++) cnt.set(data[i], (cnt.get(data[i]) ?? 0) + 1);
let ans = 0;
for (const [x, c] of cnt) {
  if (k === 0) { if (c >= 2) ans++; }
  else if (cnt.has(x + k)) ans++;
}
console.log(ans);
