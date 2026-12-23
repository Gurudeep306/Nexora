const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const k = v[0];
const c = v.slice(1, 1 + k);
const firstFailure = () => {
  if (k < 2) return -1;
  const B = c[k - 1] + c[k - 2];                // a failure, if any, is below this
  const best = new Int32Array(B + 1).fill(1 << 30);
  best[0] = 0;
  for (let a = 1; a <= B; a++)
    for (const x of c) {
      if (x > a) break;
      if (best[a - x] + 1 < best[a]) best[a] = best[a - x] + 1;
    }
  for (let x = 1; x <= B; x++) {
    let a = x, g = 0;
    for (let i = k - 1; i >= 0; i--) { g += Math.floor(a / c[i]); a %= c[i]; }   // greedy's count
    if (g > best[x]) return x;
  }
  return -1;
};
console.log(String(firstFailure()));
