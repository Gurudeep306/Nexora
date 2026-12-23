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
const best = new Int32Array(n + 1).fill(-1); // most flights from u to n
best[n] = 0;
for (let k = tail - 1; k >= 0; k--) {
  const u = order[k];
  if (u === n) continue;
  for (let j = start[u]; j < start[u + 1]; j++) {
    const v = nb[j];
    if (best[v] >= 0 && best[v] + 1 > best[u]) best[u] = best[v] + 1;
  }
}
if (best[1] < 0) console.log('IMPOSSIBLE');
else {
  const route = [1];
  let u = 1;
  while (u !== n) { // the smallest next city that keeps the route longest
    let pick = n + 1;
    for (let j = start[u]; j < start[u + 1]; j++) {
      const v = nb[j];
      if (best[v] === best[u] - 1 && v < pick) pick = v;
    }
    u = pick;
    route.push(u);
  }
  console.log(route.length + '\n' + route.join(' '));
}
