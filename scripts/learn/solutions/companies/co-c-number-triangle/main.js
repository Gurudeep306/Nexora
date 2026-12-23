const n = Number(require('fs').readFileSync(0, 'utf8').trim());
const out = [];
for (let i = 1; i <= n; i++) out.push(Array.from({ length: i }, (_, k) => k + 1).join(' '));
console.log(out.join('\n'));
