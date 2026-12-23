const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const r = Number(t[0]), c = Number(t[1]);
const g = t.slice(2, 2 + r);
const cells = new Map();
let st = 0;
for (let y = 0; y < r; y++) {
  for (let x = 0; x < c; x++) {
    const ch = g[y][x];
    if (ch === 'S') st = y * c + x;
    else if (ch >= 'a' && ch <= 'z') {
      if (!cells.has(ch)) cells.set(ch, []);
      cells.get(ch).push(y * c + x);
    }
  }
}
const d = new Int32Array(r * c).fill(-1);
d[st] = 0;
const q = [st];
let ans = -1;
const visit = (to, from) => {
  if (g[(to / c) | 0][to % c] !== '#' && d[to] < 0) { d[to] = d[from] + 1; q.push(to); }
};
for (let head = 0; head < q.length; head++) {
  const cur = q[head], y = (cur / c) | 0, x = cur % c;
  if (g[y][x] === 'E') { ans = d[cur]; break; }
  if (y + 1 < r) visit(cur + c, cur);
  if (y > 0) visit(cur - c, cur);
  if (x + 1 < c) visit(cur + 1, cur);
  if (x > 0) visit(cur - 1, cur);
  const ch = g[y][x];
  if (cells.has(ch)) {
    for (const to of cells.get(ch)) visit(to, cur);
    cells.delete(ch); // this letter's jumps are used up
  }
}
console.log(ans);
