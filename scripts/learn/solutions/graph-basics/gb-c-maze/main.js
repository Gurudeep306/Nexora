const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const R = Number(t[0]), C = Number(t[1]);
const g = t.slice(2, 2 + R).join(''); // cell (r, c) at index r * C + c
const start = g.indexOf('S'), goal = g.indexOf('E');
const dist = new Int32Array(R * C).fill(-1);
const q = new Int32Array(R * C);
let head = 0, tail = 0, ans = -1;
dist[start] = 0;
q[tail++] = start;
while (head < tail) {
  const u = q[head++];
  if (u === goal) { ans = dist[u]; break; } // first time E leaves the queue = fewest moves
  const r = Math.floor(u / C), c = u % C;
  const nbrs = [];
  if (r > 0) nbrs.push(u - C);
  if (r < R - 1) nbrs.push(u + C);
  if (c > 0) nbrs.push(u - 1);
  if (c < C - 1) nbrs.push(u + 1);
  for (const v of nbrs) if (g[v] !== '#' && dist[v] === -1) { dist[v] = dist[u] + 1; q[tail++] = v; }
}
console.log(ans);
