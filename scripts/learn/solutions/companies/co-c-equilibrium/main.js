const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
let total = 0;
for (let i = 1; i <= n; i++) total += data[i]; // at most 2*10^14: exact in a double
let left = 0, ans = -1; // left = sum of a[0..i-1]
for (let i = 0; i < n; i++) {
  const x = data[i + 1];
  if (left === total - left - x) { ans = i; break; }
  left += x;
}
console.log(String(ans));
