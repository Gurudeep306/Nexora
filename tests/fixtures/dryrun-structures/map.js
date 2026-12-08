const s = "banana";
const freq = new Map();
for (const c of s) freq.set(c, (freq.get(c) || 0) + 1);
const seen = new Set();
for (const c of s) seen.add(c);
console.log(freq.get('a'), seen.size);
