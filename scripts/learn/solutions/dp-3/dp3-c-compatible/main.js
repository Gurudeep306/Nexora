const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], a = v.slice(1, 1 + n);
const B = 16, FULL = (1 << B) - 1;
const W = new Int32Array(1 << B).fill(-1);
for (const x of a) W[x] = x;
for (let b = 0; b < B; b++)                           // W[S] = the largest value inside S
  for (let S = 0; S <= FULL; S++)
    if ((S >> b & 1) && W[S ^ (1 << b)] > W[S]) W[S] = W[S ^ (1 << b)];
console.log(a.map(x => W[FULL ^ x]).join(' '));
