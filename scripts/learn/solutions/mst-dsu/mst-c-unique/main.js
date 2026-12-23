const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = data[0], m = data[1];
const order = Array.from({ length: m }, (_, i) => i);
const W = (i) => data[4 + 3 * i];
order.sort((a, b) => W(a) - W(b));
const parent = new Int32Array(n + 1).map((_, i) => i);
const size = new Int32Array(n + 1).fill(1);
function find(x) {
  while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; }
  return x;
}
let total = 0, unique = true;
for (let i = 0, j; i < m; i = j) {
  for (j = i; j < m && W(order[j]) === W(order[i]); j++);
  let cand = 0, used = 0;
  for (let k = i; k < j; k++) if (find(data[2 + 3 * order[k]]) !== find(data[3 + 3 * order[k]])) cand++; // count first
  for (let k = i; k < j; k++) {
    const e = order[k];
    let a = find(data[2 + 3 * e]), b = find(data[3 + 3 * e]);
    if (a === b) continue;
    if (size[a] < size[b]) [a, b] = [b, a];
    parent[b] = a;
    size[a] += size[b];
    used++;
    total += W(e);
  }
  if (cand > used) unique = false;
}
console.log(total + '\n' + (unique ? 'UNIQUE' : 'NOT UNIQUE'));
