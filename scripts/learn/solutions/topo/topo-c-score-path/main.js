const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = t[0], m = t[1], p = 2 + n;
const start = new Int32Array(n + 2), ind = new Int32Array(n + 1);
for (let i = 0; i < m; i++) {
  start[t[p + 2 * i] + 1]++;
  ind[t[p + 2 * i + 1]]++;
}
for (let u = 1; u <= n + 1; u++) start[u] += start[u - 1];
const fill = start.slice(), nb = new Int32Array(m);
for (let i = 0; i < m; i++) nb[fill[t[p + 2 * i]]++] = t[p + 2 * i + 1];
const best = new Float64Array(n + 1); // sums stay below 2^53
for (let v = 1; v <= n; v++) best[v] = t[1 + v]; // a path may start at any node
const q = new Int32Array(n);
let head = 0, tail = 0, ans = -Infinity;
for (let x = 1; x <= n; x++) if (ind[x] === 0) q[tail++] = x;
while (head < tail) {
  const u = q[head++];
  if (best[u] > ans) ans = best[u];
  for (let j = start[u]; j < start[u + 1]; j++) {
    const v = nb[j];
    if (best[u] + t[1 + v] > best[v]) best[v] = best[u] + t[1 + v]; // extend the best path into u
    if (--ind[v] === 0) q[tail++] = v;
  }
}
console.log(String(ans));
