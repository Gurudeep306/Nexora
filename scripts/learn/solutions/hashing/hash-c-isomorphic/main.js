const [a, b] = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const shape = (w) => { const first = new Map(); return [...w].map((c) => { if (!first.has(c)) first.set(c, first.size); return first.get(c); }).join(','); };
console.log(a.length === b.length && shape(a) === shape(b) ? 'YES' : 'NO');
