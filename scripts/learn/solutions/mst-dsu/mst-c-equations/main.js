const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const n = Number(data[0]), m = Number(data[1]);
const parent = new Int32Array(n + 1).map((_, i) => i);
const size = new Int32Array(n + 1).fill(1);
function find(x) {
  while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; }
  return x;
}
const ne = [];
for (let i = 0; i < m; i++) {
  let a = Number(data[2 + 3 * i]), b = Number(data[4 + 3 * i]);
  if (data[3 + 3 * i] === '==') {
    a = find(a); b = find(b);
    if (a !== b) {
      if (size[a] < size[b]) [a, b] = [b, a];
      parent[b] = a;
      size[a] += size[b];
    }
  } else {
    ne.push(a, b);
  }
}
let ok = true;
for (let i = 0; i < ne.length; i += 2) if (find(ne[i]) === find(ne[i + 1])) { ok = false; break; }
console.log(ok ? 'YES' : 'NO');
