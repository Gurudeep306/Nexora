const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
let p = 0;
const n = data[p++], q = data[p++];
const a = data.slice(p, p + n); p += n;
let B = 1;
while (B * B < n) B++;
const nb = Math.ceil(n / B);
const bsum = new Array(nb).fill(0), lazy = new Array(nb).fill(0);   // lazy[b]: added to every cell of block b
for (let i = 0; i < n; i++) bsum[Math.floor(i / B)] += a[i];
const out = [];
for (let k = 0; k < q; k++) {
  const t = data[p++];
  let l = data[p++] - 1;
  const r = data[p++] - 1;
  if (t === 1) {
    const x = data[p++];
    while (l <= r && l % B !== 0) { a[l] += x; bsum[Math.floor(l / B)] += x; l++; }
    while (l + B - 1 <= r) { lazy[Math.floor(l / B)] += x; l += B; }
    while (l <= r) { a[l] += x; bsum[Math.floor(l / B)] += x; l++; }
  } else {
    let s = 0;
    while (l <= r && l % B !== 0) { s += a[l] + lazy[Math.floor(l / B)]; l++; }
    while (l + B - 1 <= r) { const b = Math.floor(l / B); s += bsum[b] + lazy[b] * B; l += B; }
    while (l <= r) { s += a[l] + lazy[Math.floor(l / B)]; l++; }
    out.push(s);
  }
}
console.log(out.join('\n'));
