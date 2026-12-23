const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const N = t[0], r1 = t[1], c1 = t[2], r2 = t[3], c2 = t[4];
const dist = Array.from({ length: N + 1 }, () => new Int32Array(N + 1).fill(-1));
const moves = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
const qr = new Int32Array(N * N), qc = new Int32Array(N * N);
let head = 0, tail = 0;
dist[r1][c1] = 0;
qr[tail] = r1; qc[tail++] = c1;
while (head < tail && dist[r2][c2] === -1) {
  const r = qr[head], c = qc[head++];
  for (const [dr, dc] of moves) {
    const nr = r + dr, nc = c + dc;
    if (nr >= 1 && nr <= N && nc >= 1 && nc <= N && dist[nr][nc] === -1) {
      dist[nr][nc] = dist[r][c] + 1;
      qr[tail] = nr; qc[tail++] = nc;
    }
  }
}
console.log(dist[r2][c2]);
