const [a, b] = require('fs').readFileSync(0, 'utf8').split('\n').map((l) => l.trim());
const out = [];
for (let i = 0; i < Math.max(a.length, b.length); i++) {
  if (i < a.length) out.push(a[i]);
  if (i < b.length) out.push(b[i]);
}
console.log(out.join(''));
