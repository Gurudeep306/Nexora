const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const text = data[0], k = Number(data[1]), pats = data.slice(2, 2 + k);
let total = 1;
for (const w of pats) total += w.length;
const go = new Int32Array(total * 26).fill(-1);   // go[u * 26 + c]
let m = 1;
const term = new Int32Array(k);
pats.forEach((w, p) => {
  let u = 0;
  for (let i = 0; i < w.length; i++) {
    const c = w.charCodeAt(i) - 97;
    if (go[u * 26 + c] < 0) go[u * 26 + c] = m++;
    u = go[u * 26 + c];
  }
  term[p] = u;   // node where pattern p ends
});
const fail = new Int32Array(m), order = new Int32Array(m);   // order: BFS order (by depth)
let head = 0, tail = 0;
for (let c = 0; c < 26; c++) {
  if (go[c] < 0) go[c] = 0;
  else order[tail++] = go[c];
}
while (head < tail) {
  const u = order[head++];
  for (let c = 0; c < 26; c++) {
    const v = go[u * 26 + c];
    if (v < 0) go[u * 26 + c] = go[fail[u] * 26 + c];   // missing edge: borrow the fallback's move
    else { fail[v] = go[fail[u] * 26 + c]; order[tail++] = v; }
  }
}
const INF = 2147483647;
const first = new Int32Array(m).fill(INF);   // earliest text index that ends in each node
for (let i = 0, u = 0; i < text.length; i++) {
  u = go[u * 26 + text.charCodeAt(i) - 97];
  if (first[u] === INF) first[u] = i;
}
for (let i = tail - 1; i >= 0; i--)   // deepest first: also ends at every link target
  first[fail[order[i]]] = Math.min(first[fail[order[i]]], first[order[i]]);
const out = [];
for (let p = 0; p < k; p++) out.push(String(first[term[p]] === INF ? -1 : first[term[p]] - pats[p].length + 1));
console.log(out.join('\n'));
