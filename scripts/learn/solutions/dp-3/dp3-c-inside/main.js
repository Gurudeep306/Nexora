const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], a = v.slice(1, 1 + n);
const B = 16;
const F = new Int32Array(1 << B);
for (const x of a) F[x]++;
for (let b = 0; b < B; b++)                           // let bit b go: add the masks without it
  for (let S = 0; S < (1 << B); S++)
    if (S >> b & 1) F[S] += F[S ^ (1 << b)];
console.log(a.map(x => F[x]).join(' '));
