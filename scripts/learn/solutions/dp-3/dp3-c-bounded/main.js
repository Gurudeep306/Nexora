const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], W = v[1];
let dp = new Float64Array(W + 1);
const qs = new Int32Array(W + 1), keys = new Float64Array(W + 1);
for (let t = 0; t < n; t++) {
  const w = v[2 + 3 * t], val = v[3 + 3 * t], c = v[4 + 3 * t];
  const old = dp.slice();
  for (let r = 0; r < w && r <= W; r++) {         // one remainder class at a time
    let head = 0, tail = 0;                       // deque of (q, old[x] - q*val), keys decreasing
    for (let q = 0, x = r; x <= W; q++, x += w) {
      const key = old[x] - q * val;
      while (tail > head && keys[tail - 1] <= key) tail--;
      qs[tail] = q; keys[tail++] = key;
      while (qs[head] < q - c) head++;            // more than c copies away
      dp[x] = keys[head] + q * val;
    }
  }
}
console.log(String(dp[W]));
