const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const target = Number(t[0]);
const k = Number(t[1]);
const dead = new Uint8Array(10000);
for (let i = 0; i < k; i++) dead[Number(t[2 + i])] = 1;
const PLACE = [1, 10, 100, 1000];

function solve() {
  if (dead[0]) return -1;
  const dist = new Int32Array(10000).fill(-1);
  const q = new Int32Array(10000);
  let head = 0, tail = 0;
  dist[0] = 0;
  q[tail++] = 0;
  while (head < tail) {
    const u = q[head++];
    if (u === target) return dist[u];
    for (const p of PLACE) {
      const d = Math.floor(u / p) % 10;
      for (const nd of [(d + 1) % 10, (d + 9) % 10]) { // one step up or down, wrapping
        const v = u + (nd - d) * p;
        if (dist[v] === -1 && !dead[v]) { dist[v] = dist[u] + 1; q[tail++] = v; }
      }
    }
  }
  return -1;
}

console.log(solve());
