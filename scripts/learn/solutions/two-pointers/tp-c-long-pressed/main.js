const [name, typed] = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let i = 0, ok = true;
for (let j = 0; j < typed.length; j++) {
  const c = typed[j];
  if (i < name.length && name[i] === c) i++;
  else if (j > 0 && c === typed[j - 1]) continue;
  else { ok = false; break; }
}
console.log(ok && i === name.length ? 'YES' : 'NO');
