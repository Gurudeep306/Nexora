const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const a = v.slice(1, 1 + Number(v[0]));
a.sort((x, y) => { const p = x + y, q = y + x; return p > q ? -1 : p < q ? 1 : 0; });
const r = a.join('');
console.log(r[0] === '0' ? '0' : r);     // every number was zero
