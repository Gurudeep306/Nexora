const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = t[0], m = t[1];
const pos = new Int32Array(n + 1);
for (let i = 0; i < n; i++) pos[t[2 + 2 * m + i]] = i; // where task x sits
let ok = true;
for (let i = 0; i < m && ok; i++) {
  if (pos[t[2 + 2 * i]] >= pos[t[3 + 2 * i]]) ok = false; // this arrow points backwards
}
console.log(ok ? 'YES' : 'NO');
