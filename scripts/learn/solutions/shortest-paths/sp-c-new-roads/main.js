const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = data[0];
const d = [];
for (let i = 0; i < n; i++) d.push(data.slice(1 + i * n, 1 + (i + 1) * n));
const p = 1 + n * n, k = data[p], out = [];
for (let q = 0; q < k; q++) {
  const a = data[p + 1 + 3 * q] - 1, b = data[p + 2 + 3 * q] - 1, c = data[p + 3 + 3 * q];
  if (c < d[a][b]) {
    for (let i = 0; i < n; i++) {
      const di = d[i];
      for (let j = 0; j < n; j++) { // use the new road once, in either direction
        const best = Math.min(di[a] + c + d[b][j], di[b] + c + d[a][j]);
        if (best < di[j]) di[j] = best;
      }
    }
  }
  let sum = 0;
  for (const row of d) for (const x of row) sum += x;
  out.push(sum / 2);
}
console.log(out.join(' '));
