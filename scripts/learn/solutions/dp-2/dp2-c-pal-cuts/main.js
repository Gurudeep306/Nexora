const s = require('fs').readFileSync(0, 'utf8').trim();
const n = s.length;
const P = Array.from({ length: n }, () => new Uint8Array(n));
const cuts = new Int32Array(n);
for (let j = 0; j < n; j++) {
  cuts[j] = j;                                         // every letter alone
  for (let i = 0; i <= j; i++)
    if (s[i] === s[j] && (j - i < 2 || P[i + 1][j - 1])) {
      P[i][j] = 1;                                     // last piece s[i..j] works
      cuts[j] = Math.min(cuts[j], i === 0 ? 0 : cuts[i - 1] + 1);
    }
}
console.log(cuts[n - 1]);
