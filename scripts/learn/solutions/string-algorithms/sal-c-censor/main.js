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
// longest[u]: the longest pattern that ends at state u (on its own or down its links).
const longest = new Int32Array(m);
pats.forEach((w, p) => { longest[term[p]] = Math.max(longest[term[p]], w.length); });
for (let i = 0; i < tail; i++) longest[order[i]] = Math.max(longest[order[i]], longest[fail[order[i]]]);
const n = text.length, cover = new Int32Array(n + 1);   // difference array of hidden letters
for (let i = 0, u = 0; i < n; i++) {
  u = go[u * 26 + text.charCodeAt(i) - 97];
  const L = longest[u];
  if (L) { cover[i - L + 1]++; cover[i + 1]--; }
}
const out = text.split('');
for (let i = 0, run = 0; i < n; i++) {
  run += cover[i];
  if (run) out[i] = '*';
}
console.log(out.join(''));
