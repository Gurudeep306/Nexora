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

let cur = [1];
let level = 0;
const out = [];

while (cur.length > 0) {
    level++;
    if (cur.some((x) => L[x] === 0 && R[x] === 0)) {
        console.log(level);
        process.exit(0);
    }
    const nxt = [];
    for (const x of cur) {
        if (L[x]) nxt.push(L[x]);
        if (R[x]) nxt.push(R[x]);
    }
    cur = nxt;
}
