const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = data[0], m = data[1];
const parent = new Int32Array(n + 1).map((_, i) => i);
const size = new Int32Array(n + 1).fill(1);
function find(x) {
  while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; }
  return x;
}
let groups = n;
const ans = new Array(m);
for (let k = m - 1; k >= 0; k--) { // play the closures backwards
  ans[k] = groups; // state after roads order[0..k] have closed
  const e = data[2 + 2 * m + k] - 1;
  let a = find(data[2 + 2 * e]), b = find(data[3 + 2 * e]);
  if (a === b) continue;
  if (size[a] < size[b]) [a, b] = [b, a];
  parent[b] = a;
  size[a] += size[b];
  groups--;
}
console.log(ans.join(' '));
