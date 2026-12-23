const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const a = v.slice(1, 1 + n);
const idx = Array.from({ length: n }, (_, i) => i).sort((x, y) => a[x] - a[y]);
const home = new Int32Array(n);
for (let p = 0; p < n; p++) home[idx[p]] = p;
const seen = new Uint8Array(n);
let cycles = 0;
for (let i = 0; i < n; i++) {
  if (seen[i]) continue;
  cycles++;
  for (let j = i; !seen[j]; j = home[j]) seen[j] = 1;
}
console.log(String(n - cycles));
