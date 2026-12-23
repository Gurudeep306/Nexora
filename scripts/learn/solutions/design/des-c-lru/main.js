const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const cap = Number(t[0]), q = Number(t[1]);
// A Map remembers insertion order: delete + set moves a key to the back.
const cache = new Map();
let p = 2;
const out = [];
for (let i = 0; i < q; i++) {
  const op = t[p++], k = t[p++];
  if (op === 'get') {
    if (!cache.has(k)) { out.push('-1'); continue; }
    const v = cache.get(k);
    cache.delete(k); cache.set(k, v);                 // most recent at the back
    out.push(v);
  } else {
    const v = t[p++];
    cache.delete(k);
    cache.set(k, v);
    if (cache.size > cap) cache.delete(cache.keys().next().value);   // evict the front
  }
}
console.log(out.length ? out.join('\n') : 'NONE');
