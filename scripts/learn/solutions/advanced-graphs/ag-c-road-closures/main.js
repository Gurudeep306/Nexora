// Undirected low-links, iterative (a recursive DFS can be 10^5 calls deep).
// Returns bridge[i] per road, cut[v] per town, sub[v] = towns in v's DFS subtree,
// and pe[v] = the road to v's DFS parent (-1 at a root).
function lowLinks(n, eu, ev) {
  const m = eu.length;
  const start = new Int32Array(n + 2), nb = new Int32Array(2 * m), id = new Int32Array(2 * m);
  for (let i = 0; i < m; i++) { start[eu[i] + 1]++; start[ev[i] + 1]++; }
  for (let u = 1; u <= n + 1; u++) start[u] += start[u - 1];
  const fill = start.slice();
  for (let i = 0; i < m; i++) {
    nb[fill[eu[i]]] = ev[i]; id[fill[eu[i]]++] = i;
    nb[fill[ev[i]]] = eu[i]; id[fill[ev[i]]++] = i;
  }
  const tin = new Int32Array(n + 1), low = new Int32Array(n + 1), it = new Int32Array(n + 1);
  const kids = new Int32Array(n + 1), cs = new Int32Array(n + 1);
  const sub = new Int32Array(n + 1).fill(1), pe = new Int32Array(n + 1).fill(-1);
  const bridge = new Uint8Array(m), cut = new Uint8Array(n + 1);
  let timer = 0;
  for (let s = 1; s <= n; s++) {
    if (tin[s]) continue;
    let cp = 0;
    tin[s] = low[s] = ++timer; it[s] = start[s]; cs[cp++] = s;
    while (cp > 0) {
      const u = cs[cp - 1];
      if (it[u] < start[u + 1]) {
        const v = nb[it[u]], i = id[it[u]++];
        if (i === pe[u]) continue;                           // the road we came in on
        if (tin[v]) { if (tin[v] < low[u]) low[u] = tin[v]; } // back edge
        else { tin[v] = low[v] = ++timer; it[v] = start[v]; pe[v] = i; cs[cp++] = v; }
      } else {
        cp--;
        if (cp === 0) break;
        const p = cs[cp - 1];
        if (low[u] < low[p]) low[p] = low[u];
        sub[p] += sub[u]; kids[p]++;
        if (low[u] > tin[p]) bridge[pe[u]] = 1;
        if (low[u] >= tin[p] && pe[p] !== -1) cut[p] = 1;
      }
    }
    if (kids[s] >= 2) cut[s] = 1;
  }
  return { bridge, cut, sub, pe };
}

const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = data[0], m = data[1];
const eu = new Int32Array(m), ev = new Int32Array(m);
for (let i = 0; i < m; i++) { eu[i] = data[2 + 2 * i]; ev[i] = data[3 + 2 * i]; }
const { bridge, cut, sub, pe } = lowLinks(n, eu, ev);
const child = new Int32Array(m);
for (let v = 1; v <= n; v++) if (pe[v] !== -1) child[pe[v]] = v;
let pos = 2 + 2 * m;
const q = data[pos++];
const out = [];
// at most 5*10^4 * 5*10^4 = 2.5*10^9 pairs: exact in a double
for (let j = 0; j < q; j++) {
  const i = data[pos++] - 1;
  out.push(bridge[i] ? sub[child[i]] * (n - sub[child[i]]) : 0);
}
console.log(out.join('\n'));
