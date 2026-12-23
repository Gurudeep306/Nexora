const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = t[0], m = t[1];
const adj = Array.from({ length: n + 1 }, () => []);
for (let i = 0; i < m; i++) {
  const u = t[2 + 2 * i], v = t[3 + 2 * i];
  adj[u].push(v);
  adj[v].push(u);
}
const tin = new Int32Array(n + 1), tout = new Int32Array(n + 1);
const parent = new Int32Array(n + 1), nxt = new Int32Array(n + 1); // nxt: progress through the list
let timer = 1;
tin[1] = 1;
const stack = [1];
while (stack.length) {
  const u = stack[stack.length - 1];
  if (nxt[u] < adj[u].length) {
    const v = adj[u][nxt[u]++];
    if (v !== parent[u]) { parent[v] = u; tin[v] = ++timer; stack.push(v); } // enter v
  } else {
    tout[u] = ++timer; // leave u: its whole subtree is done
    stack.pop();
  }
}
let p = 2 + 2 * m;
const q = t[p++];
const out = [];
for (let k = 0; k < q; k++) {
  const a = t[p++], b = t[p++];
  out.push(tin[a] <= tin[b] && tout[b] <= tout[a] ? 'YES' : 'NO');
}
console.log(out.join('\n'));
