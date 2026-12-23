const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const r = Number(t[0]), c = Number(t[1]);
const flat = t.slice(2, 2 + r).join('');
const src = flat.indexOf('S'), dst = flat.indexOf('T');
const n = r * c, d = new Array(n).fill(Infinity);
const cap = 8 * n + 2, dq = new Int32Array(cap);
let head = 0, size = 1;
d[src] = 0;
dq[0] = src;
const dy = [1, -1, 0, 0], dx = [0, 0, 1, -1];
while (size > 0) {
  const i = dq[head];
  head = (head + 1) % cap;
  size--;
  const y = (i / c) | 0, x = i % c;
  for (let k = 0; k < 4; k++) {
    const ny = y + dy[k], nx = x + dx[k];
    if (ny < 0 || ny >= r || nx < 0 || nx >= c) continue;
    const j = ny * c + nx, w = flat[j] === '#' ? 1 : 0; // entering a wall breaks it
    if (d[i] + w < d[j]) {
      d[j] = d[i] + w;
      if (w === 0) { head = (head - 1 + cap) % cap; dq[head] = j; }
      else dq[(head + size) % cap] = j;
      size++;
    }
  }
}
console.log(d[dst]);
