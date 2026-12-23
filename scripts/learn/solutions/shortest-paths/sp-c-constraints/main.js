const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = data[0], m = data[1];
const d = new Array(n + 1).fill(0);
let out = 'NO';
for (let round = 1; round <= n; round++) {
  let changed = false;
  for (let i = 0; i < m; i++) {
    const a = data[2 + 3 * i], b = data[3 + 3 * i], c = data[4 + 3 * i]; // arrow b -> a of weight c
    if (d[b] + c < d[a]) { d[a] = d[b] + c; changed = true; } // enforce x_a <= x_b + c
  }
  if (!changed) {
    let lo = Infinity;
    for (let v = 1; v <= n; v++) lo = Math.min(lo, d[v]);
    out = 'YES\n' + d.slice(1).map((x) => x - lo).join(' ');
    break;
  }
}
console.log(out);
