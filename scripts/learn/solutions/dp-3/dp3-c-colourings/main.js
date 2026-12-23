const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const MOD = 1000000007;
// a · b can pass 2^53, so multiply in two halves of b
const mul = (a, b) => ((a * (b >>> 16)) % MOD * 65536 + a * (b & 65535)) % MOD;
const n = v[0];
const par = new Int32Array(n).fill(-1);
const kids = Array.from({ length: n }, () => []);
for (let i = 1; i < n; i++) { par[i] = v[i] - 1; kids[par[i]].push(i); }
const order = [0];
for (let i = 0; i < order.length; i++) for (const c of kids[order[i]]) order.push(c);
const white = new Array(n).fill(1), black = new Array(n).fill(1);
for (let i = n - 1; i > 0; i--) {
  const u = order[i], p = par[u];
  white[p] = mul(white[p], (white[u] + black[u]) % MOD);   // white parent: child is free
  black[p] = mul(black[p], white[u]);                      // black parent: child is white
}
console.log((white[0] + black[0]) % MOD);
