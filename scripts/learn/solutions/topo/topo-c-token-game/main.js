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
const order = new Int32Array(n);
let head = 0, tail = 0;
for (let x = 1; x <= n; x++) if (ind[x] === 0) order[tail++] = x;
while (head < tail) {
  const u = order[head++];
  for (let j = start[u]; j < start[u + 1]; j++) if (--ind[nb[j]] === 0) order[tail++] = nb[j];
}
const win = new Uint8Array(n + 1);
for (let k = n - 1; k >= 0; k--) { // every move from u is already settled
  const u = order[k];
  for (let j = start[u]; j < start[u + 1]; j++) if (!win[nb[j]]) { win[u] = 1; break; }
}
let s = '';
for (let u = 1; u <= n; u++) s += win[u] ? 'W' : 'L';
console.log(s);
