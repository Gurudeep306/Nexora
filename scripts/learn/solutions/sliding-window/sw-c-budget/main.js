const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const B = Number(data[0]), x = data[1], y = data[2];
let l = 0, cost = 0, best = 0;
for (let r = 0; r < x.length; r++) {
  cost += Math.abs(x.charCodeAt(r) - y.charCodeAt(r));
  while (cost > B) { cost -= Math.abs(x.charCodeAt(l) - y.charCodeAt(l)); l++; }
  if (r - l + 1 > best) best = r - l + 1;
}
console.log(String(best));
