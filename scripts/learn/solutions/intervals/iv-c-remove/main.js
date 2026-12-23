const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const a = v[1 + 2 * n], b = v[2 + 2 * n];
const out = [];
for (let i = 0; i < n; i++) {
  const s = v[1 + 2 * i], e = v[2 + 2 * i];
  if (e <= a || s >= b) { out.push(s + ' ' + e); continue; }
  if (s < a) out.push(s + ' ' + a);
  if (e > b) out.push(b + ' ' + e);
}
console.log([out.length, ...out].join('\n'));
