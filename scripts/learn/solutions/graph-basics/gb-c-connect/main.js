const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = t[0], m = t[1];
const adj = Array.from({ length: n + 1 }, () => []);
for (let i = 0; i < m; i++) {
  const u = t[2 + 2 * i], v = t[3 + 2 * i];
  adj[u].push(v);
  adj[v].push(u);
}
const seen = new Uint8Array(n + 1);
const q = new Int32Array(n);
const reps = [];
for (let s = 1; s <= n; s++) {
  if (seen[s]) continue;
  reps.push(s); // first city found in its component = its smallest
  let head = 0, tail = 0;
  seen[s] = 1;
  q[tail++] = s;
  while (head < tail) {
    const u = q[head++];
    for (const v of adj[u]) if (!seen[v]) { seen[v] = 1; q[tail++] = v; }
  }
}
const out = [String(reps.length - 1)];
for (let i = 0; i + 1 < reps.length; i++) out.push(reps[i] + ' ' + reps[i + 1]); // chain the groups
console.log(out.join('\n'));
