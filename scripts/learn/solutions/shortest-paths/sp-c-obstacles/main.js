const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const r = Number(t[0]), c = Number(t[1]), k = Number(t[2]);
const g = t.slice(3, 3 + r);
const best = new Int32Array(r * c).fill(-1); // most blasts left on arrival so far
best[0] = k;
const qc = [0], ql = [k], qs = [0];
const dy = [1, -1, 0, 0], dx = [0, 0, 1, -1];
let ans = -1;
for (let head = 0; head < qc.length; head++) {
  const cell = qc[head], left = ql[head], steps = qs[head];
  if (cell === r * c - 1) { ans = steps; break; }
  const y = Math.floor(cell / c), x = cell % c;
  for (let d = 0; d < 4; d++) {
    const ny = y + dy[d], nx = x + dx[d];
    if (ny < 0 || ny >= r || nx < 0 || nx >= c) continue;
    const nl = left - (g[ny][nx] === '1' ? 1 : 0), j = ny * c + nx;
    if (nl >= 0 && nl > best[j]) { // only an arrival with more blasts left is worth keeping
      best[j] = nl;
      qc.push(j); ql.push(nl); qs.push(steps + 1);
    }
  }
}
console.log(ans);
