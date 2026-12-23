const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const R = t[0], C = t[1];
const g = [];
for (let r = 0; r < R; r++) g.push(t.slice(2 + r * C, 2 + (r + 1) * C));
const p = 2 + R * C;
const sr = t[p], sc = t[p + 1], x = t[p + 2];
const old = g[sr][sc];
if (old !== x) { // same colour: nothing to do, and filling would never stop
  g[sr][sc] = x; // recolouring doubles as the "seen" mark
  const stack = [[sr, sc]];
  while (stack.length) {
    const [r, c] = stack.pop();
    for (const [nr, nc] of [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]]) {
      if (nr >= 0 && nr < R && nc >= 0 && nc < C && g[nr][nc] === old) {
        g[nr][nc] = x;
        stack.push([nr, nc]);
      }
    }
  }
}
console.log(g.map((row) => row.join(' ')).join('\n'));
