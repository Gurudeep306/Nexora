const n = Number(require('fs').readFileSync(0, 'utf8').trim());
const out = [];
for (let i = 1; i <= n; i++) out.push(' '.repeat(n - i) + '*'.repeat(2 * i - 1)); // n - i spaces, 2i - 1 stars
console.log(out.join('\n'));
