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

const height = (x) => (x === 0 ? 0 : 1 + Math.max(height(L[x]), height(R[x])));

let leaves = 0;
for (let i = 1; i <= n; i++) if (L[i] === 0 && R[i] === 0) leaves++;
console.log(`${leaves} ${n - leaves} ${height(1)}`);
