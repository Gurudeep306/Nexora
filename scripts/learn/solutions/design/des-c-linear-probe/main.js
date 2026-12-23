const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const m = Number(t[0]), q = Number(t[1]);
const table = new Array(m).fill(-1);                 // -1 = empty
const out = [];
for (let j = 0; j < q; j++) {
  const op = t[2 + 2 * j], x = Number(t[3 + 2 * j]);
  let i = x % m, probes = 1;
  while (table[i] !== -1 && table[i] !== x) { i = (i + 1) % m; probes++; }   // walk to x or a gap
  if (op === 'insert') {
    if (table[i] === -1) table[i] = x;
    out.push(String(probes));
  } else out.push((table[i] === x ? 'found ' : 'missing ') + probes);
}
console.log(out.join('\n'));
