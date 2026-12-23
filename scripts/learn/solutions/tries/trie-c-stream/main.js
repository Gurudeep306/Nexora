const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;
const next = () => data[pos++];
const num = () => Number(data[pos++]);

const n = num();
const nxt = [new Int32Array(26)];
const isEnd = [false];
for (let i = 0; i < n; i++) {
    const w = next();
    let cur = 0;
    for (let k = w.length - 1; k >= 0; k--) {   // insert reversed
        const c = w.charCodeAt(k) - 97;
        if (!nxt[cur][c]) { nxt[cur][c] = nxt.length; nxt.push(new Int32Array(26)); isEnd.push(false); }
        cur = nxt[cur][c];
    }
    isEnd[cur] = true;
}
const s = next();
const out = [];
for (let i = 0; i < s.length; i++) {
    let hit = '0', cur = 0;
    for (let j = i; j >= 0; j--) {              // walk back from the newest letter
        cur = nxt[cur][s.charCodeAt(j) - 97];
        if (!cur) break;
        if (isEnd[cur]) { hit = '1'; break; }
    }
    out.push(hit);
}
console.log(out.join(''));
