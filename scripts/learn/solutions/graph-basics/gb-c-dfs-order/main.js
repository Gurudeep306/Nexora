const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = t[0], m = t[1];
const adj = Array.from({ length: n + 1 }, () => []);
for (let i = 0; i < m; i++) {
  const u = t[2 + 2 * i], v = t[3 + 2 * i];
  adj[u].push(v);
  adj[v].push(u);
}
for (const a of adj) a.sort((x, y) => x - y);
const seen = new Uint8Array(n + 1);
const order = [];
const stack = [1]; // our own stack: no recursion limit on a long path
while (stack.length) {
  const u = stack.pop();
  if (seen[u]) continue; // pushed earlier by another parent, already entered
  seen[u] = 1;
  order.push(u);
  const a = adj[u];
  for (let i = a.length - 1; i >= 0; i--) if (!seen[a[i]]) stack.push(a[i]); // smallest ends on top
}
console.log(order.join(' '));
