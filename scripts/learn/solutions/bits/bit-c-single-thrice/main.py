import sys

data = list(map(int, sys.stdin.read().split()))
a = data[1:1 + data[0]]
ans = 0
for b in range(31):
    c = sum(v >> b & 1 for v in a)   # ones at bit b
    if c % 3:
        ans |= 1 << b                # triples add 0 or 3; the leftover is the single
print(ans)
