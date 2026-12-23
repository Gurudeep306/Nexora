const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = data[0], m = data[1];
const N = n + 1, d = new Float64Array(N * N).fill(Infinity);
for (let i = 1; i <= n; i++) d[i * N + i] = 0;
for (let i = 0; i < m; i++) {
  const u = data[2 + 3 * i], v = data[3 + 3 * i], w = data[4 + 3 * i];
  if (w < d[u * N + v]) d[u * N + v] = d[v * N + u] = w; // keep the shortest parallel road
}
for (let k = 1; k <= n; k++) { // allow k as a middle stop
  for (let i = 1; i <= n; i++) {
    const dik = d[i * N + k];
    if (dik === Infinity) continue;
    for (let j = 1; j <= n; j++) {
      const c = dik + d[k * N + j];
      if (c < d[i * N + j]) d[i * N + j] = c;
    }
  }
}
const p = 2 + 3 * m, q = data[p], out = [];
for (let i = 0; i < q; i++) {
  const x = d[data[p + 1 + 2 * i] * N + data[p + 2 + 2 * i]];
  out.push(x === Infinity ? -1 : x);
}
console.log(out.join('\n'));
