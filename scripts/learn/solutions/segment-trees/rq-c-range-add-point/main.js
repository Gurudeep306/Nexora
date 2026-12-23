const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;
const next = () => data[pos++];
const num = () => Number(data[pos++]);

const n = num(), q = num();
const fw = new Array(n + 2).fill(0);              // Fenwick tree over the differences; values stay below 2^53
const add = (i, d) => { for (; i <= n + 1; i += i & -i) fw[i] += d; };
const prefix = (i) => { let s = 0; for (; i > 0; i -= i & -i) s += fw[i]; return s; };
let prev = 0;
for (let i = 1; i <= n; i++) { const x = num(); add(i, x - prev); prev = x; }
const out = [];
for (let k = 0; k < q; k++) {
    if (num() === 1) {
        const l = num(), r = num(), x = num();
        add(l, x);                                // the jump up at l
        add(r + 1, -x);                           // and back down after r
    } else out.push(prefix(num()));
}
console.log(out.join('\n'));
