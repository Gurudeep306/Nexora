const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const m = Number(t[0]) / 2;
const left = [], val = [];
for (let j = 0; j < m; j++) { left.push(Number(t[1 + 2 * j])); val.push(t[2 + 2 * j]); }
const q = Number(t[1 + 2 * m]);
let p = 2 + 2 * m, i = 0;
const out = [];
for (let k = 0; k < q; k++, p += 2) {
  let n = Number(t[p + 1]), last = '-1';
  while (i < m && n > 0) {
    if (left[i] >= n) {                 // this run covers the rest
      left[i] -= n; last = val[i]; n = 0;
      if (left[i] === 0) i++;
    } else { n -= left[i]; i++; }       // eat the whole run
  }
  out.push(n === 0 ? last : '-1');
}
console.log(out.join('\n'));
