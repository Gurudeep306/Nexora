const [a, b] = require('fs').readFileSync(0, 'utf8').split('\n').map((l) => l.trim());
const f = new Array(26).fill(-1), g = new Array(26).fill(-1);
let ok = a.length === b.length;
for (let i = 0; ok && i < a.length; i++) {
  const x = a.charCodeAt(i) - 97, y = b.charCodeAt(i) - 97;
  if ((f[x] !== -1 && f[x] !== y) || (g[y] !== -1 && g[y] !== x)) ok = false;
  f[x] = y;
  g[y] = x;
}
console.log(ok ? 'YES' : 'NO');
