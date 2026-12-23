const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = data[0], N = n * n;
const h = data.slice(1, 1 + N);
const order = Array.from({ length: N }, (_, i) => i).sort((a, b) => h[a] - h[b]);
const parent = new Int32Array(N).map((_, i) => i);
const on = new Uint8Array(N);
function find(x) {
  while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; }
  return x;
}
const dr = [-1, 1, 0, 0], dc = [0, 0, -1, 1];
let ans = h[0];
for (const x of order) { // the water reaches cells by height
  on[x] = 1;
  const r = Math.floor(x / n), c = x % n;
  for (let d = 0; d < 4; d++) {
    const rr = r + dr[d], cc = c + dc[d];
    if (rr < 0 || rr >= n || cc < 0 || cc >= n || !on[rr * n + cc]) continue;
    const a = find(x), b = find(rr * n + cc);
    if (a !== b) parent[a] = b;
  }
  if (on[0] && on[N - 1] && find(0) === find(N - 1)) { ans = h[x]; break; }
}
console.log(ans);
