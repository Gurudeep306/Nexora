const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = t[0], m = t[1];
const adj = Array.from({ length: n + 1 }, () => []);
for (let i = 0; i < m; i++) {
  const u = t[2 + 2 * i], v = t[3 + 2 * i];
  adj[u].push(v);
  adj[v].push(u);
}

function solve() {
  const team = new Uint8Array(n + 1);
  const q = new Int32Array(n);
  for (let s = 1; s <= n; s++) { // increasing order: s is the smallest of its new group
    if (team[s]) continue;
    let head = 0, tail = 0;
    team[s] = 1;
    q[tail++] = s;
    while (head < tail) {
      const u = q[head++];
      for (const v of adj[u]) {
        if (!team[v]) { team[v] = 3 - team[u]; q[tail++] = v; }
        else if (team[v] === team[u]) return 'IMPOSSIBLE';
      }
    }
  }
  return Array.from(team.subarray(1)).join(' ');
}

console.log(solve());
