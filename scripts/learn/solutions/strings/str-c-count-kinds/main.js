const s = require('fs').readFileSync(0, 'utf8').split('\n')[0].replace(/\r$/, '');
let letters = 0, digits = 0, spaces = 0, others = 0;
for (const c of s) {
  if ((c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z')) letters++;
  else if (c >= '0' && c <= '9') digits++;
  else if (c === ' ') spaces++;
  else others++;
}
console.log(`${letters} ${digits} ${spaces} ${others}`);
