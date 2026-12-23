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
let best = 0, at = 0;
while (cur.length > 0) {
    level++;
    let sum = 0;
    for (const x of cur) sum += val[x];
    if (at === 0 || sum > best) { best = sum; at = level; }
    const nxt = [];
    for (const x of cur) {
        if (L[x]) nxt.push(L[x]);
        if (R[x]) nxt.push(R[x]);
    }
    cur = nxt;
}
console.log(`${at} ${best}`);
