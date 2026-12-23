const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const n = Number(data[0]);
const ino = data.slice(1, 1 + n);
const post = data.slice(1 + n, 1 + 2 * n);
const where = new Map();
ino.forEach((v, i) => where.set(v, i));
const lc = new Int32Array(n).fill(-1), rc = new Int32Array(n).fill(-1);
let p = n - 1;

const build = (lo, hi) => {
    if (lo > hi) return -1;
    const m = where.get(post[p--]);
    rc[m] = build(m + 1, hi);
    lc[m] = build(lo, m - 1);
    return m;
};

const out = [];
const preorder = (x) => {
    if (x < 0) return;
    out.push(ino[x]);
    preorder(lc[x]);
    preorder(rc[x]);
};
preorder(build(0, n - 1));
console.log(out.join(' '));
