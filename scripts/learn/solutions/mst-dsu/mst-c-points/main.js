const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = data[0];
const x = new Float64Array(n), y = new Float64Array(n);
for (let i = 0; i < n; i++) { x[i] = data[1 + 2 * i]; y[i] = data[2 + 2 * i]; }
const best = new Float64Array(n).fill(Infinity);
const done = new Uint8Array(n);
best[0] = 0;
let total = 0;
for (let it = 0; it < n; it++) {
  let u = -1;
  for (let v = 0; v < n; v++) if (!done[v] && (u < 0 || best[v] < best[u])) u = v;
  done[u] = 1;
  total += best[u];
  for (let v = 0; v < n; v++) {
    if (done[v]) continue;
    const c = Math.abs(x[u] - x[v]) + Math.abs(y[u] - y[v]); // computed on the fly
    if (c < best[v]) best[v] = c;
  }
}
console.log(total);
