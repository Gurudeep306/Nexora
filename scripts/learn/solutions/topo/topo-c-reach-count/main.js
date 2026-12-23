const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = t[0], m = t[1];
const adj = Array.from({ length: n + 1 }, () => []);
const ind = new Int32Array(n + 1);
for (let i = 0; i < m; i++) {
  adj[t[2 + 2 * i]].push(t[3 + 2 * i]);
  ind[t[3 + 2 * i]]++;
}
const order = [];
for (let x = 1; x <= n; x++) if (ind[x] === 0) order.push(x);
for (let h = 0; h < order.length; h++) for (const v of adj[order[h]]) if (--ind[v] === 0) order.push(v);
const W = (n >> 5) + 1; // 32-bit words per bitset
const bits = new Int32Array((n + 1) * W);
function popcount(x) {
  x -= (x >>> 1) & 0x55555555;
  x = (x & 0x33333333) + ((x >>> 2) & 0x33333333);
  return (((x + (x >>> 4)) & 0x0f0f0f0f) * 0x01010101) >>> 24;
}
const ans = new Array(n + 1);
for (let k = order.length - 1; k >= 0; k--) { // everything u points to is already done
  const u = order[k], bu = u * W;
  for (const v of adj[u]) {
    const bv = v * W;
    for (let w = 0; w < W; w++) bits[bu + w] |= bits[bv + w];
    bits[bu + (v >> 5)] |= 1 << (v & 31);
  }
  let c = 0;
  for (let w = 0; w < W; w++) c += popcount(bits[bu + w]);
  ans[u] = c;
}
console.log(ans.slice(1).join(' '));
