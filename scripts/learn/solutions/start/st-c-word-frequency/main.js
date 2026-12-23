const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let p = 0;
const next = () => data[p++];
const n = Number(next());
const count = new Map();
for (let i = 0; i < n; i++) {
  const w = next();
  count.set(w, (count.get(w) ?? 0) + 1);
}
const keys = [...count.keys()].sort();   // plain sort() is dictionary order for lowercase words
console.log(keys.map((w) => `${w} ${count.get(w)}`).join('\n'));
