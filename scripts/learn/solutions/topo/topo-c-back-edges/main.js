const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = t[0], m = t[1];
const adj = Array.from({ length: n + 1 }, () => []);
for (let i = 0; i < m; i++) adj[t[2 + 2 * i]].push(t[3 + 2 * i]);
for (const a of adj) a.sort((x, y) => x - y);
const color = new Uint8Array(n + 1); // 0 white, 1 grey, 2 black
const stNode = new Int32Array(n + 1), stIdx = new Int32Array(n + 1);
let back = 0;
for (let r = 1; r <= n; r++) {
  if (color[r]) continue;
  color[r] = 1;
  let sp = 0;
  stNode[0] = r;
  stIdx[0] = 0;
  while (sp >= 0) {
    const u = stNode[sp];
    if (stIdx[sp] < adj[u].length) {
      const v = adj[u][stIdx[sp]++];
      if (color[v] === 0) {
        color[v] = 1;
        sp++;
        stNode[sp] = v;
        stIdx[sp] = 0;
      } else if (color[v] === 1) back++; // v is on the current path: a cycle closes
    } else {
      color[u] = 2;
      sp--;
    }
  }
}
console.log(back);
