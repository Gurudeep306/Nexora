const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = t[0], m = t[1];
const start = new Int32Array(n + 2), ind = new Int32Array(n + 1);
for (let i = 0; i < m; i++) {
  start[t[2 + 2 * i] + 1]++;
  ind[t[3 + 2 * i]]++;
}
for (let u = 1; u <= n + 1; u++) start[u] += start[u - 1];
const fill = start.slice(), nb = new Int32Array(m);
for (let i = 0; i < m; i++) nb[fill[t[2 + 2 * i]]++] = t[3 + 2 * i];
const d = new Int32Array(n + 1); // most arrows on a path ending here
const q = new Int32Array(n);
let head = 0, tail = 0, best = 0;
for (let x = 1; x <= n; x++) if (ind[x] === 0) q[tail++] = x;
while (head < tail) {
  const u = q[head++];
  if (d[u] > best) best = d[u];
  for (let j = start[u]; j < start[u + 1]; j++) {
    const v = nb[j];
    if (d[u] + 1 > d[v]) d[v] = d[u] + 1;
    if (--ind[v] === 0) q[tail++] = v;
  }
}
console.log(best);
