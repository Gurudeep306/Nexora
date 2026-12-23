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
// a binary min-heap of node numbers
const h = new Int32Array(n + 1);
let size = 0;
function push(x) {
  let i = size++;
  h[i] = x;
  while (i > 0) {
    const p = (i - 1) >> 1;
    if (h[p] <= h[i]) break;
    [h[p], h[i]] = [h[i], h[p]];
    i = p;
  }
}
function pop() {
  const top = h[0];
  h[0] = h[--size];
  let i = 0;
  for (;;) {
    const l = 2 * i + 1, r = l + 1;
    let s = i;
    if (l < size && h[l] < h[s]) s = l;
    if (r < size && h[r] < h[s]) s = r;
    if (s === i) break;
    [h[s], h[i]] = [h[i], h[s]];
    i = s;
  }
  return top;
}
for (let x = 1; x <= n; x++) if (ind[x] === 0) push(x);
const order = [];
while (size > 0) {
  const u = pop(); // the smallest free course goes next
  order.push(u);
  for (let j = start[u]; j < start[u + 1]; j++) if (--ind[nb[j]] === 0) push(nb[j]);
}
console.log(order.length === n ? order.join(' ') : 'IMPOSSIBLE');
