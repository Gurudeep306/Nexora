const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const n = Number(data[0]);
const cnt = new Map();
let pairs = 0;
for (let i = 0; i < n; i++) {
  const key = data[1 + 2 * i] + ',' + data[2 + 2 * i];     // the comma keeps 1,23 and 12,3 apart
  const c = cnt.get(key) ?? 0;
  pairs += c;
  cnt.set(key, c + 1);
}
console.log(String(pairs));
