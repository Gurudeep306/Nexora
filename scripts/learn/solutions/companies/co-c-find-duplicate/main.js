const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
const a = data.slice(1, n + 2);
let slow = a[0], fast = a[a[0]];
while (slow !== fast) { slow = a[slow]; fast = a[a[fast]]; } // phase 1: meet inside the cycle
slow = 0; // phase 2: restart at position 0
while (slow !== fast) { slow = a[slow]; fast = a[fast]; } // meet at the cycle's entrance
console.log(String(slow));
