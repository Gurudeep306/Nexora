const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;
const next = () => data[pos++];
const num = () => Number(data[pos++]);

const n = num();
const nxt = [new Int32Array(26)];
const sub = [0], isEnd = [false];
for (let i = 0; i < n; i++) {
    const w = next();
    let cur = 0;
    for (let k = 0; k < w.length; k++) {
        const c = w.charCodeAt(k) - 97;
        if (!nxt[cur][c]) { nxt[cur][c] = nxt.length; nxt.push(new Int32Array(26)); sub.push(0); isEnd.push(false); }
        cur = nxt[cur][c];
        sub[cur]++;                             // one more word ends in this subtree
    }
    isEnd[cur] = true;
}
const q = num();
const out = [];
for (let i = 0; i < q; i++) {
    let w = next(), k = num(), cur = 0;
    for (let j = 0; j < w.length; j++) if (!(cur = nxt[cur][w.charCodeAt(j) - 97])) break;
    if (!cur || sub[cur] < k) { out.push('-1'); continue; }
    for (;;) {
        if (isEnd[cur]) {
            if (k === 1) break;                 // this node's own word is the k-th
            k--;
        }
        for (let c = 0; c < 26; c++) {
            const ch = nxt[cur][c];
            if (!ch) continue;
            if (sub[ch] >= k) { w += String.fromCharCode(97 + c); cur = ch; break; }
            k -= sub[ch];                       // skip this whole branch
        }
    }
    out.push(w);
}
console.log(out.join('\n'));
