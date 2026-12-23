const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = data[0], m = data[1], k = data[2 + 3 * m];
let d = new Array(n + 1).fill(Infinity);
d[1] = 0;
for (let round = 0; round <= k; round++) { // k + 1 flights at most
  const nd = d.slice(); // read only last round's prices
  for (let i = 0; i < m; i++) {
    const u = data[2 + 3 * i], v = data[3 + 3 * i], w = data[4 + 3 * i];
    if (d[u] + w < nd[v]) nd[v] = d[u] + w;
  }
  d = nd;
}
console.log(d[n] === Infinity ? -1 : d[n]);
