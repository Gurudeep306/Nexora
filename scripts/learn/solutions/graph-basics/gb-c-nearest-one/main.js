const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const R = Number(t[0]), C = Number(t[1]);
const g = t.slice(2, 2 + R).join(''); // cell (r, c) at index r * C + c
const dist = new Int32Array(R * C).fill(-1);
const q = new Int32Array(R * C);
let head = 0, tail = 0;
for (let i = 0; i < R * C; i++) if (g[i] === '1') { dist[i] = 0; q[tail++] = i; } // every 1 is a source
while (head < tail) {
  const u = q[head++];
  const r = Math.floor(u / C), c = u % C;
  const nbrs = [];
  if (r > 0) nbrs.push(u - C);
  if (r < R - 1) nbrs.push(u + C);
  if (c > 0) nbrs.push(u - 1);
  if (c < C - 1) nbrs.push(u + 1);
  for (const v of nbrs) if (dist[v] === -1) { dist[v] = dist[u] + 1; q[tail++] = v; }
}
const out = [];
for (let r = 0; r < R; r++) out.push(Array.from(dist.subarray(r * C, (r + 1) * C)).join(' '));
console.log(out.join('\n'));
