const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;
const next = () => data[pos++];
const num = () => Number(data[pos++]);

const B = 30;
const n = num(), q = num();
const a = [];
for (let i = 0; i < n; i++) a.push(num());
a.sort((u, v) => u - v);
const qs = [];
for (let i = 0; i < q; i++) { const x = num(), m = num(); qs.push([m, x, i]); }
qs.sort((u, v) => u[0] - v[0]);
const nxt = new Int32Array(2 * (30 * n + 2));
let size = 1, k = 0;
const ans = new Array(q).fill(-1);
for (const [m, x, i] of qs) {
    for (; k < n && a[k] <= m; k++) {           // these entries are now allowed
        let cur = 0;
        for (let b = B - 1; b >= 0; b--) {
            const bit = (a[k] >> b) & 1;
            if (!nxt[2 * cur + bit]) nxt[2 * cur + bit] = size++;
            cur = nxt[2 * cur + bit];
        }
    }
    if (!k) continue;                           // nothing is at most m
    let cur = 0, r = 0;
    for (let b = B - 1; b >= 0; b--) {
        const want = 1 - ((x >> b) & 1);
        if (nxt[2 * cur + want]) { cur = nxt[2 * cur + want]; r |= 1 << b; }
        else cur = nxt[2 * cur + 1 - want];
    }
    ans[i] = r;
}
console.log(ans.join('\n'));
