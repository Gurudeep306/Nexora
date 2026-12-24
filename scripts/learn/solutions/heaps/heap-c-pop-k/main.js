const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;
const next = () => data[pos++];
const num = () => Number(data[pos++]);

const n = num(), k = num();
const a = [];
for (let i = 0; i < n; i++) a.push(num());
const out = [];
for (let t = 0; t < k; t++) {
    out.push(a[0]);
    const last = a.pop();                         // the last leaf fills the hole
    if (!a.length) break;
    a[0] = last;
    for (let i = 0, m = a.length; ;) {            // sift down
        let c = 2 * i + 1;
        if (c >= m) break;
        if (c + 1 < m && a[c + 1] < a[c]) c++;
        if (!(a[c] < a[i])) break;
        [a[i], a[c]] = [a[c], a[i]];
        i = c;
    }
}
console.log(out.join(' ') + '\n' + (a.length ? a.join(' ') : 'EMPTY'));
