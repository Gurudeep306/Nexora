const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0], k = data[1];
// a small binary min-heap holding the k highest so far
const h = [];
const up = (i) => { while (i > 0) { const p = (i - 1) >> 1; if (h[p] <= h[i]) break; [h[p], h[i]] = [h[i], h[p]]; i = p; } };
const down = (i) => {
  for (;;) {
    let m = i; const l = 2 * i + 1, r = l + 1;
    if (l < h.length && h[l] < h[m]) m = l;
    if (r < h.length && h[r] < h[m]) m = r;
    if (m === i) return;
    [h[m], h[i]] = [h[i], h[m]]; i = m;
  }
};
for (let i = 0; i < n; i++) {
  const x = data[2 + i];
  if (h.length < k) { h.push(x); up(h.length - 1); }
  else if (x > h[0]) { h[0] = x; down(0); } // replace the smallest
}
console.log(String(h[0]));
