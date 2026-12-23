const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const R = Number(t[0]), C = Number(t[1]);
const g = t.slice(2, 2 + R).join('');
const dist = new Int32Array(R * C).fill(-1);
const q = new Int32Array(R * C);
let head = 0, tail = 0;
for (let i = 0; i < R * C; i++) if (g[i] === '1') { dist[i] = 0; q[tail++] = i; } // all land starts together
if (tail === 0 || tail === R * C) {
  console.log(-1); // no land to measure from, or no water to measure
} else {
  while (head < tail) {
    const u = q[head++];
    const r = Math.floor(u / C), c = u % C;
    if (r > 0 && dist[u - C] === -1) { dist[u - C] = dist[u] + 1; q[tail++] = u - C; }
    if (r < R - 1 && dist[u + C] === -1) { dist[u + C] = dist[u] + 1; q[tail++] = u + C; }
    if (c > 0 && dist[u - 1] === -1) { dist[u - 1] = dist[u] + 1; q[tail++] = u - 1; }
    if (c < C - 1 && dist[u + 1] === -1) { dist[u + 1] = dist[u] + 1; q[tail++] = u + 1; }
  }
  console.log(dist[q[tail - 1]]); // the last cell reached is the farthest from land
}
