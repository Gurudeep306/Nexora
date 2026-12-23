const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = v[0];
const ev = [];
for (let k = 0; k < n; k++) ev.push([v[1 + 2 * k], v[2 + 2 * k]]);
ev.sort((a, b) => a[0] - b[0]);                 // by start
const h = [];                                   // min-heap of end days
const push = (x) => {
  h.push(x);
  for (let i = h.length - 1; i > 0; ) {
    const p = (i - 1) >> 1;
    if (h[p] <= h[i]) break;
    [h[p], h[i]] = [h[i], h[p]]; i = p;
  }
};
const pop = () => {
  const top = h[0], last = h.pop();
  if (h.length) {
    h[0] = last;
    for (let i = 0; ; ) {
      const l = 2 * i + 1, r = l + 1; let m = i;
      if (l < h.length && h[l] < h[m]) m = l;
      if (r < h.length && h[r] < h[m]) m = r;
      if (m === i) break;
      [h[m], h[i]] = [h[i], h[m]]; i = m;
    }
  }
  return top;
};
let day = 0, i = 0, count = 0;
while (i < n || h.length) {
  if (!h.length) day = Math.max(day, ev[i][0]); // jump over empty days
  while (i < n && ev[i][0] <= day) push(ev[i++][1]);
  while (h.length && h[0] < day) pop();         // already over
  if (h.length) { pop(); count++; day++; }      // soonest-ending first
}
console.log(String(count));
