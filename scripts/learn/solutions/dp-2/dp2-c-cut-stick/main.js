const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const L = v[0], m = v[1];
const p = [0, L, ...v.slice(2, 2 + m)].sort((x, y) => x - y);
const k = m + 2;
const C = Array.from({ length: k }, () => new Float64Array(k));
for (let gap = 2; gap < k; gap++)
  for (let i = 0; i + gap < k; i++) {
    const j = i + gap;
    let best = Infinity;
    for (let x = i + 1; x < j; x++) best = Math.min(best, C[i][x] + C[x][j]);   // first cut at x
    C[i][j] = best + p[j] - p[i];                                                // costs the piece
  }
console.log(C[0][k - 1]);
