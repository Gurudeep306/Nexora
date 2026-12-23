const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const B = 100003;                                      // a prime number of buckets
const bucket = Array.from({ length: B }, () => []);    // each bucket: [key, value] pairs
const q = Number(t[0]);
let p = 1;
const out = [];
for (let i = 0; i < q; i++) {
  const op = t[p++], k = Number(t[p++]);
  const b = bucket[k % B];
  const at = b.findIndex((kv) => kv[0] === k);
  if (op === 'put') {
    const v = t[p++];
    if (at >= 0) b[at][1] = v; else b.push([k, v]);
  } else if (op === 'get') out.push(at >= 0 ? b[at][1] : '-1');
  else if (at >= 0) { b[at] = b[b.length - 1]; b.pop(); }   // swap with the last, then shrink
}
console.log(out.length ? out.join('\n') : 'NONE');
