const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
const d = [];
for (let i = 0; i < n; i++) d.push(data.slice(1 + i * n, 1 + (i + 1) * n));
if (n === 1) {
  console.log(0);
} else {
  const FULL = 1 << n;
  const best = new Float64Array(FULL * n).fill(Infinity);   // best[S * n + j]
  best[1 * n + 0] = 0;                                      // at city 0, visited {0}
  for (let S = 1; S < FULL; S += 2)                         // masks that contain city 0
    for (let j = 0; j < n; j++) {
      const b = best[S * n + j];
      if (b === Infinity) continue;
      for (let k = 1; k < n; k++)
        if (!(S >> k & 1)) {                                // fly to a new city k
          const t = (S | 1 << k) * n + k, c = b + d[j][k];
          if (c < best[t]) best[t] = c;
        }
    }
  let ans = Infinity;
  for (let j = 1; j < n; j++) ans = Math.min(ans, best[(FULL - 1) * n + j] + d[j][0]);
  console.log(String(ans));
}
