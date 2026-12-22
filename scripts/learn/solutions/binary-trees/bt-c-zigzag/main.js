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
    const row = cur.map((x) => val[x]);
    if (level % 2 === 0) row.reverse();
    out.push(row.join(' '));
    const nxt = [];
    for (const x of cur) {
        if (L[x]) nxt.push(L[x]);
        if (R[x]) nxt.push(R[x]);
    }
    cur = nxt;
}
console.log(out.join('\n'));
