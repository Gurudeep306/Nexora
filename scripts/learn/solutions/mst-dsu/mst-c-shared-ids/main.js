const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const n = Number(data[0]);
const parent = new Int32Array(n + 1).map((_, i) => i);
const size = new Int32Array(n + 1).fill(1);
function find(x) {
  while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; }
  return x;
}
const owner = new Map();
let i = 1;
for (let p = 1; p <= n; p++) {
  const k = Number(data[i]);
  for (let j = i + 1; j <= i + k; j++) {
    const x = data[j];
    if (owner.has(x)) {
      let a = find(owner.get(x)), b = find(p);
      if (a !== b) {
        if (size[a] < size[b]) [a, b] = [b, a];
        parent[b] = a;
        size[a] += size[b];
      }
    } else owner.set(x, p);
  }
  i += 1 + k;
}
const sizes = [];
for (let r = 1; r <= n; r++) if (find(r) === r) sizes.push(size[r]);
sizes.sort((a, b) => b - a);
console.log(sizes.length + '\n' + sizes.join(' '));
