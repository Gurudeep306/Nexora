const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;
const next = () => data[pos++];
const num = () => Number(data[pos++]);

const n = num(), q = num(), s = next();
let size = 1;
while (size < n) size *= 2;
const t = new Int32Array(2 * size);               // number of switches on in each node's range
for (let i = 0; i < n; i++) t[size + i] = s.charCodeAt(i) - 48;
for (let v = size - 1; v > 0; v--) t[v] = t[2 * v] + t[2 * v + 1];
const out = [];
for (let j = 0; j < q; j++) {
    const k = num();
    let x = num();
    if (k === 1) {
        let v = size + x - 1;
        t[v] ^= 1;
        for (v >>= 1; v > 0; v >>= 1) t[v] = t[2 * v] + t[2 * v + 1];
    } else if (t[1] < x) out.push(-1);
    else {
        let v = 1;
        while (v < size) {
            if (t[2 * v] >= x) v = 2 * v;                          // the k-th one is on the left
            else { x -= t[2 * v]; v = 2 * v + 1; }                 // skip the left's ones
        }
        out.push(v - size + 1);
    }
}
console.log(out.join('\n'));
