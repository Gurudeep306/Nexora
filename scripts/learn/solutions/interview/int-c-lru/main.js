const lines = require('fs').readFileSync(0, 'utf8').split('\n');
const [cap, q] = lines[0].trim().split(/\s+/).map(Number);
const cache = new Map(); // a Map keeps insertion order: least -> most recently used
const out = [];
for (let i = 1; i <= q; i++) {
  const p = lines[i].trim().split(/\s+/);
  const key = Number(p[1]);
  if (p[0] === 'get') {
    if (!cache.has(key)) { out.push(-1); continue; }
    const v = cache.get(key);
    cache.delete(key); cache.set(key, v); // a get counts as a use: move to the end
    out.push(v);
  } else {
    cache.delete(key);
    cache.set(key, Number(p[2]));
    if (cache.size > cap) cache.delete(cache.keys().next().value); // forget the least recently used
  }
}
console.log(out.join('\n'));
