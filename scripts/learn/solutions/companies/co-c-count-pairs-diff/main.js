const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0], d = data[1];
const cnt = new Map();
for (let i = 2; i < 2 + n; i++) cnt.set(data[i], (cnt.get(data[i]) || 0) + 1);
let ans = 0;
for (const [x, c] of cnt) {
  if (d === 0) ans += (c * (c - 1)) / 2; // pairs inside one group
  else ans += c * (cnt.get(x + d) || 0); // count each pair from its smaller value
}
console.log(String(ans));
