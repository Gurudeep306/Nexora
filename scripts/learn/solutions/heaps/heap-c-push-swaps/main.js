const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;
const next = () => data[pos++];
const num = () => Number(data[pos++]);

const n = num();
const a = [], sw = [];
for (let t = 0; t < n; t++) {
    a.push(num());
    let i = t, s = 0;
    while (i > 0 && a[(i - 1) >> 1] > a[i]) {          // sift up
        const p = (i - 1) >> 1;
        [a[i], a[p]] = [a[p], a[i]];
        i = p;
        s++;
    }
    sw.push(s);
}
console.log(sw.join(' ') + '\n' + a.join(' '));
