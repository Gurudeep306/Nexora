const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = t[0], m = t[1];
const ind = new Int32Array(n + 1), out = new Int32Array(n + 1);
for (let i = 0; i < m; i++) {
  out[t[2 + 2 * i]]++; // u trusts someone
  ind[t[3 + 2 * i]]++; // v is trusted by one more person
}
let ans = -1;
for (let x = 1; x <= n; x++) {
  if (ind[x] === n - 1 && out[x] === 0) { ans = x; break; }
}
console.log(ans);
