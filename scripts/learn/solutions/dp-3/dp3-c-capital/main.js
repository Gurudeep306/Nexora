const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const head = new Int32Array(n).fill(-1), to = new Int32Array(2 * n), cost = new Int8Array(2 * n), next = new Int32Array(2 * n);
let ec = 0;
for (let e = 0; e < n - 1; e++) {
  const a = v[1 + 2 * e] - 1, b = v[2 + 2 * e] - 1;
  to[ec] = b; cost[ec] = 0; next[ec] = head[a]; head[a] = ec++;   // along the road: no turn
  to[ec] = a; cost[ec] = 1; next[ec] = head[b]; head[b] = ec++;   // against it: one turn
}
const par = new Int32Array(n).fill(-1), pc = new Int8Array(n), seen = new Uint8Array(n);
const order = [0];
seen[0] = 1;
for (let i = 0; i < order.length; i++)
  for (let e = head[order[i]]; e !== -1; e = next[e])
    if (!seen[to[e]]) { const w = to[e]; seen[w] = 1; par[w] = order[i]; pc[w] = cost[e]; order.push(w); }
const ans = new Int32Array(n);
for (let i = 1; i < n; i++) ans[0] += pc[i];
for (let i = 1; i < n; i++) {                     // move the capital from p to c
  const c = order[i];
  ans[c] = ans[par[c]] + (pc[c] === 0 ? 1 : -1);
}
let best = Infinity;
for (const x of ans) best = Math.min(best, x);
const cities = [];
for (let i = 0; i < n; i++) if (ans[i] === best) cities.push(i + 1);
console.log(best + '\n' + cities.join(' '));
