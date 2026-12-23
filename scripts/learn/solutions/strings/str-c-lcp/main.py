import sys

data = sys.stdin.read().split()
n = int(data[0])
words = data[1:1 + n]
p = words[0]
for w in words[1:]:
    i = 0
    while i < len(p) and i < len(w) and p[i] == w[i]:
        i += 1
    p = p[:i]
print(p if p else '-')
