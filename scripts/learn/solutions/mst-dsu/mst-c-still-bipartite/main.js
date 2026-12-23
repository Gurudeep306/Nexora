const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = data[0], m = data[1];
const p = new Int32Array(n + 1).map((_, i) => i);
const x = new Uint8Array(n + 1); // colour relative to the parent (to the root after find)
function find(a) {
  let r = a, acc = 0;
  while (p[r] !== r) { acc ^= x[r]; r = p[r]; }
  while (p[a] !== a) {
    const nxt = p[a], old = x[a];
    x[a] = acc; p[a] = r;
    acc ^= old;
    a = nxt;
  }
  return r;
}
const out = [];
let ok = true;
for (let i = 0; i < m; i++) {
  if (ok) {
    const u = data[2 + 2 * i], v = data[3 + 2 * i];
    const ru = find(u), rv = find(v);
    if (ru === rv) {
      if (x[u] === x[v]) ok = false; // an odd cycle: no split from now on
    } else {
      p[ru] = rv;
      x[ru] = x[u] ^ x[v] ^ 1;
    }
  }
  out.push(ok ? '1' : '0');
}
console.log(out.join(''));
