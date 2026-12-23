const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;
const next = () => data[pos++];
const num = () => Number(data[pos++]);

const n = num();
const nxt = [new Int32Array(26)];
const kids = [0], isEnd = [false];
for (let i = 0; i < n; i++) {
    const w = next();
    let cur = 0;
    for (let k = 0; k < w.length; k++) {
        const c = w.charCodeAt(k) - 97;
        if (!nxt[cur][c]) { nxt[cur][c] = nxt.length; nxt.push(new Int32Array(26)); kids.push(0); isEnd.push(false); kids[cur]++; }
        cur = nxt[cur][c];
    }
    isEnd[cur] = true;
}
let ans = '', cur = 0;
while (kids[cur] === 1 && !isEnd[cur]) {        // nothing branches and no word stops here
    let c = 0;
    while (!nxt[cur][c]) c++;
    ans += String.fromCharCode(97 + c);
    cur = nxt[cur][c];
}
console.log(ans || '-');
