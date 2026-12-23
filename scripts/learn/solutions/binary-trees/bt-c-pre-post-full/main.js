const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const n = Number(data[0]);
const pre = data.slice(1, 1 + n);
const post = data.slice(1 + n, 1 + 2 * n);
const where = new Map();
post.forEach((v, i) => where.set(v, i));
const out = [];

const build = (a, b, c) => {
    if (a > b) return;
    if (a === b) { out.push(pre[a]); return; }
    const k = where.get(pre[a + 1]) - c + 1;
    build(a + 1, a + k, c);
    out.push(pre[a]);
    build(a + k + 1, b, c + k);
};
build(0, n - 1, 0);
console.log(out.join(' '));
