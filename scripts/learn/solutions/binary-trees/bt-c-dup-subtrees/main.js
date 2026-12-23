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

const ids = new Map();
const sid = new Int32Array(n + 1), cnt = new Int32Array(n + 2);
const go = (x) => {
    if (x === 0) return;
    go(L[x]);
    go(R[x]);
    const key = `${sid[L[x]]},${val[x]},${sid[R[x]]}`;
    if (!ids.has(key)) ids.set(key, ids.size + 1);
    sid[x] = ids.get(key);
    cnt[sid[x]]++;
};
go(1);
let answer = 0;
for (const c of cnt) if (c >= 2) answer++;
console.log(answer);
