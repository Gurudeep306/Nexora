const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const r = Number(data[0]), c = Number(data[1]);
const g = data.slice(2, 2 + r).join(''); // cell (x, y) is g[x * c + y]
const seen = new Uint8Array(r * c);
const stack = new Int32Array(r * c); // an explicit stack: no deep recursion
let cnt = 0;
for (let s = 0; s < r * c; s++) {
  if (seen[s]) continue;
  cnt++; // a new region starts here
  const ch = g.charCodeAt(s);
  let top = 0;
  seen[s] = 1; stack[top++] = s;
  while (top > 0) {
    const cell = stack[--top], x = (cell / c) | 0, y = cell % c;
    const tryCell = (nb) => { if (!seen[nb] && g.charCodeAt(nb) === ch) { seen[nb] = 1; stack[top++] = nb; } }; // same letter
    if (x + 1 < r) tryCell(cell + c);
    if (x > 0) tryCell(cell - c);
    if (y + 1 < c) tryCell(cell + 1);
    if (y > 0) tryCell(cell - 1);
  }
}
console.log(String(cnt));
