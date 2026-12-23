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

let full = true;
for (let i = 1; i <= n; i++) if ((L[i] === 0) !== (R[i] === 0)) full = false;

let complete = true, gap = false;
const q = [1];
for (let head = 0; head < q.length; head++) {
    const x = q[head];
    for (const c of [L[x], R[x]]) {
        if (c === 0) gap = true;
        else {
            if (gap) complete = false;   // a node after an empty slot
            q.push(c);
        }
    }
}

const height = (x) => (x === 0 ? 0 : 1 + Math.max(height(L[x]), height(R[x])));
const h = height(1);
const perfect = h < 50 && n === 2 ** h - 1;
const yn = (b) => (b ? 'YES' : 'NO');
console.log([yn(full), yn(complete), yn(perfect)].join('\n'));
