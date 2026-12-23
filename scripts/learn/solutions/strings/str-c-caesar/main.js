const lines = require('fs').readFileSync(0, 'utf8').split('\n');
const k = Number(BigInt(lines[0].trim()) % 26n);
const s = lines[1].replace(/\r$/, '');
const A = 65, a = 97;
const out = [];
for (const c of s) {
  const x = c.charCodeAt(0);
  if (c >= 'a' && c <= 'z') out.push(String.fromCharCode(a + ((x - a + k) % 26)));
  else if (c >= 'A' && c <= 'Z') out.push(String.fromCharCode(A + ((x - A + k) % 26)));
  else out.push(c);
}
console.log(out.join(''));
