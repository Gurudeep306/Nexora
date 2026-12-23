import sys

data = list(map(int, sys.stdin.read().split()))
n, a = data[0], data[1:1 + data[0]]
total = 0
for b in range(31):
    c = sum(v >> b & 1 for v in a)
    total += c * (n - c)          # pairs that differ at bit b
print(total)
