const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;
const next = () => data[pos++];
const num = () => Number(data[pos++]);

const B = 30;
const n = num(), K = num();
const nxt = new Int32Array(2 * (30 * n + 2)), cnt = new Int32Array(30 * n + 2);
let size = 1, total = 0;
for (let i = 0; i < n; i++) {
    const x = num();
    let cur = 0;                                // count earlier y with x ^ y < K
    for (let b = B - 1; b >= 0; b--) {
        const xb = (x >> b) & 1, kb = (K >> b) & 1;
        if (kb) {
            if (nxt[2 * cur + xb]) total += cnt[nxt[2 * cur + xb]];   // XOR bit 0 < 1: all smaller
            cur = nxt[2 * cur + 1 - xb];
        } else {
            cur = nxt[2 * cur + xb];
        }
        if (!cur) break;
    }
    cur = 0;                                    // then insert x
    for (let b = B - 1; b >= 0; b--) {
        const bit = (x >> b) & 1;
        if (!nxt[2 * cur + bit]) nxt[2 * cur + bit] = size++;
        cur = nxt[2 * cur + bit];
        cnt[cur]++;
    }
}
console.log(String(total));
