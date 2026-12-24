const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;
const next = () => data[pos++];
const num = () => Number(data[pos++]);

const s = next(), q = num();
const n = s.length;
let size = 1;
while (size < n) size *= 2;
const P = new Int32Array(2 * size), O = new Int32Array(2 * size), C = new Int32Array(2 * size);   // pairs, open, close
for (let i = 0; i < n; i++) { if (s[i] === '(') O[size + i] = 1; else C[size + i] = 1; }
for (let v = size - 1; v > 0; v--) {
    const m = Math.min(O[2 * v], C[2 * v + 1]);  // left's open brackets close the right's
    P[v] = P[2 * v] + P[2 * v + 1] + m;
    O[v] = O[2 * v] + O[2 * v + 1] - m;
    C[v] = C[2 * v] + C[2 * v + 1] - m;
}
const out = [];
for (let k = 0; k < q; k++) {
    const l = num(), r = num();
    let lp = 0, lO = 0, lC = 0, rp = 0, rO = 0, rC = 0;   // results from the two sides, kept in order
    for (let lo = size + l - 1, hi = size + r; lo < hi; lo >>= 1, hi >>= 1) {
        if (lo & 1) {                             // left = merge(left, node lo)
            const m = Math.min(lO, C[lo]);
            lp += P[lo] + m; lO = lO + O[lo] - m; lC = lC + C[lo] - m;
            lo++;
        }
        if (hi & 1) {                             // right = merge(node hi, right)
            hi--;
            const m = Math.min(O[hi], rC);
            rp += P[hi] + m; rO = O[hi] + rO - m; rC = C[hi] + rC - m;
        }
    }
    out.push(2 * (lp + rp + Math.min(lO, rC)));
}
console.log(out.join('\n'));
