const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;
const next = () => data[pos++];
const num = () => Number(data[pos++]);

const n = num();
const a = [];
for (let i = 0; i < n; i++) a.push(num());
let answer = 'YES';
for (let i = 1; i < n; i++) {
    if (a[i] < a[(i - 1) >> 1]) {              // smaller than its parent
        answer = 'NO ' + i;
        break;
    }
}
console.log(answer);
