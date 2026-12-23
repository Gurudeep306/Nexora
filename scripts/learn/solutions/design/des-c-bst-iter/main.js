const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
let p = 0;
const n = Number(t[p++]);
const key = new Array(n), L = new Int32Array(n).fill(-1), R = new Int32Array(n).fill(-1);
for (let i = 0; i < n; i++) {
  key[i] = Number(t[p++]);
  if (i === 0) continue;
  let cur = 0;                                     // walk down from the root to insert
  for (;;) {
    const side = key[i] < key[cur] ? L : R;
    if (side[cur] < 0) { side[cur] = i; break; }
    cur = side[cur];
  }
}
const st = [];
const pushLeft = (x) => { while (x >= 0) { st.push(x); x = L[x]; } };
pushLeft(0);
const q = Number(t[p++]);
const out = [];
for (let i = 0; i < q; i++) {
  const op = t[p++];
  if (op === 'hasNext') out.push(st.length ? 'true' : 'false');
  else if (!st.length) out.push('NONE');
  else { const x = st.pop(); out.push(String(key[x])); pushLeft(R[x]); }   // right subtree next
}
console.log(out.join('\n'));
