const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;
const n = Number(data[pos++]);
// node i: value val[i], children L[i] and R[i] (0 = none); node 1 is the root
const val = new Array(n + 1).fill(0);
const L = new Int32Array(n + 1);
const R = new Int32Array(n + 1);
for (let i = 1; i <= n; i++) {
    val[i] = Number(data[pos++]);
    L[i] = Number(data[pos++]);
    R[i] = Number(data[pos++]);
}

const k = Number(data[pos++]);
const path = [], found = [];
const walk = (x, rest) => {
    path.push(val[x]);
    rest -= val[x];
    if (L[x] === 0 && R[x] === 0 && rest === 0) found.push(path.join(' '));
    if (L[x]) walk(L[x], rest);
    if (R[x]) walk(R[x], rest);
    path.pop();
};
walk(1, k);
console.log([String(found.length), ...found].join('\n'));
