const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = t[0], m = t[1];
const adj = Array.from({ length: n + 1 }, () => []);
for (let i = 0; i < m; i++) adj[t[2 + 2 * i]].push(t[3 + 2 * i]);

function solve() {
  const WHITE = 0, GREY = 1, BLACK = 2;
  const color = new Uint8Array(n + 1), nxt = new Int32Array(n + 1); // nxt: next arrow per node
  for (let s = 1; s <= n; s++) {
    if (color[s] !== WHITE) continue;
    color[s] = GREY;
    const stack = [s];
    while (stack.length) {
      const u = stack[stack.length - 1];
      if (nxt[u] < adj[u].length) {
        const v = adj[u][nxt[u]++];
        if (color[v] === GREY) return 'YES'; // an arrow back into the current path
        if (color[v] === WHITE) { color[v] = GREY; stack.push(v); }
      } else {
        color[u] = BLACK; // fully explored
        stack.pop();
      }
    }
  }
  return 'NO';
}

console.log(solve());
