const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
const seen = new Set();
let ans = -1;
for (let i = 1; i <= n; i++) {
  if (seen.has(data[i])) { ans = data[i]; break; }
  seen.add(data[i]);
}
console.log(ans);
