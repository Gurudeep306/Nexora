const lines = require('fs').readFileSync(0, 'utf8').split('\n');
const [R, C] = lines[0].trim().split(/\s+/).map(Number);
const g = [];
for (let r = 0; r < R; r++) g.push(lines[1 + r].trim());
const dist = new Int32Array(R * C).fill(-1), q = new Int32Array(R * C);
let head = 0, tail = 0, ans = -1;
for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (g[r][c] === 'S') { dist[r * C + c] = 0; q[tail++] = r * C + c; }
while (head < tail) {
  const cell = q[head++], r = Math.floor(cell / C), c = cell % C;
  if (g[r][c] === 'E') { ans = dist[cell]; break; } // first time = fewest steps
  for (const [x, y] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]) {
    if (x >= 0 && x < R && y >= 0 && y < C && g[x][y] !== '#' && dist[x * C + y] < 0) {
      dist[x * C + y] = dist[cell] + 1; // mark when pushed
      q[tail++] = x * C + y;
    }
  }
}
console.log(String(ans));
