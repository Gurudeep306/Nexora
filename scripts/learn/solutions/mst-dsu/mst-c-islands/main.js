const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const R = data[0], C = data[1], k = data[2];
const parent = new Int32Array(R * C).map((_, i) => i);
const land = new Uint8Array(R * C);
function find(x) {
  while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; }
  return x;
}
const dr = [-1, 1, 0, 0], dc = [0, 0, -1, 1];
let count = 0;
const out = [];
for (let i = 0; i < k; i++) {
  const r = data[3 + 2 * i] - 1, c = data[4 + 2 * i] - 1, x = r * C + c;
  if (!land[x]) {
    land[x] = 1;
    count++; // a new island of one cell
    for (let d = 0; d < 4; d++) {
      const rr = r + dr[d], cc = c + dc[d];
      if (rr < 0 || rr >= R || cc < 0 || cc >= C || !land[rr * C + cc]) continue;
      const a = find(x), b = find(rr * C + cc);
      if (a !== b) { parent[a] = b; count--; } // two islands become one
    }
  }
  out.push(count);
}
console.log(out.join(' '));
