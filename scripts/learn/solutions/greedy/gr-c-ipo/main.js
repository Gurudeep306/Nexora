const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);

const h = [];                                   // max-heap
const push = (x) => {
  h.push(x);
  for (let i = h.length - 1; i > 0; ) {
    const p = (i - 1) >> 1;
    if (h[p] >= h[i]) break;
    [h[p], h[i]] = [h[i], h[p]]; i = p;
  }
};
const pop = () => {
  const top = h[0], last = h.pop();
  if (h.length) {
    h[0] = last;
    for (let i = 0; ; ) {
      const l = 2 * i + 1, r = l + 1; let m = i;
      if (l < h.length && h[l] > h[m]) m = l;
      if (r < h.length && h[r] > h[m]) m = r;
      if (m === i) break;
      [h[m], h[i]] = [h[i], h[m]]; i = m;
    }
  }
  return top;
};

const n = v[0], k = v[1];
let w = v[2];
const pr = [];                                  // [capital needed, profit]
for (let i = 0; i < n; i++) pr.push([v[3 + 2 * i], v[4 + 2 * i]]);
pr.sort((a, b) => a[0] - b[0]);
let i = 0;
for (let step = 0; step < k; step++) {
  while (i < n && pr[i][0] <= w) push(pr[i++][1]);
  if (!h.length) break;                         // nothing affordable
  w += pop();                                   // the biggest profit
}
console.log(String(w));
