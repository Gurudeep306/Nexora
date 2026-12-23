const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const R = Number(data[0]), C = Number(data[1]);
const g = data.slice(2, 2 + R);
const seen = new Uint8Array(R * C);
const stack = new Int32Array(R * C);
const dr = [1, -1, 0, 0], dc = [0, 0, 1, -1];
let islands = 0;
for (let r = 0; r < R; r++)
  for (let c = 0; c < C; c++) {
    if (g[r][c] !== '#' || seen[r * C + c]) continue;
    islands++; // a new island: flood it
    let top = 0;
    seen[r * C + c] = 1;
    stack[top++] = r * C + c;
    while (top > 0) {
      const cell = stack[--top], x = Math.floor(cell / C), y = cell % C;
      for (let k = 0; k < 4; k++) {
        const nx = x + dr[k], ny = y + dc[k];
        if (nx < 0 || ny < 0 || nx >= R || ny >= C) continue;
        if (g[nx][ny] !== '#' || seen[nx * C + ny]) continue;
        seen[nx * C + ny] = 1; // mark when pushed
        stack[top++] = nx * C + ny;
      }
    }
  }
console.log(String(islands));
