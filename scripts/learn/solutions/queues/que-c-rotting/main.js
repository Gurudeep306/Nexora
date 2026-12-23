const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const r = +data[0], c = +data[1];
const g = [];
for (let i = 0; i < r; i++) g.push(data[2 + i].split(''));
const q = new Int32Array(r * c), tm = new Int32Array(r * c);   // queue of cells with their minute
let h = 0, t = 0, fresh = 0;
for (let i = 0; i < r; i++)
  for (let j = 0; j < c; j++) {
    if (g[i][j] === '2') { q[t] = i * c + j; tm[t++] = 0; }
    else if (g[i][j] === '1') fresh++;
  }
let last = 0;
const di = [1, -1, 0, 0], dj = [0, 0, 1, -1];
while (h < t) {
  const cell = q[h], m = tm[h++], i = Math.floor(cell / c), j = cell % c;
  last = m;
  for (let k = 0; k < 4; k++) {
    const a = i + di[k], b = j + dj[k];
    if (a >= 0 && a < r && b >= 0 && b < c && g[a][b] === '1') {
      g[a][b] = '2';                           // mark when enqueuing
      fresh--;
      q[t] = a * c + b;
      tm[t++] = m + 1;
    }
  }
}
console.log(fresh ? -1 : last);
