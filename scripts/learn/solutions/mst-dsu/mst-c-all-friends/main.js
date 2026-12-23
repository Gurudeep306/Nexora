const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = data[0], m = data[1];
const order = Array.from({ length: m }, (_, i) => i).sort((a, b) => data[2 + 3 * a] - data[2 + 3 * b]);
const parent = new Int32Array(n + 1).map((_, i) => i);
function find(x) {
  while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; }
  return x;
}
let groups = n, ans = n === 1 ? 0 : -1;
if (n > 1) {
  for (const i of order) { // replay the log in time order
    const x = find(data[3 + 3 * i]), y = find(data[4 + 3 * i]);
    if (x === y) continue;
    parent[x] = y;
    if (--groups === 1) { ans = data[2 + 3 * i]; break; }
  }
}
console.log(ans);
