const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = data[0];
const d = new Array(n).fill(Infinity), used = new Uint8Array(n);
d[0] = 0;
for (let it = 0; it < n; it++) {
  let u = -1;
  for (let i = 0; i < n; i++) if (!used[i] && (u < 0 || d[i] < d[u])) u = i; // the closest unfinished town
  if (d[u] === Infinity) break;
  used[u] = 1;
  const row = 1 + u * n;
  for (let v = 0; v < n; v++) {
    const w = data[row + v];
    if (w >= 0 && d[u] + w < d[v]) d[v] = d[u] + w;
  }
}
console.log(d.map((x) => (x === Infinity ? -1 : x)).join(' '));
