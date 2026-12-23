// Tarjan, iterative: comp[v] = group number, numbered in the order groups close
// (so an arrow between groups always goes from a higher number to a lower one).
function sccLabels(n, start, to) {
  const disc = new Int32Array(n + 1), low = new Int32Array(n + 1), it = new Int32Array(n + 1);
  const st = new Int32Array(n + 1), cs = new Int32Array(n + 1), on = new Uint8Array(n + 1);
  const comp = new Int32Array(n + 1).fill(-1);
  let timer = 0, k = 0, sp = 0, cp = 0;
  for (let s = 1; s <= n; s++) {
    if (disc[s]) continue;
    disc[s] = low[s] = ++timer; it[s] = start[s];
    st[sp++] = s; on[s] = 1; cs[cp++] = s;
    while (cp > 0) {
      const u = cs[cp - 1];
      if (it[u] < start[u + 1]) {
        const v = to[it[u]++];
        if (!disc[v]) {
          disc[v] = low[v] = ++timer; it[v] = start[v];
          st[sp++] = v; on[v] = 1; cs[cp++] = v;
        } else if (on[v] && disc[v] < low[u]) low[u] = disc[v];
      } else {
        cp--;
        if (cp > 0 && low[u] < low[cs[cp - 1]]) low[cs[cp - 1]] = low[u];
        if (low[u] === disc[u]) {
          let x;
          do { x = st[--sp]; on[x] = 0; comp[x] = k; } while (x !== u);
          k++;
        }
      }
    }
  }
  return [k, comp];
}

// Arrows u → v as a compressed list: the targets of u are to[start[u] .. start[u+1]-1].
function csr(n, eu, ev) {
  const start = new Int32Array(n + 2);
  for (const u of eu) start[u + 1]++;
  for (let u = 1; u <= n + 1; u++) start[u] += start[u - 1];
  const fill = start.slice(), to = new Int32Array(eu.length);
  for (let i = 0; i < eu.length; i++) to[fill[eu[i]]++] = ev[i];
  return [start, to];
}

const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = data[0], m = data[1];
const eu = new Int32Array(m), ev = new Int32Array(m);
for (let i = 0; i < m; i++) { eu[i] = data[2 + 2 * i]; ev[i] = data[3 + 2 * i]; }
const [start, to] = csr(n, eu, ev);
const [k, comp] = sccLabels(n, start, to);
const size = new Int32Array(k), self = new Uint8Array(n + 1);
for (let v = 1; v <= n; v++) size[comp[v]]++;
for (let i = 0; i < m; i++) if (eu[i] === ev[i]) self[eu[i]] = 1;
let ans = 0;
for (let v = 1; v <= n; v++) if (size[comp[v]] > 1 || self[v]) ans++;
console.log(ans);
