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

const MOD = 1000000007;
let total = 0;
const walk = (x, num) => {
    num = (num * 10 + val[x]) % MOD;  // stays below 2^53
    if (L[x] === 0 && R[x] === 0) { total = (total + num) % MOD; return; }
    if (L[x]) walk(L[x], num);
    if (R[x]) walk(R[x], num);
};
walk(1, 0);
console.log(total);
