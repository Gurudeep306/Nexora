const s = require('fs').readFileSync(0, 'utf8').trim();
const n = s.length, q = n / 4;
const ix = { Q: 0, W: 1, E: 2, R: 3 };
const out = [0, 0, 0, 0];
for (const c of s) out[ix[c]]++;
const ok = () => out[0] <= q && out[1] <= q && out[2] <= q && out[3] <= q;
if (ok()) {
  console.log('0');
} else {
  let l = 0, best = n;
  for (let r = 0; r < n; r++) {
    out[ix[s[r]]]--;
    while (l < n && ok()) {
      if (r - l + 1 < best) best = r - l + 1;
      out[ix[s[l++]]]++;
    }
  }
  console.log(String(best));
}
