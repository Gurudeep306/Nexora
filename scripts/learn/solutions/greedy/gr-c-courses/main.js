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

const n = v[0];
const cs = [];                                  // [duration, last day]
for (let i = 0; i < n; i++) cs.push([v[1 + 2 * i], v[2 + 2 * i]]);
cs.sort((a, b) => a[1] - b[1]);
let t = 0;                                      // at most 2e14, exact in a double
for (const [d, last] of cs) {
  t += d; push(d);
  if (t > last) t -= pop();                     // drop the longest course
}
console.log(String(h.length));
