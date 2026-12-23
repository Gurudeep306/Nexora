const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const kids = Array.from({ length: n }, () => []);
for (let i = 1; i < n; i++) kids[v[i] - 1].push(i);
const order = [0];
for (let i = 0; i < order.length; i++) for (const c of kids[order[i]]) order.push(c);
const fr = new Int32Array(n), any = new Int32Array(n);   // u left free / no condition on u
for (let i = n - 1; i >= 0; i--) {
  const u = order[i];
  let base = 0;
  for (const c of kids[u]) base += any[c];
  fr[u] = base;
  let best = base;
  for (const c of kids[u]) best = Math.max(best, base - any[c] + fr[c] + 1);   // pair u with c
  any[u] = best;
}
console.log(any[0]);
