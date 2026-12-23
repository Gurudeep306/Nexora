const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
const cnt = new Map();
let pairs = 0;
for (let i = 1; i <= n; i++) {
  const c = cnt.get(data[i]) ?? 0;
  pairs += c;
  cnt.set(data[i], c + 1);
}
console.log(String(pairs));
