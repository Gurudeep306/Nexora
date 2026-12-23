const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const R = Number(t[0]), C = Number(t[1]);
const g = t.slice(2, 2 + R).join(''); // cell (r, c) at index r * C + c
const N = R * C, INF = 1 << 30;
function nbrs(u) {
  const r = Math.floor(u / C), c = u % C, out = [];
  if (r > 0) out.push(u - C);
  if (r < R - 1) out.push(u + C);
  if (c > 0) out.push(u - 1);
  if (c < C - 1) out.push(u + 1);
  return out;
}
const fire = new Int32Array(N).fill(INF);
const q = new Int32Array(N);
let head = 0, tail = 0;
for (let i = 0; i < N; i++) if (g[i] === 'F') { fire[i] = 0; q[tail++] = i; } // every fire starts together
while (head < tail) {
  const u = q[head++];
  for (const v of nbrs(u)) if (g[v] !== '#' && fire[v] === INF) { fire[v] = fire[u] + 1; q[tail++] = v; }
}
const me = new Int32Array(N).fill(-1);
head = 0;
tail = 0;
const a = g.indexOf('A');
me[a] = 0;
q[tail++] = a;
let ans = -1;
while (head < tail) {
  const u = q[head++];
  const r = Math.floor(u / C), c = u % C;
  if (r === 0 || r === R - 1 || c === 0 || c === C - 1) { ans = me[u] + 1; break; } // step off: one more minute
  for (const v of nbrs(u)) {
    if (g[v] !== '#' && me[v] === -1 && me[u] + 1 < fire[v]) { me[v] = me[u] + 1; q[tail++] = v; } // before the fire
  }
}
console.log(ans);
