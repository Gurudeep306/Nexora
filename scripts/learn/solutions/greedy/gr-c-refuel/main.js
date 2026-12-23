const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const target = v[0], n = v[2];
let fuel = v[1];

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

let i = 0, stops = 0, ans = null;
while (fuel < target) {
  while (i < n && v[3 + 2 * i] <= fuel) { push(v[4 + 2 * i]); i++; }
  if (!h.length) { ans = -1; break; }
  fuel += pop();                        // stop at the richest one, after the fact
  stops++;
}
console.log(String(ans === null ? stops : ans));
