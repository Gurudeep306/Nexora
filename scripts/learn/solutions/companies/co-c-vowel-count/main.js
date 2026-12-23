const line = require('fs').readFileSync(0, 'utf8').split('\n')[0].replace(/\r$/, '');
let v = 0, c = 0;
for (const ch of line) {
  if (!/[a-zA-Z]/.test(ch)) continue; // digits, spaces, punctuation: neither
  if ('aeiou'.includes(ch.toLowerCase())) v++; else c++;
}
console.log(`${v} ${c}`);
