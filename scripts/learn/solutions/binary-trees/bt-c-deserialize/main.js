const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const m = Number(data[0]);
const tok = data.slice(1, 1 + m);
const val = [0], L = [0], R = [0];
let p = 0;

const readNode = () => {
    const t = tok[p++];
    if (t === '#') return 0;
    const x = val.length;
    val.push(Number(t));
    L.push(0);
    R.push(0);
    L[x] = readNode();
    R[x] = readNode();
    return x;
};
readNode();

const lines = [];
let cur = [1];
while (cur.length > 0) {
    lines.push(cur.map((x) => val[x]).join(' '));
    const nxt = [];
    for (const x of cur) {
        if (L[x]) nxt.push(L[x]);
        if (R[x]) nxt.push(R[x]);
    }
    cur = nxt;
}
console.log(lines.join('\n'));
