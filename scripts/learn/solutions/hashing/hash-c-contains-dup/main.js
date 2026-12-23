const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const n = Number(data[0]);
const seen = new Set();
let dup = false;
for (let i = 1; i <= n && !dup; i++) {
  const x = Number(data[i]);
  if (seen.has(x)) dup = true;
  seen.add(x);
}
console.log(dup ? 'YES' : 'NO');
