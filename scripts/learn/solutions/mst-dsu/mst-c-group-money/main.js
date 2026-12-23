const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = data[0], q = data[1];
const parent = new Int32Array(n + 1).map((_, i) => i);
const size = new Int32Array(n + 1).fill(1);
// totals stay below 2^53, so plain numbers are exact
const money = new Float64Array(n + 1);
for (let i = 1; i <= n; i++) money[i] = data[1 + i];
function find(x) {
  while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; }
  return x;
}
const out = [];
let i = 2 + n;
for (let k = 0; k < q; k++) {
  const op = data[i];
  if (op === 1) {
    let a = find(data[i + 1]), b = find(data[i + 2]);
    i += 3;
    if (a !== b) {
      if (size[a] < size[b]) [a, b] = [b, a];
      parent[b] = a;
      size[a] += size[b];
      money[a] += money[b];
    }
  } else if (op === 2) {
    out.push(money[find(data[i + 1])]);
    i += 2;
  } else {
    money[find(data[i + 1])] += data[i + 2];
    i += 3;
  }
}
console.log(out.join('\n'));
