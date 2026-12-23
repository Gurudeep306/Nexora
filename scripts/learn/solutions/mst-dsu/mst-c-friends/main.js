const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = data[0], q = data[1];
const parent = new Int32Array(n + 1).map((_, i) => i);
const size = new Int32Array(n + 1).fill(1);
function find(x) {
  while (parent[x] !== x) {
    parent[x] = parent[parent[x]]; // path halving
    x = parent[x];
  }
  return x;
}
const out = [];
for (let i = 0; i < q; i++) {
  const k = data[2 + 3 * i], a = data[3 + 3 * i], b = data[4 + 3 * i];
  let ra = find(a), rb = find(b);
  if (k === 1) {
    if (ra !== rb) {
      if (size[ra] < size[rb]) [ra, rb] = [rb, ra];
      parent[rb] = ra;
      size[ra] += size[rb];
    }
  } else {
    out.push(ra === rb ? 'YES' : 'NO');
  }
}
console.log(out.join('\n'));
