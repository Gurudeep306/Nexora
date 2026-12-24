const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;
const next = () => data[pos++];
const num = () => Number(data[pos++]);

const n = num(), q = num();
const mx = [[]], mn = [[]];
for (let i = 0; i < n; i++) { const v = num(); mx[0].push(v); mn[0].push(v); }
for (let k = 1; (1 << k) <= n; k++) {
    const h = 1 << (k - 1), px = mx[k - 1], pn = mn[k - 1], rx = [], rn = [];
    for (let i = 0; i + (1 << k) <= n; i++) {
        rx.push(Math.max(px[i], px[i + h]));
        rn.push(Math.min(pn[i], pn[i + h]));
    }
    mx.push(rx);
    mn.push(rn);
}
const out = [];
for (let t = 0; t < q; t++) {
    const l = num() - 1, r = num() - 1;
    const k = 31 - Math.clz32(r - l + 1), s = r - (1 << k) + 1;
    out.push(Math.max(mx[k][l], mx[k][s]) - Math.min(mn[k][l], mn[k][s]));
}
console.log(out.join('\n'));
