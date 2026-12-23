const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = data[0], m = data[1];
const eu = [], ev = [], ew = [];
const adj = Array.from({ length: n + 1 }, () => []), radj = Array.from({ length: n + 1 }, () => []);
for (let i = 0; i < m; i++) {
  eu.push(data[2 + 3 * i]); ev.push(data[3 + 3 * i]); ew.push(-data[4 + 3 * i]); // negated
  adj[eu[i]].push(ev[i]);
  radj[ev[i]].push(eu[i]);
}
const d = new Array(n + 1).fill(Infinity);
d[1] = 0;
for (let round = 1; round < n; round++) {
  let changed = false;
  for (let i = 0; i < m; i++) {
    if (d[eu[i]] !== Infinity && d[eu[i]] + ew[i] < d[ev[i]]) { d[ev[i]] = d[eu[i]] + ew[i]; changed = true; }
  }
  if (!changed) break;
}
function spread(seeds, g) {
  const mark = new Uint8Array(n + 1), st = [];
  for (const x of seeds) if (!mark[x]) { mark[x] = 1; st.push(x); }
  while (st.length) {
    const u = st.pop();
    for (const v of g[u]) if (!mark[v]) { mark[v] = 1; st.push(v); }
  }
  return mark;
}
const seeds = [];
for (let i = 0; i < m; i++) if (d[eu[i]] !== Infinity && d[eu[i]] + ew[i] < d[ev[i]]) seeds.push(ev[i]); // fed by a positive loop
const unlimited = spread(seeds, adj), toN = spread([n], radj);
let bad = false;
for (let v = 1; v <= n; v++) if (unlimited[v] && toN[v]) bad = true;
console.log(bad ? -1 : -d[n]);
