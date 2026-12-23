const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const R = Number(t[0]), C = Number(t[1]);
const g = t.slice(2, 2 + R);
const safe = new Uint8Array(R * C);
const stack = new Int32Array(R * C);
let top = 0;
for (let r = 0; r < R; r++) {
  for (let c = 0; c < C; c++) {
    // every O on the border escapes, and so does everything it can reach
    if ((r === 0 || r === R - 1 || c === 0 || c === C - 1) && g[r][c] === 'O') {
      safe[r * C + c] = 1;
      stack[top++] = r * C + c;
    }
  }
}
while (top > 0) {
  const cur = stack[--top];
  const y = Math.floor(cur / C), x = cur % C;
  for (const [ny, nx] of [[y - 1, x], [y + 1, x], [y, x - 1], [y, x + 1]]) {
    if (ny >= 0 && ny < R && nx >= 0 && nx < C && g[ny][nx] === 'O' && !safe[ny * C + nx]) {
      safe[ny * C + nx] = 1;
      stack[top++] = ny * C + nx;
    }
  }
}
const out = [];
for (let r = 0; r < R; r++) {
  let row = '';
  for (let c = 0; c < C; c++) row += safe[r * C + c] ? 'O' : 'X';
  out.push(row);
}
console.log(out.join('\n'));
