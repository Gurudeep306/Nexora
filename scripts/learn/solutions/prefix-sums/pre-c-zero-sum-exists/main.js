const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
const seen = new Set([0]);
let p = 0, found = false;
for (let i = 1; i <= n; i++) {
  p += data[i];
  if (seen.has(p)) { found = true; break; }
  seen.add(p);
}
console.log(found ? 'YES' : 'NO');
