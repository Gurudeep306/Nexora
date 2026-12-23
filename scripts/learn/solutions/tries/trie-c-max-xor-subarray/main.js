const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;
const next = () => data[pos++];
const num = () => Number(data[pos++]);

const B = 30;                                 // bits per number, highest first
const nxt0 = new Int32Array(2 * 6000062), size = [1];   // children of node v at 2v, 2v + 1
const insert = (x) => {
    let cur = 0;
    for (let b = B - 1; b >= 0; b--) {
        const bit = Math.floor(x / 2 ** b) % 2;
        if (!nxt0[2 * cur + bit]) nxt0[2 * cur + bit] = size[0]++;
        cur = nxt0[2 * cur + bit];
    }
};
const best = (x) => {                           // largest x ^ y over the inserted y
    let cur = 0, r = 0;
    for (let b = B - 1; b >= 0; b--) {
        const want = 1 - (Math.floor(x / 2 ** b) % 2);   // the opposite bit makes this XOR bit 1
        if (nxt0[2 * cur + want]) { cur = nxt0[2 * cur + want]; r += 2 ** b; }
        else cur = nxt0[2 * cur + 1 - want];
    }
    return r;
};
const n = num();
let p = 0, ans = 0;
insert(0);                                      // the empty prefix P[0]
for (let i = 0; i < n; i++) {
    p ^= num();                                 // P[i + 1]; values stay below 2^30
    ans = Math.max(ans, best(p));               // best subarray ending here
    insert(p);
}
console.log(String(ans));
