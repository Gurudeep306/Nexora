const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const B = Number(t[0]), q = Number(t[1]);
const cache = new Map();                 // insertion order = order of last use
let used = 0, p = 2;
const out = [];
for (let i = 0; i < q; i++) {
  const op = t[p++], k = t[p++];
  if (op === 'get') {
    if (!cache.has(k)) { out.push('-1'); continue; }
    const s = cache.get(k);
    cache.delete(k); cache.set(k, s);
    out.push(String(s));
    continue;
  }
  const sz = Number(t[p++]);
  if (cache.has(k)) { used -= cache.get(k); cache.delete(k); }
  cache.set(k, sz);
  used += sz;
  let ev = 0;
  while (used > B) {                     // evict until it fits
    const [oldKey, s] = cache.entries().next().value;
    cache.delete(oldKey);
    used -= s;
    ev++;
  }
  out.push('evicted ' + ev);
}
console.log(out.join('\n'));
