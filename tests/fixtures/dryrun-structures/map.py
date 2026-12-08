s = "banana"
freq = {}
for c in s:
    freq[c] = freq.get(c, 0) + 1
seen = set()
for c in s:
    seen.add(c)
print(freq['a'], len(seen))
