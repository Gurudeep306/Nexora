const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const n = Number(data[0]), m0 = Number(data[1]), m1 = Number(data[2]);
const best = Array.from({ length: m0 + 1 }, () => new Array(m1 + 1).fill(0));
for (let i = 0; i < n; i++) {
  const s = data[3 + i];
  let z = 0;
  for (const ch of s) if (ch === '0') z++;
  const o = s.length - z;
  for (let a = m0; a >= z; a--)        // both downward: each string once
    for (let b = m1; b >= o; b--) best[a][b] = Math.max(best[a][b], best[a - z][b - o] + 1);
}
console.log(best[m0][m1]);
