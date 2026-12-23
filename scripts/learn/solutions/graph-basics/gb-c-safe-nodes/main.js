const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = t[0], m = t[1];
const rev = Array.from({ length: n + 1 }, () => []);
const out = new Int32Array(n + 1);
for (let i = 0; i < m; i++) {
  const u = t[2 + 2 * i], v = t[3 + 2 * i];
  rev[v].push(u); // who points to v
  out[u]++; // arrows of u not yet known to be safe
}
const safe = new Uint8Array(n + 1);
const q = [];
for (let x = 1; x <= n; x++) if (out[x] === 0) q.push(x); // dead ends are safe
for (let h = 0; h < q.length; h++) {
  const u = q[h];
  safe[u] = 1;
  for (const p of rev[u]) if (--out[p] === 0) q.push(p); // every arrow of p leads to a safe node
}
const res = [];
for (let x = 1; x <= n; x++) if (safe[x]) res.push(x);
console.log(res.length ? res.length + '\n' + res.join(' ') : '0');
