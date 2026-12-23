const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const r = Number(t[0]), c = Number(t[1]);
const g = t.slice(2, 2 + r);
const dirs = 'RLDU', dy = [0, 0, 1, -1], dx = [1, -1, 0, 0];
const d = new Array(r * c).fill(Infinity);
const cap = 8 * r * c + 2, dq = new Int32Array(cap);
let head = 0, size = 1;
d[0] = 0;
dq[0] = 0;
while (size > 0) {
  const i = dq[head];
  head = (head + 1) % cap;
  size--;
  const y = (i / c) | 0, x = i % c;
  for (let k = 0; k < 4; k++) {
    const ny = y + dy[k], nx = x + dx[k];
    if (ny < 0 || ny >= r || nx < 0 || nx >= c) continue;
    const w = g[y][x] === dirs[k] ? 0 : 1; // follow the sign, or change it
    const j = ny * c + nx;
    if (d[i] + w < d[j]) {
      d[j] = d[i] + w;
      if (w === 0) { head = (head - 1 + cap) % cap; dq[head] = j; }
      else dq[(head + size) % cap] = j;
      size++;
    }
  }
}
console.log(d[r * c - 1]);
