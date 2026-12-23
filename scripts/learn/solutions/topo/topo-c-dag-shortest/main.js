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
const s = t[2 + 3 * m];
const dist = new Float64Array(n + 1).fill(Infinity); // sums stay below 2^53
dist[s] = 0;
const q = new Int32Array(n);
let head = 0, tail = 0;
for (let x = 1; x <= n; x++) if (ind[x] === 0) q[tail++] = x;
while (head < tail) {
  const u = q[head++];
  for (let j = start[u]; j < start[u + 1]; j++) {
    const v = nb[j];
    if (dist[u] < Infinity && dist[u] + wt[j] < dist[v]) dist[v] = dist[u] + wt[j]; // relax once
    if (--ind[v] === 0) q[tail++] = v;
  }
}
const out = [];
for (let v = 1; v <= n; v++) out.push(dist[v] === Infinity ? 'INF' : String(dist[v]));
console.log(out.join(' '));
