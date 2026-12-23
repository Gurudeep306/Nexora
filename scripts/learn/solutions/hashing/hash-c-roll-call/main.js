const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const q = Number(data[0]);
const cnt = new Map();
const out = [];
for (let i = 1; i <= q; i++) {
  const c = cnt.get(data[i]) ?? 0;
  out.push(c);
  cnt.set(data[i], c + 1);
}
console.log(out.join('\n'));
