const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;
const next = () => data[pos++];
const num = () => Number(data[pos++]);

const n = num(), q = num();
let size = 1;
while (size < n) size *= 2;
const t = new Array(2 * size).fill(0);            // leaves at size .. size + n - 1; sums below 2^53
for (let i = 0; i < n; i++) t[size + i] = num();
for (let v = size - 1; v > 0; v--) t[v] = t[2 * v] + t[2 * v + 1];
const out = [];
for (let k = 0; k < q; k++) {
    if (num() === 1) {
        let v = size + num() - 1;
        t[v] = num();
        for (v >>= 1; v > 0; v >>= 1) t[v] = t[2 * v] + t[2 * v + 1];
    } else {
        let need = num();                         // above 2^53 it is beyond any total anyway
        if (t[1] < need) { out.push(-1); continue; }
        let v = 1;
        while (v < size) {
            if (t[2 * v] >= need) v = 2 * v;                       // the answer is on the left
            else { need -= t[2 * v]; v = 2 * v + 1; }              // take the left half, go right
        }
        out.push(v - size + 1);
    }
}
console.log(out.join('\n'));
