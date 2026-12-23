const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = v[0];
let reach = 0, ok = true;
for (let i = 0; i < n; i++) {
  if (i > reach) { ok = false; break; }         // square i is cut off
  reach = Math.max(reach, i + v[1 + i]);
}
console.log(ok ? 'YES' : 'NO');
