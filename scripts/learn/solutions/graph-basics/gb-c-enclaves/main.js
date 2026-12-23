const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const R = Number(t[0]), C = Number(t[1]);
const g = new Uint8Array(R * C);
let total = 0;
for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (t[2 + r][c] === '1') { g[r * C + c] = 1; total++; }
const stack = new Int32Array(R * C);
let top = 0, escaped = 0;
for (let r = 0; r < R; r++) {
  for (let c = 0; c < C; c++) {
    const i = r * C + c;
    if ((r === 0 || r === R - 1 || c === 0 || c === C - 1) && g[i]) { g[i] = 0; stack[top++] = i; } // walk off from here
  }
}
while (top > 0) {
  const cur = stack[--top];
  escaped++;
  const y = Math.floor(cur / C), x = cur % C;
  if (y > 0 && g[cur - C]) { g[cur - C] = 0; stack[top++] = cur - C; }
  if (y < R - 1 && g[cur + C]) { g[cur + C] = 0; stack[top++] = cur + C; }
  if (x > 0 && g[cur - 1]) { g[cur - 1] = 0; stack[top++] = cur - 1; }
  if (x < C - 1 && g[cur + 1]) { g[cur + 1] = 0; stack[top++] = cur + 1; }
}
console.log(total - escaped);
