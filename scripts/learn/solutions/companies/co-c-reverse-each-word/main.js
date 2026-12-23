const line = require('fs').readFileSync(0, 'utf8').split('\n')[0].trim();
console.log(line.split(' ').map((w) => [...w].reverse().join('')).join(' ')); // each word on its own
