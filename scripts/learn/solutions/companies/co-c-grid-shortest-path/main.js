const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const r = Number(data[0]), c = Number(data[1]);
const g = data.slice(2, 2 + r);
const dist = new Int32Array(r * c).fill(-1);
const q = new Int32Array(r * c);
let head = 0, tail = 0, ans = -1;
for (let i = 0; i < r; i++) { const j = g[i].indexOf('S'); if (j >= 0) { dist[i * c + j] = 0; q[tail++] = i * c + j; } }
const dx = [1, -1, 0, 0], dy = [0, 0, 1, -1];
while (head < tail) {
  const cell = q[head++], x = (cell / c) | 0, y = cell % c;
  if (g[x][y] === 'T') { ans = dist[cell]; break; } // first arrival is the shortest
  for (let d = 0; d < 4; d++) {
    const nx = x + dx[d], ny = y + dy[d];
    if (nx < 0 || nx >= r || ny < 0 || ny >= c || g[nx][ny] === '#' || dist[nx * c + ny] >= 0) continue;
    dist[nx * c + ny] = dist[cell] + 1; // mark when pushed
    q[tail++] = nx * c + ny;
  }
}
console.log(String(ans));
