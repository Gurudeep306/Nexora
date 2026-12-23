import sys

EVEN = 0x5555555555555555         # ones at bits 0, 2, 4, ...
data = list(map(int, sys.stdin.read().split()))
out = []
for n in data[1:1 + data[0]]:
    out.append('YES' if n > 0 and n & (n - 1) == 0 and n & EVEN else 'NO')
print('\n'.join(out))
