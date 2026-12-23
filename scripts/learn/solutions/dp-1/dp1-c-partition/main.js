const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const a = v.slice(1, 1 + v[0]);
const total = a.reduce((s, x) => s + x, 0);
if (total % 2) console.log('NO');
else {
  const half = total / 2;
  const can = new Uint8Array(half + 1);
  can[0] = 1;
  for (const x of a) for (let s = half; s >= x; s--) if (can[s - x]) can[s] = 1;
  console.log(can[half] ? 'YES' : 'NO');   // the rest makes the other half
}
