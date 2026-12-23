const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
const orient = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
const all = [];
for (let i = 0; i < n; i++) all.push([data[1 + 2 * i], data[2 + 2 * i]]);
all.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
let rest = all.filter((q, i) => i === 0 || q[0] !== all[i - 1][0] || q[1] !== all[i - 1][1]);
let layers = 0;
while (rest.length) {
  layers++;
  const m = rest.length;
  if (m <= 2 || rest.every((q) => orient(rest[0], rest[m - 1], q) === 0)) break;   // one line: the last layer
  const on = new Array(m).fill(false);
  for (let pass = 0; pass < 2; pass++) {           // lower chain, then upper chain
    const h = [];
    for (let s = 0; s < m; s++) {
      const i = pass === 0 ? s : m - 1 - s;
      while (h.length >= 2 && orient(rest[h[h.length - 2]], rest[h[h.length - 1]], rest[i]) < 0) h.pop();   // right turn only
      h.push(i);
    }
    for (const i of h) on[i] = true;
  }
  rest = rest.filter((_, i) => !on[i]);            // stays sorted
}
console.log(String(layers));
