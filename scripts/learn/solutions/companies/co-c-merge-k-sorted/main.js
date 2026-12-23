const lines = require('fs').readFileSync(0, 'utf8').split('\n');
const k = Number(lines[0]);
const L = [];
for (let i = 0; i < k; i++) L.push(lines[1 + i].trim().split(/\s+/).slice(1).map(Number));
const pos = new Int32Array(k);
const key = (i) => L[i][pos[i]];
const h = []; // min-heap of list ids, ordered by each list's head
function up(i) { while (i > 0) { const p = (i - 1) >> 1; if (key(h[p]) <= key(h[i])) break; [h[p], h[i]] = [h[i], h[p]]; i = p; } }
function down(i) {
  for (;;) {
    const l = 2 * i + 1, r = l + 1;
    let m = i;
    if (l < h.length && key(h[l]) < key(h[m])) m = l;
    if (r < h.length && key(h[r]) < key(h[m])) m = r;
    if (m === i) return;
    [h[m], h[i]] = [h[i], h[m]]; i = m;
  }
}
for (let i = 0; i < k; i++) { h.push(i); up(h.length - 1); }
const out = [];
while (h.length) {
  const i = h[0]; // the list with the smallest head
  out.push(L[i][pos[i]]);
  if (++pos[i] < L[i].length) down(0); // its next value takes its place
  else { const last = h.pop(); if (h.length) { h[0] = last; down(0); } }
}
console.log(out.join(' '));
