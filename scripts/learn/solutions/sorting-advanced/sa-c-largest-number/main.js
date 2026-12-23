const parts = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const n = Number(parts[0]);
const w = parts.slice(1, 1 + n);
w.sort((x, y) => {
  const a = x + y, b = y + x;
  return a > b ? -1 : a < b ? 1 : 0;
});
const r = w.join('');
console.log(r[0] === '0' ? '0' : r);
