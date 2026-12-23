const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const pos = new Int32Array(n + 1), tree = new Int32Array(n + 1);
for (let i = 0; i < n; i++) pos[v[1 + n + i]] = i;
let inv = 0;
for (let i = 0; i < n; i++) {
  const b = pos[v[1 + i]] + 1;
  let s = 0;
  for (let k = b; k > 0; k -= k & -k) s += tree[k];
  inv += i - s;
  for (let k = b; k <= n; k += k & -k) tree[k]++;
}
console.log(String(inv));
