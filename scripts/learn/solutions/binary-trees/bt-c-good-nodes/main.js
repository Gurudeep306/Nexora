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

const countGood = (x, best) => {
    if (x === 0) return 0;
    const good = val[x] >= best ? 1 : 0;
    const b2 = Math.max(best, val[x]);
    return good + countGood(L[x], b2) + countGood(R[x], b2);
};
console.log(countGood(1, -Infinity));
