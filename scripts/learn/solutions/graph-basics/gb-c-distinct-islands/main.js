const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const R = Number(t[0]), C = Number(t[1]);
const g = [];
for (let r = 0; r < R; r++) g.push(Array.from(t[2 + r], (ch) => (ch === '1' ? 1 : 0)));
const shapes = new Set();
for (let r = 0; r < R; r++) {
  for (let c = 0; c < C; c++) {
    if (!g[r][c]) continue;
    g[r][c] = 0;
    const stack = [[r, c]];
    const cells = [];
    while (stack.length) {
      const [y, x] = stack.pop();
      cells.push((y - r) * 1000 + (x - c + 500)); // offset from the island's first cell, as one number
      for (const [ny, nx] of [[y - 1, x], [y + 1, x], [y, x - 1], [y, x + 1]]) {
        if (ny >= 0 && ny < R && nx >= 0 && nx < C && g[ny][nx]) { g[ny][nx] = 0; stack.push([ny, nx]); }
      }
    }
    cells.sort((a, b) => a - b); // independent of the flood's order
    shapes.add(cells.join(','));
  }
}
console.log(shapes.size);
