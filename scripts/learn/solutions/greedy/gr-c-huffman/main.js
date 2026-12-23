const s = require('fs').readFileSync(0, 'utf8').trim();

const h = [];                                   // min-heap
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

const cnt = new Array(26).fill(0);
for (let i = 0; i < s.length; i++) cnt[s.charCodeAt(i) - 97]++;
for (const c of cnt) if (c) push(c);
if (h.length === 1) {
  console.log(String(s.length));                // one letter: 1 bit each
} else {
  let bits = 0;
  while (h.length > 1) {
    const x = pop(), y = pop();                 // the two rarest groups
    bits += x + y;
    push(x + y);
  }
  console.log(String(bits));
}
