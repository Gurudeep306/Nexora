const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = data[0], m = data[1];
const U = (i) => data[2 + 3 * i], V = (i) => data[3 + 3 * i], Wt = (i) => data[4 + 3 * i];
const order = Array.from({ length: m }, (_, i) => i).sort((a, b) => Wt(a) - Wt(b));
const parent = new Int32Array(n + 1);
function find(x) {
  while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; }
  return x;
}
// the best cost with edge `skip` left out and edge `force` taken first; -1 if not connected
function kruskal(skip, force) {
  for (let i = 0; i <= n; i++) parent[i] = i;
  let total = 0, taken = 0;
  if (force >= 0) { parent[find(U(force))] = find(V(force)); total = Wt(force); taken = 1; }
  for (const i of order) {
    if (i === skip || i === force) continue;
    const a = find(U(i)), b = find(V(i));
    if (a === b) continue;
    parent[a] = b;
    total += Wt(i);
    taken++;
  }
  return taken === n - 1 ? total : -1;
}
const best = kruskal(-1, -1);
let out = '';
for (let i = 0; i < m; i++) {
  if (U(i) === V(i)) { out += 'N'; continue; }
  const without = kruskal(i, -1);
  if (without < 0 || without > best) out += 'C';
  else if (kruskal(-1, i) === best) out += 'P';
  else out += 'N';
}
console.log(out);
