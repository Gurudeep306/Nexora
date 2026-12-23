const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = t[0], m = t[1];
const start = new Int32Array(n + 2), ind = new Int32Array(n + 1), nb = new Int32Array(m), q = new Int32Array(n);
function acyclic(k) { // do the first k rules still allow an order?
  start.fill(0);
  ind.fill(0);
  for (let i = 0; i < k; i++) {
    start[t[2 + 2 * i] + 1]++;
    ind[t[3 + 2 * i]]++;
  }
  for (let u = 1; u <= n + 1; u++) start[u] += start[u - 1];
  const fill = start.slice();
  for (let i = 0; i < k; i++) nb[fill[t[2 + 2 * i]]++] = t[3 + 2 * i];
  let head = 0, tail = 0;
  for (let x = 1; x <= n; x++) if (ind[x] === 0) q[tail++] = x;
  while (head < tail) {
    const u = q[head++];
    for (let j = start[u]; j < start[u + 1]; j++) if (--ind[nb[j]] === 0) q[tail++] = nb[j];
  }
  return tail === n;
}
if (acyclic(m)) console.log(0);
else {
  let lo = 1, hi = m;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (acyclic(mid)) lo = mid + 1; // still fine: the cycle closes later
    else hi = mid;
  }
  console.log(lo);
}
