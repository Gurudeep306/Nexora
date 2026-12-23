const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const n = Number(data[0]);
let p = data[1];
for (let k = 2; k <= n; k++) {
  const w = data[k];
  let i = 0;
  while (i < p.length && i < w.length && p[i] === w[i]) i++;
  p = p.slice(0, i);
}
console.log(p || '-');
