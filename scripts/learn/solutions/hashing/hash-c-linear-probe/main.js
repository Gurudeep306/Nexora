const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const m = data[0], n = data[1];
const t = new Array(m).fill(-1);
for (let i = 0; i < n; i++) {
  const k = data[2 + i];
  let p = k % m;
  while (t[p] !== -1) p = (p + 1) % m;
  t[p] = k;
}
console.log(t.join(' '));
