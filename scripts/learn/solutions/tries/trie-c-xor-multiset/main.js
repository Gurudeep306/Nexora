const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;
const next = () => data[pos++];
const num = () => Number(data[pos++]);

const B = 30, NODES = 30 * 200002 + 2;
const nxt = new Int32Array(2 * NODES), cnt = new Int32Array(NODES);
let size = 1;
const change = (x, d) => {                      // add d copies of x
    let cur = 0;
    for (let b = B - 1; b >= 0; b--) {
        const bit = (x >> b) & 1;
        if (!nxt[2 * cur + bit]) nxt[2 * cur + bit] = size++;
        cur = nxt[2 * cur + bit];
        cnt[cur] += d;
    }
};
const best = (x) => {
    let cur = 0, r = 0;
    for (let b = B - 1; b >= 0; b--) {
        const want = 1 - ((x >> b) & 1);
        const c = nxt[2 * cur + want];
        if (c && cnt[c] > 0) { cur = c; r |= 1 << b; }   // a branch counts only if it holds numbers
        else cur = nxt[2 * cur + 1 - want];
    }
    return r;
};
change(0, 1);
const q = num();
const out = [];
for (let i = 0; i < q; i++) {
    const op = next(), x = num();
    if (op === '+') change(x, 1);
    else if (op === '-') change(x, -1);
    else out.push(best(x));
}
console.log(out.join('\n'));
