const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;
const next = () => data[pos++];
const num = () => Number(data[pos++]);

const R = num(), C = num();
const g = [];
for (let r = 0; r < R; r++) g.push(next().split(''));
const n = num();
const words = [];
const nxt = [new Int32Array(26)];
const wordAt = [-1], kids = [0];
for (let i = 0; i < n; i++) {
    const w = next();
    words.push(w);
    let cur = 0;
    for (let k = 0; k < w.length; k++) {
        const c = w.charCodeAt(k) - 97;
        if (!nxt[cur][c]) { nxt[cur][c] = nxt.length; nxt.push(new Int32Array(26)); wordAt.push(-1); kids.push(0); kids[cur]++; }
        cur = nxt[cur][c];
    }
    wordAt[cur] = i;
}
const found = [];
const dfs = (r, c, node) => {
    if (r < 0 || c < 0 || r >= R || c >= C || g[r][c] === '#') return;
    const letter = g[r][c], ch = letter.charCodeAt(0) - 97;
    const child = nxt[node][ch];
    if (!child) return;                         // no word continues this path
    if (wordAt[child] >= 0) { found.push(words[wordAt[child]]); wordAt[child] = -1; }
    g[r][c] = '#';
    dfs(r + 1, c, child); dfs(r - 1, c, child); dfs(r, c + 1, child); dfs(r, c - 1, child);
    g[r][c] = letter;
    if (!kids[child] && wordAt[child] < 0) { nxt[node][ch] = 0; kids[node]--; }   // prune a dead branch
};
for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) dfs(r, c, 0);
found.sort();
console.log(found.length ? found.join('\n') : '-');
