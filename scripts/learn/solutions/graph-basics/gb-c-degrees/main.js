const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = t[0], m = t[1];
const deg = new Int32Array(n + 1);
for (let i = 0; i < m; i++) {
  // each edge adds one to both of its ends
  deg[t[2 + 2 * i]]++;
  deg[t[3 + 2 * i]]++;
}
console.log(Array.from(deg.subarray(1)).join(' '));
