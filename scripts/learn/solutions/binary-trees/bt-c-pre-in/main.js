const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const n = Number(data[0]);
const pre = data.slice(1, 1 + n);
const ino = data.slice(1 + n, 1 + 2 * n);
const where = new Map();
ino.forEach((v, i) => where.set(v, i));
const out = [];
let p = 0;

const build = (lo, hi) => {
    if (lo > hi) return;
    const root = pre[p++];
    const m = where.get(root);
    build(lo, m - 1);
    build(m + 1, hi);
    out.push(root);
};
build(0, n - 1);
console.log(out.join(' '));
