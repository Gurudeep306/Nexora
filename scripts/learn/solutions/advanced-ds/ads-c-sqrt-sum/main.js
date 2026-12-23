const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
let p = 0;
const n = data[p++], q = data[p++];
const a = data.slice(p, p + n); p += n;
let B = 1;
while (B * B < n) B++;
const block = new Array(Math.ceil(n / B)).fill(0);
for (let i = 0; i < n; i++) block[Math.floor(i / B)] += a[i];
const out = [];
for (let k = 0; k < q; k++) {
  const t = data[p++];
  if (t === 1) {
    const i = data[p++] - 1, x = data[p++];
    block[Math.floor(i / B)] += x - a[i];
    a[i] = x;
  } else {
    let l = data[p++] - 1, s = 0;
    const r = data[p++] - 1;
    while (l <= r && l % B !== 0) s += a[l++];                         // loose cells, left
    while (l + B - 1 <= r) { s += block[Math.floor(l / B)]; l += B; }  // whole blocks
    while (l <= r) s += a[l++];                                        // loose cells, right
    out.push(s);
  }
}
console.log(out.join('\n'));
