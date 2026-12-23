const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const r = Number(t[0]), c = Number(t[1]);
const g = t.slice(2, 2 + r);
let start = 0, keys = 0;
for (let y = 0; y < r; y++) {
  for (let x = 0; x < c; x++) {
    if (g[y][x] === '@') start = y * c + x;
    if (g[y][x] >= 'a' && g[y][x] <= 'z') keys++;
  }
}
const full = (1 << keys) - 1;
// state = cell * 64 + mask
const d = new Int32Array(r * c * 64).fill(-1), q = [start * 64];
d[start * 64] = 0;
const dy = [1, -1, 0, 0], dx = [0, 0, 1, -1];
let ans = -1;
for (let head = 0; head < q.length; head++) {
  const s = q[head], cell = s >> 6, mask = s & 63;
  if (mask === full) { ans = d[s]; break; }
  const y = Math.floor(cell / c), x = cell % c;
  for (let k = 0; k < 4; k++) {
    const ny = y + dy[k], nx = x + dx[k];
    if (ny < 0 || ny >= r || nx < 0 || nx >= c) continue;
    const ch = g[ny][nx];
    if (ch === '#') continue;
    if (ch >= 'A' && ch <= 'Z' && !((mask >> (ch.charCodeAt(0) - 65)) & 1)) continue; // locked: no key yet
    const nm = ch >= 'a' && ch <= 'z' ? mask | (1 << (ch.charCodeAt(0) - 97)) : mask;
    const ts = (ny * c + nx) * 64 + nm;
    if (d[ts] < 0) { d[ts] = d[s] + 1; q.push(ts); }
  }
}
console.log(ans);
