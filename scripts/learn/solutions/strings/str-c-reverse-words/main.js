const words = require('fs').readFileSync(0, 'utf8').split('\n')[0].trim().split(/\s+/);
console.log(words.reverse().join(' '));
