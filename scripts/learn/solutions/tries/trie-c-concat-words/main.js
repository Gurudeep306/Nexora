const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;
const next = () => data[pos++];
const num = () => Number(data[pos++]);

const n = num();
const words = [];
const nxt = [new Int32Array(26)];
const isEnd = [false];
for (let i = 0; i < n; i++) {
    const w = next();
    words.push(w);
    let cur = 0;
    for (let k = 0; k < w.length; k++) {
        const c = w.charCodeAt(k) - 97;
        if (!nxt[cur][c]) { nxt[cur][c] = nxt.length; nxt.push(new Int32Array(26)); isEnd.push(false); }
        cur = nxt[cur][c];
    }
    isEnd[cur] = true;
}
const out = [];
for (const s of words) {
    const m = s.length;
    const ok = new Uint8Array(m + 1);
    ok[0] = 1;
    for (let i = 0; i < m; i++) {
        if (!ok[i]) continue;
        let cur = 0;
        for (let j = i; j < m; j++) {
            cur = nxt[cur][s.charCodeAt(j) - 97];
            if (!cur) break;
            if (isEnd[cur] && !(i === 0 && j + 1 === m)) ok[j + 1] = 1;   // never the whole word
        }
    }
    if (ok[m]) out.push(s);
}
out.sort();
console.log(out.length ? out.join('\n') : '-');
