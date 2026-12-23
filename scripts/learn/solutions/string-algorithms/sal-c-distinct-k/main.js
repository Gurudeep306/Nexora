const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
// Two moduli below 2^26 keep every product below 2^53 (exact in a double).
const M1 = 67108859, M2 = 67108837, B1 = 131, B2 = 137;
const n = Number(data[0]), k = Number(data[1]), s = data[2];
let h1 = 0, h2 = 0, top1 = 1, top2 = 1;
for (let i = 0; i < k; i++) {
  h1 = (h1 * B1 + s.charCodeAt(i)) % M1;
  h2 = (h2 * B2 + s.charCodeAt(i)) % M2;
  if (i) { top1 = (top1 * B1) % M1; top2 = (top2 * B2) % M2; }
}
const seen = new Set([h1 * M2 + h2]);
for (let i = k; i < n; i++) {   // roll the window one letter right
  h1 = (((((h1 - s.charCodeAt(i - k) * top1) % M1) + M1) % M1) * B1 + s.charCodeAt(i)) % M1;
  h2 = (((((h2 - s.charCodeAt(i - k) * top2) % M2) + M2) % M2) * B2 + s.charCodeAt(i)) % M2;
  seen.add(h1 * M2 + h2);
}
console.log(String(seen.size));
