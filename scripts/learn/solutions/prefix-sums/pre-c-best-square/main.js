const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const R = v[0], C = v[1], k = v[2];
const P = Array.from({ length: R + 1 }, () => new Float64Array(C + 1));
let p = 3;
for (let i = 0; i < R; i++)
  for (let j = 0; j < C; j++) P[i + 1][j + 1] = v[p++] + P[i][j + 1] + P[i + 1][j] - P[i][j];
let best = -Infinity;
for (let i = 0; i + k <= R; i++)
  for (let j = 0; j + k <= C; j++)
    best = Math.max(best, P[i + k][j + k] - P[i][j + k] - P[i + k][j] + P[i][j]);
console.log(String(best));
