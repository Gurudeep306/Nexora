const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const n = +t[0], m = +t[1];
const p = new Int32Array(n + 1).map((_, i) => i);
const x = new Uint8Array(n + 1); // parity relative to the parent (to the root after find)
function find(a) {
  let r = a, acc = 0;
  while (p[r] !== r) { acc ^= x[r]; r = p[r]; }
  while (p[a] !== a) { // point the path at the root, with parities to the root
    const nxt = p[a], old = x[a];
    x[a] = acc; p[a] = r;
    acc ^= old;
    a = nxt;
  }
  return r;
}
let ans = m;
for (let i = 0; i < m; i++) {
  const a = +t[2 + 3 * i] - 1, b = +t[3 + 3 * i], w = t[4 + 3 * i] === 'even' ? 0 : 1;
  const ra = find(a), rb = find(b);
  if (ra === rb) {
    if ((x[a] ^ x[b]) !== w) { ans = i; break; }
  } else {
    p[ra] = rb;
    x[ra] = x[a] ^ x[b] ^ w;
  }
}
console.log(ans);
