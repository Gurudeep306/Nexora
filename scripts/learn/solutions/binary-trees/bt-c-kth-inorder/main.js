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
let seen = 0;
let cur = 1;
let answer = null;
while (cur && answer === null) {
    if (L[cur] === 0) {
        if (++seen === k) answer = val[cur];
        cur = R[cur];
        continue;
    }
    let pre = L[cur];
    while (R[pre] && R[pre] !== cur) pre = R[pre];
    if (R[pre] === 0) {
        R[pre] = cur; // thread back to cur
        cur = L[cur];
    } else {
        R[pre] = 0; // left side done: remove the thread
        if (++seen === k) answer = val[cur];
        cur = R[cur];
    }
}
console.log(answer);
