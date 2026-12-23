const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = t[0], m = t[1];
const adj = Array.from({ length: n + 1 }, () => []), radj = Array.from({ length: n + 1 }, () => []);
const ind = new Int32Array(n + 1);
for (let i = 0; i < m; i++) {
  const u = t[2 + 2 * i], v = t[3 + 2 * i];
  adj[u].push(v);
  radj[v].push(u);
  ind[v]++;
}
const target = t[2 + 2 * m];
const need = new Uint8Array(n + 1);
need[target] = 1;
const stack = [target];
while (stack.length) { // walk arrows backwards: everything t depends on
  const u = stack.pop();
  for (const v of radj[u]) if (!need[v]) { need[v] = 1; stack.push(v); }
}
const h = [];
function push(x) {
  let i = h.length;
  h.push(x);
  while (i > 0) {
    const p = (i - 1) >> 1;
    if (h[p] <= h[i]) break;
    [h[p], h[i]] = [h[i], h[p]];
    i = p;
  }
}
function pop() {
  const top = h[0], last = h.pop();
  if (h.length) {
    h[0] = last;
    let i = 0;
    for (;;) {
      const l = 2 * i + 1, r = l + 1;
      let s = i;
      if (l < h.length && h[l] < h[s]) s = l;
      if (r < h.length && h[r] < h[s]) s = r;
      if (s === i) break;
      [h[s], h[i]] = [h[i], h[s]];
      i = s;
    }
  }
  return top;
}
for (let x = 1; x <= n; x++) if (need[x] && ind[x] === 0) push(x);
const order = [];
while (h.length) {
  const u = pop();
  order.push(u);
  for (const v of adj[u]) if (need[v] && --ind[v] === 0) push(v); // only needed packages
}
console.log(order.length + '\n' + order.join(' '));
