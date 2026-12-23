const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const r = data[0];
let p = 1, most = 0;
const edges = new Map();
for (let i = 0; i < r; i++) {
  const c = data[p];
  let x = 0;
  for (let j = 0; j < c - 1; j++) {
    x += data[p + 1 + j];
    const e = (edges.get(x) ?? 0) + 1;
    edges.set(x, e);
    if (e > most) most = e;
  }
  p += 1 + c;
}
console.log(r - most);
