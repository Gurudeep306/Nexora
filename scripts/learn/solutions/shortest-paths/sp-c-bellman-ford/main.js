const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = data[0], m = data[1];
const eu = [], ev = [], ew = [];
const adj = Array.from({ length: n + 1 }, () => []);
for (let i = 0; i < m; i++) {
  eu.push(data[2 + 3 * i]); ev.push(data[3 + 3 * i]); ew.push(data[4 + 3 * i]);
  adj[eu[i]].push(ev[i]);
}
const d = new Array(n + 1).fill(Infinity);
d[1] = 0;
for (let round = 1; round < n; round++) { // at most n - 1 rounds
  let changed = false;
  for (let i = 0; i < m; i++) {
    if (d[eu[i]] !== Infinity && d[eu[i]] + ew[i] < d[ev[i]]) { d[ev[i]] = d[eu[i]] + ew[i]; changed = true; }
  }
  if (!changed) break;
}
const neg = new Uint8Array(n + 1), st = [];
for (let i = 0; i < m; i++) { // still improving: a negative cycle feeds v
  if (d[eu[i]] !== Infinity && d[eu[i]] + ew[i] < d[ev[i]] && !neg[ev[i]]) { neg[ev[i]] = 1; st.push(ev[i]); }
}
while (st.length) { // and everything v can reach
  const u = st.pop();
  for (const v of adj[u]) if (!neg[v]) { neg[v] = 1; st.push(v); }
}
const out = [];
for (let v = 1; v <= n; v++) out.push(neg[v] ? '-INF' : d[v] === Infinity ? 'INF' : String(d[v]));
console.log(out.join(' '));
