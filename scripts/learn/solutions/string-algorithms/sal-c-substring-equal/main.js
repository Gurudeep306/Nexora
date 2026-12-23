const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
// Two moduli below 2^26: every product stays below 2^53, so plain numbers are exact.
const M1 = 67108859, M2 = 67108837, B1 = 131, B2 = 137;
const s = data[0], n = s.length, q = Number(data[1]);
const h1 = new Float64Array(n + 1), h2 = new Float64Array(n + 1);
const p1 = new Float64Array(n + 1), p2 = new Float64Array(n + 1);
p1[0] = p2[0] = 1;
for (let i = 0; i < n; i++) {
  const c = s.charCodeAt(i);
  h1[i + 1] = (h1[i] * B1 + c) % M1;
  h2[i + 1] = (h2[i] * B2 + c) % M2;
  p1[i + 1] = (p1[i] * B1) % M1;
  p2[i + 1] = (p2[i] * B2) % M2;
}
const get = (h, p, M, l, r) => (((h[r + 1] - h[l] * p[r - l + 1]) % M) + M) % M;
const out = [];
for (let k = 0, at = 2; k < q; k++, at += 4) {
  const a = +data[at], b = +data[at + 1], c = +data[at + 2], d = +data[at + 3];
  const ok = b - a === d - c && get(h1, p1, M1, a, b) === get(h1, p1, M1, c, d) &&
    get(h2, p2, M2, a, b) === get(h2, p2, M2, c, d);
  out.push(ok ? 'YES' : 'NO');
}
console.log(out.join('\n'));
