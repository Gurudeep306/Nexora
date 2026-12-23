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

// slots can pass 2^53, so they are BigInt
let cur = [[1, 0n]];
let best = 0n;
while (cur.length > 0) {
    const first = cur[0][1];
    const w = cur[cur.length - 1][1] - first + 1n;
    if (w > best) best = w;
    const nxt = [];
    for (const [x, slot] of cur) {
        const s = slot - first;
        if (L[x]) nxt.push([L[x], 2n * s]);
        if (R[x]) nxt.push([R[x], 2n * s + 1n]);
    }
    cur = nxt;
}
console.log(best.toString());
