const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const R = data[0], C = data[1];
const g = Int8Array.from(data.slice(2, 2 + R * C));
const q = new Int32Array(R * C);
let head = 0, tail = 0, fresh = 0;
for (let i = 0; i < R * C; i++) {
  if (g[i] === 2) q[tail++] = i; // every spoilt mango starts at once
  else if (g[i] === 1) fresh++;
}
let minute = 0;
while (head < tail && fresh > 0) {
  minute++; // one layer = one minute
  const end = tail;
  while (head < end) {
    const cell = q[head++], r = Math.floor(cell / C), c = cell % C;
    for (const [x, y] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]) {
      if (x >= 0 && x < R && y >= 0 && y < C && g[x * C + y] === 1) {
        g[x * C + y] = 2; fresh--; q[tail++] = x * C + y;
      }
    }
  }
}
console.log(String(fresh === 0 ? minute : -1));
