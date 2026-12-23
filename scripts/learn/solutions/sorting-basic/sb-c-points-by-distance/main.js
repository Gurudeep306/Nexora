const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const p = [];
for (let i = 0; i < n; i++) {
  const x = v[1 + 2 * i], y = v[2 + 2 * i];
  p.push([BigInt(x) * BigInt(x) + BigInt(y) * BigInt(y), x, y]);   // up to 2·10^18: BigInt
}
p.sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : a[1] - b[1] || a[2] - b[2]));
console.log(p.map((q) => `${q[1]} ${q[2]}`).join('\n'));
