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
for (let k = 0, at = 2; k < q; k++, at += 2) {
  const i = +data[at], j = +data[at + 1];
  // Binary search the longest length L whose two pieces have equal hashes.
  let lo = 0, hi = n - Math.max(i, j);
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    const same = get(h1, p1, M1, i, i + mid - 1) === get(h1, p1, M1, j, j + mid - 1) &&
      get(h2, p2, M2, i, i + mid - 1) === get(h2, p2, M2, j, j + mid - 1);
    if (same) lo = mid; else hi = mid - 1;
  }
  out.push(lo);
}
console.log(out.join('\n'));
