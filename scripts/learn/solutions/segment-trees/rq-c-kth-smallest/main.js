const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;
const next = () => data[pos++];
const num = () => Number(data[pos++]);

const q = num();
const M = 1 << 20;                                // covers values up to 10^6
const fw = new Int32Array(M + 1);
const add = (i, d) => { for (; i <= M; i += i & -i) fw[i] += d; };
let total = 0;
const out = [];
for (let j = 0; j < q; j++) {
    const op = next(), x = num();
    if (op === '+') { add(x, 1); total++; }
    else if (op === '-') { add(x, -1); total--; }
    else if (total < x) out.push(-1);
    else {
        let pos = 0, k = x;
        for (let step = M; step > 0; step >>= 1)                  // Fenwick walk: largest pos with count(pos) < k
            if (pos + step <= M && fw[pos + step] < k) { pos += step; k -= fw[pos]; }
        out.push(pos + 1);
    }
}
console.log(out.join('\n'));
