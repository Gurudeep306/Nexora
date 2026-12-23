const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = t[0], m = t[1];
const start = new Int32Array(n + 2), ind = new Int32Array(n + 1);
for (let i = 0; i < m; i++) {
  start[t[2 + 3 * i] + 1]++;
  ind[t[3 + 3 * i]]++;
}
for (let u = 1; u <= n + 1; u++) start[u] += start[u - 1];
const fill = start.slice(), nb = new Int32Array(m), wt = new Float64Array(m);
for (let i = 0; i < m; i++) {
  const j = fill[t[2 + 3 * i]]++;
  nb[j] = t[3 + 3 * i];
  wt[j] = t[4 + 3 * i];
}
const a = t[2 + 3 * m], b = t[3 + 3 * m];
const best = new Float64Array(n + 1).fill(-Infinity); // -Infinity: not reachable from a
best[a] = 0; // sums stay below 2^53, so doubles are exact
const q = new Int32Array(n);
let head = 0, tail = 0;
for (let x = 1; x <= n; x++) if (ind[x] === 0) q[tail++] = x;
while (head < tail) {
  const u = q[head++];
  for (let j = start[u]; j < start[u + 1]; j++) {
    const v = nb[j];
    if (best[u] > -Infinity && best[u] + wt[j] > best[v]) best[v] = best[u] + wt[j];
    if (--ind[v] === 0) q[tail++] = v;
  }
}
console.log(best[b] === -Infinity ? 'UNREACHABLE' : String(best[b]));
