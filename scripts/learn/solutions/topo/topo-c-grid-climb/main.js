const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const r = t[0], c = t[1], N = r * c;
const a = new Float64Array(N);
for (let i = 0; i < N; i++) a[i] = t[2 + i];
const idx = new Int32Array(N);
for (let i = 0; i < N; i++) idx[i] = i;
idx.sort((p, q) => a[q] - a[p]); // larger cells first
const best = new Int32Array(N).fill(1); // most cells on a climb that starts here
let ans = 1;
for (const i of idx) {
  const y = (i / c) | 0, x = i - y * c;
  let b = 1;
  if (y > 0 && a[i - c] > a[i]) b = Math.max(b, best[i - c] + 1);
  if (y < r - 1 && a[i + c] > a[i]) b = Math.max(b, best[i + c] + 1);
  if (x > 0 && a[i - 1] > a[i]) b = Math.max(b, best[i - 1] + 1);
  if (x < c - 1 && a[i + 1] > a[i]) b = Math.max(b, best[i + 1] + 1);
  best[i] = b;
  if (b > ans) ans = b;
}
console.log(ans);
