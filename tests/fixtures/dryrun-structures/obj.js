const s = "banana";
const freq = {};
for (const c of s) {
  freq[c] = (freq[c] || 0) + 1;
}
console.log(freq.a);
