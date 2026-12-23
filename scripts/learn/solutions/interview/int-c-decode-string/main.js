const s = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/)[0];
const stack = []; // (text paused at this level, repeat count)
let cur = '', num = 0;
for (const ch of s) {
  if (ch >= '0' && ch <= '9') num = num * 10 + (ch.charCodeAt(0) - 48);
  else if (ch === '[') { stack.push([cur, num]); cur = ''; num = 0; } // pause
  else if (ch === ']') { const [prev, k] = stack.pop(); cur = prev + cur.repeat(k); } // resume with k copies
  else cur += ch;
}
console.log(cur);
