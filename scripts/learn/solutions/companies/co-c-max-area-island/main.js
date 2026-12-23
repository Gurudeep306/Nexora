const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const r = Number(data[0]), c = Number(data[1]);
const g = new Uint8Array(r * c);
for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) g[i * c + j] = data[2 + i].charCodeAt(j) === 49 ? 1 : 0;
const stack = new Int32Array(r * c); // an explicit stack: no deep recursion
let best = 0;
for (let s = 0; s < r * c; s++) {
  if (!g[s]) continue;
  let top = 0, size = 0;
  g[s] = 0; stack[top++] = s; // sink when pushed: counted once
  while (top > 0) {
    const cell = stack[--top], x = (cell / c) | 0, y = cell % c;
    size++;
    if (x + 1 < r && g[cell + c]) { g[cell + c] = 0; stack[top++] = cell + c; }
    if (x > 0 && g[cell - c]) { g[cell - c] = 0; stack[top++] = cell - c; }
    if (y + 1 < c && g[cell + 1]) { g[cell + 1] = 0; stack[top++] = cell + 1; }
    if (y > 0 && g[cell - 1]) { g[cell - 1] = 0; stack[top++] = cell - 1; }
  }
  if (size > best) best = size;
}
console.log(String(best));
