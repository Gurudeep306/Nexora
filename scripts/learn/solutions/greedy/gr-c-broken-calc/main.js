const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const q = v[0];
const out = [];
for (let k = 0; k < q; k++) {
  const x = v[1 + 2 * k];
  let y = v[2 + 2 * k], ops = 0;
  while (y > x) { y = y % 2 === 0 ? y / 2 : y + 1; ops++; }   // walk back from Y
  out.push(ops + x - y);
}
console.log(out.join('\n'));
