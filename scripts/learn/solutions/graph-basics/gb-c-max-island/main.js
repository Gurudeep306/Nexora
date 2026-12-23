const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const R = Number(t[0]), C = Number(t[1]);
const g = new Uint8Array(R * C);
for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) g[r * C + c] = t[2 + r][c] === '1' ? 1 : 0;
const stack = new Int32Array(R * C);
let best = 0;
for (let i = 0; i < R * C; i++) {
  if (!g[i]) continue;
  let top = 0, area = 0;
  g[i] = 0;
  stack[top++] = i;
  while (top > 0) {
    const cur = stack[--top];
    area++; // each cell counted once, when popped
    const y = Math.floor(cur / C), x = cur % C;
    if (y > 0 && g[cur - C]) { g[cur - C] = 0; stack[top++] = cur - C; }
    if (y < R - 1 && g[cur + C]) { g[cur + C] = 0; stack[top++] = cur + C; }
    if (x > 0 && g[cur - 1]) { g[cur - 1] = 0; stack[top++] = cur - 1; }
    if (x < C - 1 && g[cur + 1]) { g[cur + 1] = 0; stack[top++] = cur + 1; }
  }
  best = Math.max(best, area);
}
console.log(best);
