const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const R = Number(t[0]), C = Number(t[1]);
const s = t.slice(2, 2 + R).join(''); // cell (r, c) at index r * C + c
const g = new Uint8Array(R * C);
const q = new Int32Array(R * C);
let head = 0, tail = 0, fresh = 0;
for (let i = 0; i < R * C; i++) {
  g[i] = s.charCodeAt(i) - 48;
  if (g[i] === 2) q[tail++] = i; // every rotten orange starts at minute 0
  else if (g[i] === 1) fresh++;
}
let minutes = 0;
while (head < tail && fresh > 0) {
  minutes++; // one ring of the BFS = one minute
  const end = tail;
  while (head < end) {
    const u = q[head++];
    const r = Math.floor(u / C), c = u % C;
    const nbrs = [];
    if (r > 0) nbrs.push(u - C);
    if (r < R - 1) nbrs.push(u + C);
    if (c > 0) nbrs.push(u - 1);
    if (c < C - 1) nbrs.push(u + 1);
    for (const v of nbrs) if (g[v] === 1) { g[v] = 2; fresh--; q[tail++] = v; }
  }
}
console.log(fresh === 0 ? minutes : -1);
