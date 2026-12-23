const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = data[0];
const best = new Float64Array(n).fill(Infinity);
const done = new Uint8Array(n);
best[0] = 0;
let total = 0;
for (let it = 0; it < n; it++) {
  let u = -1;
  for (let v = 0; v < n; v++) if (!done[v] && (u < 0 || best[v] < best[u])) u = v; // cheapest to attach
  done[u] = 1;
  total += best[u];
  const row = 1 + u * n;
  for (let v = 0; v < n; v++) if (!done[v] && data[row + v] < best[v]) best[v] = data[row + v];
}
console.log(total);
