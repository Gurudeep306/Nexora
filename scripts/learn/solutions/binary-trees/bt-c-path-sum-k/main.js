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

const K = Number(data[pos++]);  // sums stay below 2^53
const seen = new Map([[0, 1]]);
let cnt = 0;
const walk = (x, run) => {
    run += val[x];
    cnt += seen.get(run - K) || 0;
    seen.set(run, (seen.get(run) || 0) + 1);
    if (L[x]) walk(L[x], run);
    if (R[x]) walk(R[x], run);
    seen.set(run, seen.get(run) - 1);
};
walk(1, 0);
console.log(cnt);
