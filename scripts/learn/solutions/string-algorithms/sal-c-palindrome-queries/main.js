const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const s = data[0], n = s.length, q = Number(data[1]), m = 2 * n + 1;
const t = new Uint8Array(m);   // 0 is the separator
for (let i = 0; i < n; i++) t[2 * i + 1] = s.charCodeAt(i);
const d = new Int32Array(m);
let l = 0, r = -1;
for (let i = 0; i < m; i++) {
  let k = i > r ? 0 : Math.min(d[l + r - i], r - i);
  while (i - k - 1 >= 0 && i + k + 1 < m && t[i - k - 1] === t[i + k + 1]) k++;
  d[i] = k;
  if (i + k > r) { l = i - k; r = i + k; }
}
const out = new Array(q);
for (let j = 0; j < q; j++) {
  const a = +data[2 + 2 * j], b = +data[3 + 2 * j];
  out[j] = d[a + b + 1] >= b - a + 1 ? 'YES' : 'NO';   // centre of s[a..b] is t[a+b+1]
}
console.log(out.join('\n'));
