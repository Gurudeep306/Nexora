const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;
const next = () => data[pos++];
const num = () => Number(data[pos++]);

const MOD = 1000000007;
const s = next(), m = num();
const nxt = [new Int32Array(26)];
const isEnd = [false];
for (let k = 0; k < m; k++) {
    const word = next();
    let cur = 0;
    for (let t = 0; t < word.length; t++) {
        const c = word.charCodeAt(t) - 97;
        if (!nxt[cur][c]) { nxt[cur][c] = nxt.length; nxt.push(new Int32Array(26)); isEnd.push(false); }
        cur = nxt[cur][c];
    }
    isEnd[cur] = true;
}
const n = s.length;
const w = new Array(n + 1).fill(0);             // ways to split the first i letters
w[0] = 1;
for (let i = 0; i < n; i++) {
    if (!w[i]) continue;
    let cur = 0;
    for (let j = i; j < n; j++) {               // one walk finds every word starting at i
        cur = nxt[cur][s.charCodeAt(j) - 97];
        if (!cur) break;
        if (isEnd[cur]) w[j + 1] = (w[j + 1] + w[i]) % MOD;
    }
}
console.log(String(w[n]));
