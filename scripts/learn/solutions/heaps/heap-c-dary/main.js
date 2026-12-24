const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;
const next = () => data[pos++];
const num = () => Number(data[pos++]);

const n = num(), d = num();
const a = [];
for (let t = 0; t < n; t++) {
    a.push(num());
    let i = t;
    while (i > 0 && a[Math.floor((i - 1) / d)] > a[i]) {   // parent in a d-ary heap
        const p = Math.floor((i - 1) / d);
        [a[i], a[p]] = [a[p], a[i]];
        i = p;
    }
}
console.log(a.join(' '));
