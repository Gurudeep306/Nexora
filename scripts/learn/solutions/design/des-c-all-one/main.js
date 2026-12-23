const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const q = Number(t[0]);
const prv = new Int32Array(q + 2), nxt = new Int32Array(q + 2), fc = new Int32Array(q + 2);  // 0 = sentinel
const unlink = (c) => { nxt[prv[c]] = nxt[c]; prv[nxt[c]] = prv[c]; };
const insertAfter = (a, c) => { prv[c] = a; nxt[c] = nxt[a]; prv[nxt[a]] = c; nxt[a] = c; };
const cnt = new Map();
const out = [];
let p = 1;
for (let i = 0; i < q; i++) {
  const op = t[p++];
  if (op === 'inc') {
    const k = t[p++];
    const c = cnt.get(k) || 0;
    if (fc[c + 1] === 0) insertAfter(c, c + 1);        // c + 1 sits right after c
    fc[c + 1]++;
    if (c > 0 && --fc[c] === 0) unlink(c);
    cnt.set(k, c + 1);
  } else if (op === 'dec') {
    const k = t[p++];
    if (!cnt.has(k)) continue;
    const c = cnt.get(k);
    if (c > 1) {
      if (fc[c - 1] === 0) insertAfter(prv[c], c - 1);  // right before c
      fc[c - 1]++;
      cnt.set(k, c - 1);
    } else cnt.delete(k);
    if (--fc[c] === 0) unlink(c);
  } else out.push(String(op === 'max' ? prv[0] : nxt[0]));
}
console.log(out.length ? out.join('\n') : 'NONE');
