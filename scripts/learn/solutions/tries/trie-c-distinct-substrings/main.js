const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;
const next = () => data[pos++];
const num = () => Number(data[pos++]);

const s = next();
const n = s.length;
const nxt = new Int32Array(26 * (n * (n + 1) / 2 + 2));
let size = 1;
for (let i = 0; i < n; i++) {                   // insert the suffix s[i ...]
    let cur = 0;
    for (let j = i; j < n; j++) {
        const k = cur * 26 + s.charCodeAt(j) - 97;
        if (!nxt[k]) nxt[k] = size++;           // a new substring s[i .. j]
        cur = nxt[k];
    }
}
console.log(String(size - 1));
