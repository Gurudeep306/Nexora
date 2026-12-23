const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
const h = data.slice(1, 1 + n);
let i = 0, j = n - 1, best = 0; // products stay below 2^53
while (i < j) {
  best = Math.max(best, Math.min(h[i], h[j]) * (j - i));
  if (h[i] < h[j]) i++; // the shorter wall has no better partner left
  else j--;
}
console.log(String(best));
