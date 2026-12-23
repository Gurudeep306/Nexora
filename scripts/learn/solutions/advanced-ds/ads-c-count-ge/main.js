const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
let p = 0;
const n = data[p++], q = data[p++];
const a = data.slice(p, p + n); p += n;
let B = 1;
while (B * B < n) B++;
const blocks = [];                                // each block kept sorted
for (let i = 0; i < n; i += B) blocks.push(a.slice(i, i + B).sort((x, y) => x - y));
const lowerBound = (s, x) => {
  let lo = 0, hi = s.length;
  while (lo < hi) { const m = (lo + hi) >> 1; if (s[m] < x) lo = m + 1; else hi = m; }
  return lo;
};
const out = [];
for (let k = 0; k < q; k++) {
  if (data[p++] === 1) {
    const i = data[p++] - 1, x = data[p++];
    const s = blocks[Math.floor(i / B)];
    s.splice(lowerBound(s, a[i]), 1);
    s.splice(lowerBound(s, x), 0, x);
    a[i] = x;
  } else {
    let l = data[p++] - 1, c = 0;
    const r = data[p++] - 1, x = data[p++];
    while (l <= r && l % B !== 0) { if (a[l] >= x) c++; l++; }
    while (l + B - 1 <= r) {                        // values >= x in a whole block
      const s = blocks[Math.floor(l / B)];
      c += s.length - lowerBound(s, x);
      l += B;
    }
    while (l <= r) { if (a[l] >= x) c++; l++; }
    out.push(c);
  }
}
console.log(out.join('\n'));
