import sys

data = list(map(int, sys.stdin.read().split()))
out = []
for k in range(data[0]):
    a, b = data[1 + 2 * k], data[2 + 2 * k]
    out.append(str(bin(a ^ b).count('1')))   # 1 where they differ
print('\n'.join(out))
