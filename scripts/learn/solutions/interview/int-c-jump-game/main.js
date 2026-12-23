const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
let reach = 0, ok = true; // farthest stone reachable so far
for (let i = 0; i < n; i++) {
  if (i > reach) { ok = false; break; } // nothing earlier gets here
  reach = Math.max(reach, i + data[1 + i]);
}
console.log(ok ? 'YES' : 'NO');
