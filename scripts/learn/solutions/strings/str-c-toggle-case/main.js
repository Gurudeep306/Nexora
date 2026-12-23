const s = require('fs').readFileSync(0, 'utf8').split('\n')[0].replace(/\r$/, '');
const out = [];
for (const c of s) {
  if (c >= 'a' && c <= 'z') out.push(String.fromCharCode(c.charCodeAt(0) - 32));
  else if (c >= 'A' && c <= 'Z') out.push(String.fromCharCode(c.charCodeAt(0) + 32));
  else out.push(c);
}
console.log(out.join(''));
