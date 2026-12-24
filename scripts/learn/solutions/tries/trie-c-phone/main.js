const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;
const next = () => data[pos++];
const num = () => Number(data[pos++]);

const n = num();
const nxt = [new Int32Array(10)];
const isEnd = [false];
let ok = true;
for (let i = 0; i < n && ok; i++) {
    const s = next();
    let cur = 0, made = false;
    for (let k = 0; k < s.length; k++) {
        const c = s.charCodeAt(k) - 48;
        made = false;
        if (!nxt[cur][c]) { nxt[cur][c] = nxt.length; nxt.push(new Int32Array(10)); isEnd.push(false); made = true; }
        cur = nxt[cur][c];
        if (isEnd[cur]) ok = false;             // an earlier number is a prefix of this one
    }
    if (!made) ok = false;                      // a prefix of (or equal to) an earlier number
    isEnd[cur] = true;
}
console.log(ok ? 'YES' : 'NO');
