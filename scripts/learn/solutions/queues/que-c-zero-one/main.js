const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const r = +data[0], c = +data[1];
const g = data.slice(2, 2 + r).join('');   // cell i*c + j
const N = r * c, cap = 4 * N + 8;
const dist = new Int32Array(N).fill(2147483647);
const d = new Int32Array(cap);               // circular deque of cells
let head = 0, size = 0;
dist[0] = g[0] === '#' ? 1 : 0;
d[0] = 0; size = 1;
const di = [1, -1, 0, 0], dj = [0, 0, 1, -1];
while (size > 0) {
  const cell = d[head];
  head = (head + 1) % cap; size--;
  const i = Math.floor(cell / c), j = cell % c;
  for (let k = 0; k < 4; k++) {
    const a = i + di[k], b = j + dj[k];
    if (a < 0 || a >= r || b < 0 || b >= c) continue;
    const nxt = a * c + b, w = g[nxt] === '#' ? 1 : 0;
    if (dist[cell] + w < dist[nxt]) {
      dist[nxt] = dist[cell] + w;
      if (w) d[(head + size) % cap] = nxt;            // one more wall: back
      else { head = (head - 1 + cap) % cap; d[head] = nxt; }   // free step: front
      size++;
    }
  }
}
console.log(dist[N - 1]);
