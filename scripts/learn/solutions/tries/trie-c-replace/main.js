const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;
const next = () => data[pos++];
const num = () => Number(data[pos++]);

const n = num(), m = num();
const nxt = [new Int32Array(26)];
const isEnd = [false];
for (let i = 0; i < n; i++) {
    const w = next();
    let cur = 0;
    for (let k = 0; k < w.length; k++) {
        const c = w.charCodeAt(k) - 97;
        if (!nxt[cur][c]) { nxt[cur][c] = nxt.length; nxt.push(new Int32Array(26)); isEnd.push(false); }
        cur = nxt[cur][c];
    }
    isEnd[cur] = true;
}
const out = [];
for (let j = 0; j < m; j++) {
    const w = next();
    let keep = w.length, cur = 0;
    for (let i = 0; i < w.length; i++) {
        cur = nxt[cur][w.charCodeAt(i) - 97];
        if (!cur) break;                        // no root continues: keep the word
        if (isEnd[cur]) { keep = i + 1; break; } // the shortest root
    }
    out.push(w.slice(0, keep));
}
console.log(out.join(' '));
