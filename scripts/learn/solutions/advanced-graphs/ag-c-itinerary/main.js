const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = data[0], m = data[1];
const adj = Array.from({ length: n + 1 }, () => []);
const outd = new Int32Array(n + 1), ind = new Int32Array(n + 1);
for (let i = 0; i < m; i++) {
  const u = data[2 + 2 * i], v = data[3 + 2 * i];
  adj[u].push(v); outd[u]++; ind[v]++;
}
const solve = () => {
  let start = -1, plus = 0, minus = 0;
  for (let v = 1; v <= n; v++) {
    const d = outd[v] - ind[v];
    if (d === 1) { plus++; start = v; }
    else if (d === -1) minus++;
    else if (d !== 0) return 'IMPOSSIBLE';
  }
  if (plus > 1 || plus !== minus) return 'IMPOSSIBLE';
  if (start === -1) for (let v = n; v >= 1; v--) if (outd[v]) start = v;   // smallest stop with a ticket
  for (const a of adj) a.sort((x, y) => y - x);   // pop() takes the smallest
  const st = [start], path = [];
  while (st.length) {
    const u = st[st.length - 1];
    if (adj[u].length) st.push(adj[u].pop());
    else path.push(st.pop());
  }
  return path.length === m + 1 ? path.reverse().join(' ') : 'IMPOSSIBLE';
};
console.log(solve());
