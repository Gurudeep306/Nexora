import sys

data = sys.stdin.read().split()
out = []
for s in data[1:1 + int(data[0])]:
    n = int(s)
    out.append('YES' if n > 0 and n & (n - 1) == 0 else 'NO')   # exactly one 1 bit
print('\n'.join(out))
