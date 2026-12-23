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
const w = next();
const out = [];
let got;
const dfs = (node, s) => {
    if (got.length === 3) return;
    if (isEnd[node]) got.push(s);
    for (let c = 0; c < 26 && got.length < 3; c++) if (nxt[node][c]) dfs(nxt[node][c], s + String.fromCharCode(97 + c));
};
let cur = 0;                                    // -1 once the typed text has no node
for (let i = 0; i < w.length; i++) {
    if (cur >= 0) cur = nxt[cur][w.charCodeAt(i) - 97] || -1;
    if (cur < 0) { out.push('-'); continue; }
    got = [];
    dfs(cur, w.slice(0, i + 1));
    out.push(got.join(' '));
}
console.log(out.join('\n'));
