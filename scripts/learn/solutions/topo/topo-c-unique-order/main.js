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
const free = new Int32Array(n);
let top = 0, done = 0, many = false;
for (let x = 1; x <= n; x++) if (ind[x] === 0) free[top++] = x;
while (top > 0) {
  if (top > 1) many = true; // two choices for the next place: two orders
  const u = free[--top];
  done++;
  for (let j = start[u]; j < start[u + 1]; j++) if (--ind[nb[j]] === 0) free[top++] = nb[j];
}
console.log(done < n ? 'IMPOSSIBLE' : many ? 'MANY' : 'UNIQUE');
