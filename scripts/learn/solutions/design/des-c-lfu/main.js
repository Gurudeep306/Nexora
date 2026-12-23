const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const cap = Number(t[0]), q = Number(t[1]);
const val = new Map(), freq = new Map();
const bucket = new Map();               // count -> Set of keys (a Set keeps insertion order)
let minf = 0, p = 2;
const out = [];
function touch(k) {
  const f = freq.get(k);
  const b = bucket.get(f);
  b.delete(k);
  if (b.size === 0) { bucket.delete(f); if (minf === f) minf = f + 1; }
  freq.set(k, f + 1);
  if (!bucket.has(f + 1)) bucket.set(f + 1, new Set());
  bucket.get(f + 1).add(k);
}
for (let i = 0; i < q; i++) {
  const op = t[p++], k = t[p++];
  if (op === 'get') {
    if (!val.has(k)) { out.push('-1'); continue; }
    touch(k);
    out.push(val.get(k));
    continue;
  }
  const v = t[p++];
  if (val.has(k)) { val.set(k, v); touch(k); continue; }
  if (val.size === cap) {                        // evict first
    const b = bucket.get(minf);
    const old = b.values().next().value;
    b.delete(old);
    if (b.size === 0) bucket.delete(minf);
    val.delete(old); freq.delete(old);
  }
  val.set(k, v); freq.set(k, 1);
  if (!bucket.has(1)) bucket.set(1, new Set());
  bucket.get(1).add(k);
  minf = 1;
}
console.log(out.length ? out.join('\n') : 'NONE');
