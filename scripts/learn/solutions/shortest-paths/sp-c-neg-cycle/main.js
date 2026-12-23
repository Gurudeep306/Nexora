const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = data[0], m = data[1];
const d = new Array(n + 1).fill(0); // a virtual node points to everyone with weight 0
let ans = 'YES';
for (let round = 1; round <= n; round++) {
  let changed = false;
  for (let i = 0; i < m; i++) {
    const u = data[2 + 3 * i], v = data[3 + 3 * i], w = data[4 + 3 * i];
    if (d[u] + w < d[v]) { d[v] = d[u] + w; changed = true; }
  }
  if (!changed) { ans = 'NO'; break; }
}
console.log(ans); // YES: round n still improved something
