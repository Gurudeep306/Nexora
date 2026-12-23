const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const R = Number(t[0]), C = Number(t[1]);
const g = t.slice(2, 2 + R).join(''); // cell (r, c) at index r * C + c
function nbrs(u) {
  const r = Math.floor(u / C), c = u % C, out = [];
  if (r > 0) out.push(u - C);
  if (r < R - 1) out.push(u + C);
  if (c > 0) out.push(u - 1);
  if (c < C - 1) out.push(u + 1);
  return out;
}
const dist = new Int32Array(R * C).fill(-1);
const q = new Int32Array(R * C);
let head = 0, tail = 0;
const first = g.indexOf('1');
dist[first] = 0;
q[tail++] = first;
const stack = [first];
while (stack.length) { // phase 1: flood the first island; all of it starts the BFS at distance 0
  const u = stack.pop();
  for (const v of nbrs(u)) if (g[v] === '1' && dist[v] === -1) { dist[v] = 0; q[tail++] = v; stack.push(v); }
}
let ans = -1;
outer: while (head < tail) { // phase 2: multi-source BFS through the water
  const u = q[head++];
  for (const v of nbrs(u)) {
    if (dist[v] !== -1) continue;
    if (g[v] === '1') { ans = dist[u]; break outer; } // land not in the first island
    dist[v] = dist[u] + 1;
    q[tail++] = v;
  }
}
console.log(ans);
