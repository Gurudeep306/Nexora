const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const R = v[0], C = v[1];
const M = [];
for (let i = 0; i < R; i++) M.push(v.slice(2 + i * C, 2 + (i + 1) * C));
let best = -Infinity;
const col = new Float64Array(C);
for (let top = 0; top < R; top++) {
  col.fill(0);
  for (let bot = top; bot < R; bot++) {
    let run = 0;
    for (let j = 0; j < C; j++) {
      col[j] += M[bot][j];
      run = j === 0 ? col[j] : Math.max(col[j], run + col[j]);
      if (run > best) best = run;
    }
  }
}
console.log(String(best));
