import sys

data = list(map(int, sys.stdin.read().split()))
n = data[0]
p = [0] * (n + 1)
for i in range(1, n + 1):
    p[i] = p[i - 1] ^ data[i]          # prefix XOR
q = data[n + 1]
out = []
for k in range(q):
    l, r = data[n + 2 + 2 * k], data[n + 3 + 2 * k]
    out.append(str(p[r] ^ p[l - 1]))   # a[1..l-1] cancels
print('\n'.join(out))
