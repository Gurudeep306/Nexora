const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const n = Number(data[0]);
const v = data.slice(1, 1 + n);
v.sort((a, b) => {
  const x = a + b, y = b + a;
  return x > y ? -1 : x < y ? 1 : 0;
});
const r = v.join('');
console.log(r[0] === '0' ? '0' : r);
