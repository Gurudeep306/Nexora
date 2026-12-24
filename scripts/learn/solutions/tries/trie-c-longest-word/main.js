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
    for (let k = 0; k < w.length; k++) {
        const c = w.charCodeAt(k) - 97;
        if (!nxt[cur][c]) { nxt[cur][c] = nxt.length; nxt.push(new Int32Array(26)); isEnd.push(false); }
        cur = nxt[cur][c];
    }
    isEnd[cur] = true;
}
let best = '';
const dfs = (node, s) => {
    if (s.length > best.length) best = s;       // strictly deeper only: ties keep the smaller word
    for (let c = 0; c < 26; c++) {
        const ch = nxt[node][c];
        if (ch && isEnd[ch]) dfs(ch, s + String.fromCharCode(97 + c));   // every step is a word
    }
};
dfs(0, '');
console.log(best);
