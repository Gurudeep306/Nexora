const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0], p = data[1];
const a = data.slice(2, 2 + n);
let r = 0;
for (const x of a) r = (r + x) % p;
if (r === 0) {
  console.log('0');
} else {
  const last = new Map([[0, -1]]);
  let cur = 0, best = n;
  for (let j = 0; j < n; j++) {
    cur = (cur + a[j]) % p;
    const i = last.get(((cur - r) % p + p) % p);
    if (i !== undefined && j - i < best) best = j - i;
    last.set(cur, j);
  }
  console.log(String(best < n ? best : -1));
}
