const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const r = v[0], c = v[1], k = v[2];
const M = [];
for (let i = 0; i < r; i++) M.push(v.slice(3 + i * c, 3 + (i + 1) * c));
function countLE(x) {
  let i = r - 1, j = 0, cnt = 0;
  while (i >= 0 && j < c) {
    if (M[i][j] <= x) { cnt += i + 1; j++; }
    else i--;
  }
  return cnt;
}
let lo = M[0][0], hi = M[r - 1][c - 1];
while (lo < hi) {
  const mid = lo + Math.floor((hi - lo) / 2);
  if (countLE(mid) >= k) hi = mid; else lo = mid + 1;
}
console.log(lo);
