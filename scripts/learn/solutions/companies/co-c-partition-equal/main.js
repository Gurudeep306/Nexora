const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
const a = data.slice(1, 1 + n);
const total = a.reduce((s, x) => s + x, 0);
if (total % 2) console.log('NO'); // odd totals never split
else {
  const half = total / 2;
  const can = new Uint8Array(half + 1);
  can[0] = 1;
  for (const x of a) for (let s = half; s >= x; s--) if (can[s - x]) can[s] = 1; // downwards: each value once
  console.log(can[half] ? 'YES' : 'NO');
}
