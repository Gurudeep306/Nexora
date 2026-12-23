const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = v[0], t = v[1];
const can = new Uint8Array(t + 1);     // can[s]: some subset makes s
can[0] = 1;
for (let i = 0; i < n; i++) {
  const x = v[2 + i];
  for (let s = t; s >= x; s--) if (can[s - x]) can[s] = 1;   // downward: each number once
}
console.log(can[t] ? 'YES' : 'NO');
