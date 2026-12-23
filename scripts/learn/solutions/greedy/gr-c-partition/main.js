const s = require('fs').readFileSync(0, 'utf8').trim();
const last = new Array(26).fill(0);
for (let i = 0; i < s.length; i++) last[s.charCodeAt(i) - 97] = i;
const out = [];
let start = 0, end = 0;
for (let i = 0; i < s.length; i++) {
  end = Math.max(end, last[s.charCodeAt(i) - 97]);   // this piece must reach here
  if (i === end) { out.push(end - start + 1); start = i + 1; }
}
console.log(out.length + '\n' + out.join(' '));
